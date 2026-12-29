# Set up and deploy

Follow the parts in order. Until the last part, nothing is visible to visitors.

This repository is public, so this guide leaves out the address, the user and the other projects of the server. `<server>` and `<user>` stand for them. The complete version is kept outside Git, in `docs/private/`, which is ignored.

The server needs Linux with Docker 24 or later, Compose 2.20 or later, Nginx 1.18 or later, certbot with its Cloudflare plugin, Python 3, curl and 2 GB of free disk space.

## Who does what

| Where            | What                                                           | Status                   |
| ---------------- | -------------------------------------------------------------- | ------------------------ |
| Repository       | Website, tests, pipeline, container, Nginx site, deploy script | Done, in this repository |
| Resend           | Sending domain and key                                         | You, part 1              |
| Server           | Folder, deploy key, certificate, Nginx site                    | You, parts 2 to 4        |
| DNS (Cloudflare) | Records for `qaren.ca` and `www`                               | You, part 5              |
| GitHub           | Environment, secrets, variable, required checks                | You, part 6              |

Each command block says where to run it:

- **PC**: Git Bash, in the `qaren-website` folder
- **Server**: after `ssh <user>@<server>`.

## Checklist

- [ ] 1. Resend: domain verified, key created
- [ ] 2. Server: folder copied, `.env` filled in, `status` works
- [ ] 3. Server: deploy key installed
- [ ] 4. Server: certificate issued, Nginx site on
- [ ] 5. Cloudflare: two records, SSL mode checked
- [ ] 6. GitHub: environment, secrets, required checks, then `DEPLOY_ENABLED`
- [ ] 7. First deployment is green and a test request arrives

## 1. Email for demo requests

