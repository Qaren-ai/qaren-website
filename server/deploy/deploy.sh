#!/usr/bin/env bash
# Runs the Qaren website on this server. Touches nothing outside its own folder, its own
# containers and images named qaren-website.
#
#   deploy/deploy.sh deploy <commit> < image.tar.gz   load a release and switch to it
#   deploy/deploy.sh rollback                         switch back to the release before
#   deploy/deploy.sh restart                          apply a changed .env (a few seconds offline)
#   deploy/deploy.sh status                           what is running
#
# GitHub Actions reaches this script through a key that can run nothing else:
#   restrict,command="<website folder>/deploy/deploy.sh" ssh-ed25519 AAAA...
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
umask 077
mkdir -p logs

readonly image=qaren-website
readonly max_bytes=$((400 * 1024 * 1024))
readonly min_free_kb=$((2 * 1024 * 1024))

if [[ -n "${SSH_ORIGINAL_COMMAND:-}" ]]; then
  read -r -a args <<<"$SSH_ORIGINAL_COMMAND"
  set -- "${args[@]}"
fi

log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" | tee -a logs/deploy.log; }
fail() {
  log "FAILED: $*" >&2
  exit 1
}

# ACTIVE, BLUE_IMAGE and GREEN_IMAGE, remembered between runs.
ACTIVE="" BLUE_IMAGE="" GREEN_IMAGE=""
# shellcheck disable=SC1091
[[ -f releases.env ]] && source releases.env

save_state() {
  printf 'ACTIVE=%s\nBLUE_IMAGE=%s\nGREEN_IMAGE=%s\n' "$ACTIVE" "$BLUE_IMAGE" "$GREEN_IMAGE" >releases.env.new
  mv releases.env.new releases.env
}

image_of() { if [[ "$1" == blue ]]; then echo "$BLUE_IMAGE"; else echo "$GREEN_IMAGE"; fi; }
set_image() { if [[ "$1" == blue ]]; then BLUE_IMAGE="$2"; else GREEN_IMAGE="$2"; fi; }
port_of() { if [[ "$1" == blue ]]; then echo 3400; else echo 3401; fi; }
idle_slot() { if [[ "$ACTIVE" == blue ]]; then echo green; else echo blue; fi; }

compose() {
  BLUE_IMAGE="$BLUE_IMAGE" GREEN_IMAGE="$GREEN_IMAGE" TRIAL_IMAGE="${TRIAL_IMAGE:-}" \
    docker compose --env-file /dev/null "$@"
}

require_env() {
  [[ -f .env ]] || fail "$root/.env is missing. Copy .env.example and fill it in."
  if grep -q $'\r' .env; then fail ".env has Windows line endings. Run: sed -i 's/\\r\$//' $root/.env"; fi
  local name
  for name in RESEND_API_KEY DEMO_REQUEST_FROM DEMO_REQUEST_TO; do
    grep -q "^$name=." .env || log "WARNING: $name is empty, so demo requests cannot be sent"
  done
}

# Only an archive that holds exactly this one tag may be loaded. Otherwise a stolen key could
# replace the image of another project on this server.
receive_image() {
  local tag="$1" archive="$root/incoming.tar.gz"
  trap 'rm -f "$root/incoming.tar.gz"' EXIT
  (($(df --output=avail -k "$root" | tail -1) > min_free_kb)) || fail "less than 2 GB of disk space is free"
  head -c $((max_bytes + 1)) >"$archive"
  (($(stat -c %s "$archive") <= max_bytes)) || fail "the image is larger than $max_bytes bytes"

  python3 -I - "$archive" "$tag" <<'PYTHON' || fail "the archive is not a single $tag image"
import json, sys, tarfile

archive, tag = sys.argv[1:]
names = set()
with tarfile.open(archive, "r:gz") as tar:
    members = {member.name: member for member in tar if member.isfile()}
    read = lambda name: json.load(tar.extractfile(members[name]))
    for entry in read("manifest.json"):
        names.update(entry["RepoTags"] or [])
    if "repositories" in members:
        for repository, tags in read("repositories").items():
            names.update(f"{repository}:{name}" for name in tags)
    if "index.json" in members:
        for entry in read("index.json")["manifests"]:
            name = entry.get("annotations", {}).get("io.containerd.image.name")
            if name:
                names.add(name.removeprefix("docker.io/library/"))
sys.exit(names != {tag})
PYTHON
  docker load --quiet --input "$archive" >/dev/null
}

