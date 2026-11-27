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

## Common edits

- **Store links:** `assets/js/links.js`. Empty links show "Coming soon".
- **Header, footer, store buttons:** edit the partials in `tools/apply-partials.py`, then run `python3 tools/apply-partials.py`.
- **Styles:** `assets/css/site.css` (colour tokens at the top).
- **Privacy policy:** `privacy/index.html`. Update the effective date when you change it, and re-check it whenever an app adds an SDK.

## Preview locally

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765

## Publish on GitHub Pages

1. Create a repository. For the cleanest URL, create a free GitHub organization called e.g. `fourapps` and name the repo `fourapps.github.io` → the site lives at `https://fourapps.github.io/`.
   (A repo with any other name works too, at `https://<owner>.github.io/<repo>/`; everything except the 404 page uses relative links.)
2. Push this folder to the repo's `main` branch.
3. Repo **Settings → Pages → Build and deployment**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Optional custom domain: add it under Settings → Pages and point your DNS at GitHub.
