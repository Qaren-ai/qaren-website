# Run it day to day

Server commands run in `~/projects/Qaren`, after `ssh <user>@<server>`.

| Task                          | Command                                                                |
| ----------------------------- | ---------------------------------------------------------------------- |
| What is running               | `deploy/deploy.sh status`                                              |
| Go back to the release before | `deploy/deploy.sh rollback`                                            |
| Apply a changed `.env`        | `deploy/deploy.sh restart` (offline for a few seconds)                 |
| Logs of the website           | `docker compose logs -f`                                               |
| Every deployment so far       | `cat logs/deploy.log`                                                  |
| Visits and Nginx errors       | `sudo tail -f /var/log/nginx/qaren-website.access.log` or `.error.log` |
| Memory and processor          | `docker stats --no-stream $(docker compose ps -q)`                     |

## Roll back

```bash
deploy/deploy.sh rollback
```

Expected: `serving qaren-website:<commit> from <slot>`. The earlier release has to answer before the current one stops. Running it again returns to the newer one.

Then undo the change in Git with a pull request that reverts it. Otherwise the next merge deploys it again.

## When a deployment fails

Open the red job in GitHub, then find the message here.

| What you see                             | What it means                                                                  | What to do                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **Standard** or **Comprehensive** is red | A test failed and nothing was deployed                                         | Read the failed job. Browser jobs attach a report with screenshots                                                          |
| **Deploy** is skipped                    | `DEPLOY_ENABLED` is missing, or the run is not on `main`                       | Part 6 of the [setup](deployment.md)                                                                                        |
| `Permission denied (publickey)`          | GitHub's key is not on the server                                              | Compare `DEPLOY_SSH_KEY` with the last line of `~/.ssh/authorized_keys`. Part 3 creates a new pair                          |
| `Host key verification failed`           | The server's own key changed, or the secret is wrong                           | Find out why it changed, then update `DEPLOY_KNOWN_HOSTS`                                                                   |
| `less than 2 GB of disk space is free`   | The server is nearly full. The old release still runs                          | `df -h /` and `docker system df`. Do not run `docker system prune` or remove volumes, because they belong to other projects |
| `.env is missing`                        | Part 2 is not finished                                                         | Create it from `.env.example`                                                                                               |
| `did not pass its trial`                 | The release does not start with this server's settings. The old one still runs | The lines above the message are the website's own log                                                                       |
| `did not start`                          | Its port is taken. The old release still runs                                  | `ss -ltnp \| grep -E ':(3400\|3401)'`                                                                                       |
| `https://qaren.ca does not show it`      | The server runs the new release, but something in front of it is wrong         | See the next table                                                                                                          |
| Warning that server files differ         | `docker-compose.yml` or `deploy.sh` changed in Git                             | Update the server files, below                                                                                              |

When the server is fine but the address is not:

| `https://qaren.ca` gives | Look at                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| 502                      | `deploy/deploy.sh status`. If a slot is healthy, `sudo nginx -t` and the Nginx error log |
| 521 or 522               | `systemctl status nginx`                                                                 |
| 525 or 526               | The certificate: `sudo certbot certificates`                                             |
| Endless redirects        | Cloudflare SSL mode, which has to be **Full (strict)**                                   |
| Another website          | The Nginx site is not on: `ls -l /etc/nginx/sites-enabled/`                              |

## Demo requests do not arrive

```bash
docker compose logs | grep demo_request
```

| `result`         | Meaning                                                                            |
| ---------------- | ---------------------------------------------------------------------------------- |
| `sent`           | Resend accepted it. Look in the spam folder and in Resend under **Emails**         |
| `not_configured` | A setting in `.env` is empty. Fill it in and run `deploy/deploy.sh restart`        |
| `failed`         | Resend refused it or did not answer. Check the key and that `qaren.ca` is verified |

The logs never contain what a visitor typed. A visitor whose request fails is told so.

## Update the server files

Needed when `server/` changes in Git. Compare first, then copy.

```bash
# PC, in the repository, on an up to date main
scp server/docker-compose.yml <user>@<server>:projects/Qaren/
scp server/deploy/deploy.sh <user>@<server>:projects/Qaren/deploy/
```

A changed Nginx site needs the copy, test and reload commands from part 4 of the [setup](deployment.md).

## Every month

- **Dependencies**: `npm outdated`, then `npm update`, `npm run test:comprehensive` and a pull request. TypeScript stays below 6.1 and ESLint on 9 until `eslint-config-next` supports newer versions. `@fontsource/besley` stays on 5, the last version with the file type the social image needs.
- **Node.js and Alpine**: every build starts from the current `node:24-alpine`. If nothing was merged for a month, open **Actions, Pipeline, Run workflow** on `main` for fresh security updates.
- **Security**: the **Dependency audit** workflow runs on Mondays and fails on a high or critical advisory.
- **Server**: `sudo certbot certificates` should show more than 30 days, and `df -h /` some free space.

Point an uptime monitor at `https://qaren.ca/api/health` to hear about problems before visitors do. None is set up yet.

## Rebuild from nothing

The website stores nothing, so Git is the backup. Keep a copy of `.env` in your password manager. To move to another server, follow the [setup](deployment.md) there.

## Replace the deploy key

Do this when someone leaves or the key may have leaked. Delete the line ending in `github-actions-qaren-website` from `~/.ssh/authorized_keys`, then repeat part 3 and the secrets of part 6.

## Take the website offline

```bash
docker compose stop
```

Nothing else on the server is affected. `deploy/deploy.sh restart` brings it back.
