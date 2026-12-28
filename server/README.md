# Qaren website on this server

This folder runs https://qaren.ca and nothing else. Its files come from the `server` folder of
https://github.com/Qaren-ai/qaren-website, where `docs/deployment.md` explains everything.

```bash
deploy/deploy.sh status      # what is running
deploy/deploy.sh rollback    # back to the release before
deploy/deploy.sh restart     # after changing .env
docker compose logs -f       # logs of the website
```
