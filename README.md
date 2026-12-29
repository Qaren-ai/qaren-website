# qaren-website

Official Qaren website and product landing page, live at <https://qaren.ca>.

Plain HTML, CSS and JavaScript. There is no build step.

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `assets/styles.css` | Styles |
| `assets/main.js` | The clickable flows, sample chat and on-premise switch. Edit the sample flows in `FLOWS` |
| `assets/fonts/` | Funnel Display and Funnel Sans, under the SIL Open Font License |
| `privacy.html`, `terms.html` | Privacy policy and terms, served at `/privacy` and `/terms` |
| `404.html` | Page shown for a wrong address |
| `CNAME` | The domain GitHub Pages serves. Do not delete |

The first flow is written out in both `index.html` (so the page reads without JavaScript) and `main.js`. Change both.

## Preview

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

## Publish

GitHub Pages serves the root of `main`. A push to `main` goes live within a few minutes.
