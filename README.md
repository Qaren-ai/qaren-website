# Qaren website

The website at https://qaren.ca. It is independent of the Qaren product: no shared code, database or sign in.

## Run it

You need Node.js 24 (22.12 or later works) and npm.

```bash
npm ci
npm run dev        # http://localhost:3000
```

The demo form needs the three settings in `.env.example`, copied to `.env.local`. Without them the site works and the form says it could not send.

## Test it

| Command                                          | What it runs                                               |
| ------------------------------------------------ | ---------------------------------------------------------- |
| `npm run test:standard`                          | ESLint, Prettier, TypeScript, unit tests, production build |
| `npm run test:comprehensive`                     | All of the above, then Playwright on five device profiles  |
| `npm run test:e2e -- --project=desktop-chromium` | One profile, against the last production build             |
| `npm run format`                                 | Fixes formatting and simple lint errors                    |

Run `npx playwright install` once before the browser tests.

## Find your way around

| Path                | What it holds                                                   |
| ------------------- | --------------------------------------------------------------- |
| `src/content`       | The words on the page                                           |
| `src/components`    | One component and one stylesheet per section                    |
| `src/app`           | Pages, metadata, the demo request endpoint and the health check |
| `src/proxy.ts`      | The Content Security Policy                                     |
| `tests`             | Unit and browser tests                                          |
| `server`            | Exactly what goes into the website folder on the server         |
| `.github/workflows` | Tests and deployment                                            |

## Read next

- [Set up and deploy](docs/deployment.md): GitHub, the server, DNS and the checklist
- [Run it day to day](docs/operations.md): rollback, failed deployments, logs, updates
- [Design and technical decisions](docs/decisions.md)