The form sends an email through [Resend](https://resend.com).

1. In Resend, open **Domains**, choose **Add domain** and enter `qaren.ca`.
2. Resend shows a few DNS records. Add each one in Cloudflare under **DNS, Records**, exactly as shown and set to **DNS only**. They sit on names such as `send` and `resend._domainkey`, so they do not replace the existing records that forward email for `qaren.ca`. Do not delete those.
3. Back in Resend, press **Verify**. Expected: **Verified**, usually within minutes.
4. Open **API keys**, choose **Create API key**, permission **Sending access**, domain `qaren.ca`. Copy the key now, because it is shown once.

## 2. The folder on the server

**PC**

```bash
ssh <user>@<server> 'test ! -e ~/projects/Qaren && mkdir -m 750 ~/projects/Qaren && echo created'
scp -r server/. <user>@<server>:projects/Qaren/
```

Expected: `created`, then a list of copied files. If `created` is missing, the folder already exists. Look at what is in it before you go on.

**Server**

```bash
cd ~/projects/Qaren
chmod +x deploy/deploy.sh
cp -n .env.example .env && chmod 600 .env
nano .env
```

| Setting             | Value                                                             |
| ------------------- | ----------------------------------------------------------------- |
| `RESEND_API_KEY`    | The key from part 1                                               |
| `DEMO_REQUEST_FROM` | `Qaren website <website@qaren.ca>`                                |
| `DEMO_REQUEST_TO`   | Who receives requests, such as `one@example.com, two@example.com` |

Write the values without quotes. Everyone in `DEMO_REQUEST_TO` gets the same email and sees the other addresses. Then check the ports and the script:

```bash
ss -ltn | grep -E ':(3400|3401)\b' || echo "both ports are free"
deploy/deploy.sh status
```

Expected: `both ports are free` and `serving   nothing`. If a port is taken, choose another one in `docker-compose.yml`, in `port_of` in `deploy/deploy.sh` and in the Nginx site, and commit the same change to `server/` in this repository.

The folder afterwards:

```
/home/<user>/projects/Qaren/
├── .env                  settings, readable by its owner only
├── docker-compose.yml
├── deploy/deploy.sh
├── nginx/qaren-website.conf
├── releases.env          written by deploy.sh: which release runs in which slot
└── logs/deploy.log       written by deploy.sh: every deployment and rollback
```

The website stores no data, so there is no volume and no backup folder.

## 3. The deploy key

This key can run `deploy.sh` and nothing else. It gives no shell and no file access.

**Server**

```bash
ssh-keygen -t ed25519 -N "" -C github-actions-qaren-website -f /tmp/qaren_deploy
echo "restrict,command=\"/home/<user>/projects/Qaren/deploy/deploy.sh\" $(cat /tmp/qaren_deploy.pub)" >> ~/.ssh/authorized_keys
tail -1 ~/.ssh/authorized_keys
```

Expected: one line that starts with `restrict,command=`. Try the key:

```bash
ssh -i /tmp/qaren_deploy -o IdentitiesOnly=yes <user>@localhost status
```

Expected: the same status as in part 2, not a shell. Keep `/tmp/qaren_deploy` until part 6.

## 4. Certificate and Nginx

These are the only steps that touch something other projects share. They add one certificate and one site, and change no existing file.

**Certificate.** It is issued through DNS, so it works before the website is reachable. It needs a Cloudflare token for this zone only.

1. In Cloudflare, open **My Profile, API Tokens, Create Token** and use the template **Edit zone DNS**.
2. Under **Zone Resources**, choose **Include, Specific zone, qaren.ca**. Create the token and copy it.

**Server**

```bash
sudo install -d -m 700 /root/.secrets
sudo install -m 600 /dev/null /root/.secrets/cloudflare-qaren.ini
sudo nano /root/.secrets/cloudflare-qaren.ini
```

Put this one line in the file, then save:

```
dns_cloudflare_api_token = PASTE_THE_TOKEN
```

```bash
sudo certbot certonly --dns-cloudflare \
  --dns-cloudflare-credentials /root/.secrets/cloudflare-qaren.ini \
  --dns-cloudflare-propagation-seconds 30 \
  --cert-name qaren-website -d qaren.ca -d www.qaren.ca \
  --deploy-hook "systemctl reload nginx"
```

Expected: `Successfully received certificate`. The existing `certbot.timer` renews it. Renewal hooks that other projects installed also run for this certificate. To see them first: `sudo ls -R /etc/letsencrypt/renewal-hooks`.

**Nginx site**

```bash
sudo cp ~/projects/Qaren/nginx/qaren-website.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/qaren-website.conf /etc/nginx/sites-enabled/
sudo nginx -t
```

Expected: `syntax is ok` and `test is successful`. **If the test fails, do not reload.** Undo with `sudo rm /etc/nginx/sites-enabled/qaren-website.conf`. The running sites are not affected until a reload. When the test succeeds:

```bash
sudo systemctl reload nginx
curl -sI --resolve qaren.ca:443:127.0.0.1 https://qaren.ca/ | head -1
curl -sI --resolve www.qaren.ca:443:127.0.0.1 https://www.qaren.ca/ | grep -i location
```

Expected: `502` for now because nothing is deployed, then `location: https://qaren.ca/`. Then open the other websites of this server and check that they still answer.

**Firewall.** Nothing to change. Ports 80 and 443 are open already, and 3400 and 3401 listen on `127.0.0.1` only.

## 5. DNS

The nameservers of `qaren.ca` are `bowen.ns.cloudflare.com` and `jocelyn.ns.cloudflare.com`, so records are managed in Cloudflare. On 28 December 2026 the domain had records for email and none for a website, so nothing is replaced.

In Cloudflare, open `qaren.ca`, then **DNS, Records**, and add:

| Type  | Name  | Content    | Proxy status | TTL  |
| ----- | ----- | ---------- | ------------ | ---- |
| A     | `@`   | `<server>` | Proxied      | Auto |
| CNAME | `www` | `qaren.ca` | Proxied      | Auto |

- **AAAA**: do not add one. Cloudflare answers IPv6 visitors itself, and the server has no IPv6 listener for this site.
- **MX and TXT**: leave them. They forward email for `qaren.ca`.

Then check the settings:

- **SSL/TLS, Overview**: **Full (strict)**. With **Flexible** the site would redirect forever.
- **SSL/TLS, Edge Certificates**: **Always Use HTTPS** on.

Keep **Rocket Loader** and **Web Analytics** off for this domain. They add scripts that the Content Security Policy blocks, and the privacy page says there are no analytics.

**PC**

```bash
curl -sI https://www.qaren.ca/privacy | grep -iE '^HTTP|^location'
curl -sI http://qaren.ca/ | grep -iE '^HTTP|^location'
```

Expected: `301` both times, to `https://qaren.ca/privacy` and `https://qaren.ca/`. The main domain is `https://qaren.ca`. Nginx sends `www` there, and every page names it as canonical.

## 6. GitHub

Everything is at https://github.com/Qaren-ai/qaren-website/settings.

**Actions, General**

- Actions permissions: **Allow all actions**, or allow GitHub's own and `docker/*`. Every action is pinned to a commit.
- Workflow permissions: **Read repository contents**.
- Approval for outside contributors: **Require approval for all external contributors**.
- **Allow GitHub Actions to create and approve pull requests**: off.

**Environments**: choose **New environment** and name it `production`.

1. Under **Deployment branches and tags**, choose **Selected branches and tags** and add `main`. Other branches then cannot read the secrets.
2. Add four **environment secrets**. They are secrets, not variables, because the logs of a public repository are public. Print the values first.

   **Server**

   ```bash
   cat /tmp/qaren_deploy
   ssh-keyscan -t ed25519 <server> 2>/dev/null
   ```

   | Secret               | Value                                                |
   | -------------------- | ---------------------------------------------------- |
   | `DEPLOY_HOST`        | `<server>`                                           |
   | `DEPLOY_USER`        | `<user>`                                             |
   | `DEPLOY_SSH_KEY`     | The whole first output, with its BEGIN and END lines |
   | `DEPLOY_KNOWN_HOSTS` | The one line of the second output                    |

   Then delete the key from the server: `rm /tmp/qaren_deploy /tmp/qaren_deploy.pub`

**Rules, Rulesets**: open the existing ruleset **Protect main branch**. It already asks for a pull request, allows squash merges only, and blocks force pushes and deletion.

1. Turn on **Require status checks to pass** and **Require branches to be up to date before merging**.
2. Add the checks **Standard** and **Comprehensive**. GitHub offers them once the pipeline has run on a pull request. Choose **GitHub Actions** as the source.
3. Keep **Required approvals** at 0 and **Require review from Code Owners** off. Each developer can then merge their own pull request without waiting for the other. The tests still have to pass.
4. Leave the **Bypass list** empty, so the checks hold for administrators too.

**Who can change the repository**

Anyone can read and copy a public repository. Nobody can push to it or merge without write access, and files in the repository cannot grant or refuse that access. Only these settings can.

1. **Collaborators and teams**: remove everyone who does not need access. Give both developers **Admin**, so that each can change settings alone, and give nobody else more than **Read**.
2. In the organization, **Settings, Member privileges**: set **Base permissions** to **Read** or **No permission**, and stop members from inviting outside collaborators.
3. In the organization, **Settings, Authentication security**: require two factor authentication.
4. **General, Features, Pull requests**: open the dropdown under **Pull requests** and choose **Collaborators only**. People outside the organization can then not even open a pull request.
5. **Advanced Security**: turn on **Private vulnerability reporting**, **Dependabot alerts**, **Secret Protection** and **Push protection**.

**Secrets and variables, Actions, Variables**: add the **repository variable** `DEPLOY_ENABLED` with the value `true`. **Do this last.** It switches deployment on.

## 7. First deployment

Open **Actions, Pipeline, Run workflow**, choose `main` and start it. Expected: every job green, ending with **Deploy**.

**PC**

```bash
curl -s https://qaren.ca/api/health
```

Expected: `{"status":"ok","release":"..."}` with the commit that was deployed. Then open https://qaren.ca, send a demo request, and check that it arrives.

From now on every merge into `main` deploys by itself.

## How the pipeline works

```
Lint, types and unit tests ┐
                           ├─ Standard ─ Browser tests (5 at once) ─ Comprehensive ─ Deploy ─ Check from outside
Production build ──────────┘
```

| Place          | What tests do there                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| Your computer  | Give a quick answer. Nothing enforces them                                                                 |
| GitHub Actions | Run on every pull request and every push to `main`. **Deploy** needs both gates, whatever the ruleset says |
| Ruleset        | Blocks the merge until **Standard** and **Comprehensive** pass. This works only after part 6               |

Pull requests never reach the deploy job. Pull requests from forks get a read only token and no secrets, and a copy of the repository cannot deploy.

A deployment does this:

1. The image that passed the browser tests is sent over SSH.
2. `deploy.sh` checks that the archive holds that image and nothing else, and loads it.
3. The release runs in a trial container that Nginx cannot reach. It has to serve the home page and report the right commit.
4. It starts in the idle slot and has to answer again. Only then does the old slot stop. The old release stays on disk for a rollback.
5. GitHub asks `https://qaren.ca/api/health` from outside which release is live.

If step 2, 3 or 4 fails, the old release keeps running and the pipeline turns red.