try_out() {
  export TRIAL_IMAGE="$1"
  local release="${1#*:}" ok=true
  compose --profile trial up -d --wait --wait-timeout 60 trial >/dev/null 2>&1 &&
    compose --profile trial exec -T trial node -e "
      const get = async (path) => { const r = await fetch('http://127.0.0.1:3000' + path); if (!r.ok) throw new Error(path + ' ' + r.status); return r }
      get('/').then(() => get('/api/health')).then((r) => r.json()).then(({ release }) => { if (release !== '$release') throw new Error('release ' + release) }).catch((e) => { console.error(e.message); process.exit(1) })
    " || ok=false
  [[ $ok == true ]] || compose --profile trial logs --no-log-prefix --tail 40 trial >&2 || true
  compose --profile trial rm --stop --force trial >/dev/null 2>&1 || true
  [[ $ok == true ]]
}

# The running slot is not touched until the other one answers.
switch_to() {
  local slot="$1" new="$2" old_slot="$ACTIVE" replaced
  replaced="$(image_of "$slot")"
  set_image "$slot" "$new"

  if ! { compose up -d --wait --wait-timeout 60 "$slot" >/dev/null 2>&1 &&
    curl -fsS -o /dev/null --max-time 15 "http://127.0.0.1:$(port_of "$slot")/"; }; then
    compose logs --no-log-prefix --tail 40 "$slot" >&2 || true
    compose rm --stop --force "$slot" >/dev/null 2>&1 || true
    set_image "$slot" "$replaced"
    fail "$new did not start. ${old_slot:-Nothing} is still serving ${old_slot:+$(image_of "$old_slot")}"
  fi

  ACTIVE="$slot"
  save_state
  [[ -z "$old_slot" || "$old_slot" == "$slot" ]] || compose stop "$old_slot" >/dev/null 2>&1
  log "serving $new from $slot"
}

remove_old_images() {
  local name
  docker image ls "$image" --format '{{.Repository}}:{{.Tag}}' | while read -r name; do
    [[ "$name" == "$BLUE_IMAGE" || "$name" == "$GREEN_IMAGE" ]] || docker image rm "$name" >/dev/null || true
  done
}

command="${1:-status}"
if [[ "$command" != status ]]; then
  exec 9>.lock
  flock --wait 600 9 || fail "another deployment is still running"
  # It may have changed while this one waited.
  # shellcheck disable=SC1091
  [[ -f releases.env ]] && source releases.env
fi

case "$command" in
  deploy)
    [[ $# -eq 2 && "$2" =~ ^[0-9a-f]{40}$ ]] || fail "usage: deploy <full commit id> < image.tar.gz"
    require_env
    log "received release $2"
    receive_image "$image:$2"
    if ! try_out "$image:$2"; then
      remove_old_images
      fail "$2 did not pass its trial. The website is unchanged"
    fi
    switch_to "$(idle_slot)" "$image:$2"
    remove_old_images
    ;;
  rollback)
    previous="$(image_of "$(idle_slot)")"
    [[ -n "$ACTIVE" && -n "$previous" ]] || fail "there is no earlier release to go back to"
    require_env
    log "rolling back to $previous"
    switch_to "$(idle_slot)" "$previous"
    ;;
  restart)
    [[ -n "$ACTIVE" ]] || fail "nothing has been deployed yet"
    require_env
    compose up -d --force-recreate --wait --wait-timeout 60 "$ACTIVE" >/dev/null
    log "restarted $(image_of "$ACTIVE")"
    ;;
  status)
    echo "serving   ${ACTIVE:-nothing} ${ACTIVE:+$(image_of "$ACTIVE")}"
    echo "previous  $(image_of "$(idle_slot)")"
    echo "files     $(cat docker-compose.yml deploy/deploy.sh | sha256sum | cut -d' ' -f1)"
    compose ps --all --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}'
    ;;
  *) fail "unknown command: $command" ;;
esac
