# Design and technical decisions

## Design

Qaren does admin work by itself and stops when a person has to decide. The page is built on that one idea.

- **Two colours carry meaning.** Blue is Qaren at work. Yellow is a person deciding, in the shape of the "sign here" tabs lawyers stick on paper. Yellow is never decoration, and the page ends on a yellow section because the next decision is the visitor's.
- **The line and the ring** come from the Q in the logo. The line runs through a workflow and stops at a ring wherever somebody is asked.
- **The hero is a working sample.** It really waits until the visitor presses Accept.
- **Type:** Besley for headings, a Clarendon, the style long used to pick out key words in legal and reference texts. Geist for text, which the product also uses.
- **Shared controls.** Colours, sizes, radii, shadows and timings are variables in `src/app/globals.css`. Buttons and fields are `button.tsx` and `field.tsx`; use those instead of styling a new one.
- **Everything can be read without a click.** The seven jobs are seven small scenes. Each plays once when it scrolls into view, and again under the mouse. Picking one only carries it into the demo form.
- **Light theme only.** The meaning of the two colours depends on the light surfaces.

## Content

- Every claim comes from the product repository, mainly `apps/docs/content/docs/platform/law-firms.mdx` and `docs/client-journey-setup-and-test.md`. Check there before you change one.
- "More than 280 integrations" comes from `packages/deployment-config/src/integration-totals.ts`, which counted 284 on 28 December 2026.
- Names, dates and numbers in the sample run and in the drawn screens are made up and labelled as such. The wording and options in the screens come from `apps/sim/lib/firms/templates` in the product.
- The systems diagram lets a visitor leave out only what the product lets a firm leave out. Email is always needed.
- Visible text has no hyphens, dashes, semicolons or exclamation marks. A browser test enforces it.

## Technology

| Decision                          | Reason                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Next.js, standalone output        | Server rendered HTML for search engines, React for the interactive parts, one small process to run           |
| CSS Modules, no CSS framework     | The design is custom, and this adds no dependency                                                            |
| No animation library              | CSS scroll driven animation. Browsers without it, and people who ask for less motion, get the finished state |
| One endpoint, no database         | A demo request becomes an email. Nothing is stored                                                           |
| Resend over its HTTP API          | One `fetch` call, no mail library                                                                            |
| Pages rendered per request        | The Content Security Policy uses a new nonce each time, so it needs no `unsafe-inline`                       |
| Rate limit in Nginx and in memory | One process serves the site, so shared storage would add nothing                                             |
| Fonts served by the site          | No request to a third party, so no consent banner                                                            |

## Delivery

| Decision                                   | Reason                                                                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| The image is built once, in GitHub Actions | The server runs exactly what the browser tests saw. Its disk is nearly full, so it should not build                        |
| The image travels over SSH                 | No registry and no Git checkout on the server                                                                              |
| Two slots, ports 3400 and 3401             | A release has to answer before the old one stops. Nginx finds the live one without a reload, so deployments need no `sudo` |
| The deploy key runs one script             | It can deploy, roll back, restart and show status. The script refuses an archive that holds any other project's image      |
| The server's address is a secret           | The repository and its logs are public, and knowing the address would let an attacker go around Cloudflare                 |
| Server files are copied by hand            | If the pipeline could change them, a stolen key could too. The pipeline warns when they are out of date                    |
| No Dependabot pull requests                | They would add commits by another author. A weekly audit reports security problems instead                                 |
