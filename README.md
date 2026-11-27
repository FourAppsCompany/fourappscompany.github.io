# FourApps website

Static marketing site for FourApps (Tiny Trouble, Roll It!, Pand Ot). No build step: plain HTML, CSS and JS.

| Page | Path | Use it for |
|---|---|---|
| Studio home | `/` | App Store **Marketing URL** (company) |
| Tiny Trouble | `/tiny-trouble/` | Tiny Trouble's Marketing URL |
| Roll It! | `/roll-it/` | Roll It!'s Marketing URL |
| Pand Ot | `/pandot/` | Pand Ot's Marketing URL |
| Support | `/support/` | App Store **Support URL** (required) |
| Privacy Policy | `/privacy/` | App Store / Google Play **Privacy Policy URL** (required) |
| Terms and Conditions | `/terms/` | App Store **License Agreement** link, Google Play website terms |
| Accessibility Statement | `/accessibility/` | Accessibility statement (Israeli IS 5568 / WCAG 2.1 AA) |

## Common edits

- **Store links:** `assets/js/links.js`. Empty links show "Coming soon".
- **Header, footer, store buttons:** edit the partials in `tools/apply-partials.py`, then run `python3 tools/apply-partials.py`.
- **Accessibility settings panel:** built in `assets/js/site.js`; choices saved in `localStorage` (`fa-a11y`) and applied before paint by the inline script in the head partial. Styles at the end of `site.css`.
- **Styles:** `assets/css/site.css` (colour tokens at the top).
- **Privacy policy:** `privacy/index.html`. Update the effective date when you change it, and re-check it whenever an app adds an SDK.

## Preview locally

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765

## Publishing

Live at **https://fourappscompany.github.io**, served by GitHub Pages from the `main` branch of
`FourAppsCompany/fourappscompany.github.io`. Every push to `main` redeploys within a minute or two:

```bash
git add -A && git commit -m "Update site" && git push
```

A custom domain can be added under the repo's Settings → Pages.
