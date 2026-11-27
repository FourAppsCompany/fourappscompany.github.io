"""Bump ASSET versions (?v=N in HEAD) after changing CSS/JS so browsers fetch the new files.

Fills the shared head, header, footer and store buttons into every page.

Run once after editing a partial below:  python3 tools/apply-partials.py
Pages keep the filled-in HTML between <!--@name--> and <!--/@name--> markers,
so running it again replaces the old copy.
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

HEAD = """<script>try{var a=JSON.parse(localStorage.getItem("fa-a11y")||"{}"),d=document.documentElement;if(a.size)d.setAttribute("data-a11y-size",a.size);["contrast","still","links","font","spacing"].forEach(function(k){if(a[k])d.classList.add("a11y-"+k)})}catch(e){}</script>
<link rel="icon" href="{P}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{P}assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{P}assets/css/site.css?v=4">
<script src="{P}assets/js/links.js?v=4" defer></script>
<script src="{P}assets/js/site.js?v=4" defer></script>"""

LOGO = """<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="2.5" width="16" height="16" rx="5" fill="#ff9f1c"/><rect x="21.5" y="2.5" width="16" height="16" rx="5" fill="#5ccf5a"/><rect x="2.5" y="21.5" width="16" height="16" rx="5" fill="#2e8bff"/><rect x="21.5" y="21.5" width="16" height="16" rx="8" fill="#ffc233"/></svg>"""

HEADER = """<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{P}" aria-label="FourApps home">""" + LOGO + """<span>FourApps</span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <nav class="nav" id="nav" aria-label="Main">
      <a href="{P}#apps"{CUR_apps}>Apps</a>
      <a href="{P}#studio">Studio</a>
      <a href="{P}support/"{CUR_support}>Support</a>
      <a href="{P}privacy/"{CUR_privacy}>Privacy</a>
    </nav>
  </div>
</header>"""

FOOTER = """<footer class="site-footer">
  <div class="wrap">
    <div class="grid">
      <div>
        <a class="brand" href="{P}">""" + LOGO + """<span>FourApps</span></a>
        <p style="margin-top:14px">Playful, polished games and learning apps for iPhone, iPad and Android.</p>
        <p><a href="mailto:fourappscompany@gmail.com">fourappscompany@gmail.com</a></p>
      </div>
      <div>
        <h4>Apps</h4>
        <ul>
          <li><a href="{P}tiny-trouble/">Tiny Trouble</a></li>
          <li><a href="{P}roll-it/">Roll It!</a></li>
          <li><a href="{P}pandot/">Pand Ot</a></li>
        </ul>
      </div>
      <div>
        <h4>Company</h4>
        <ul>
          <li><a href="{P}#studio">Studio</a></li>
          <li><a href="{P}support/">Support</a></li>
          <li><a href="{P}privacy/">Privacy Policy</a></li>
          <li><a href="{P}terms/">Terms and Conditions</a></li>
          <li><a href="{P}accessibility/">Accessibility</a></li>
          <li><a href="{P}#contact">Contact</a></li>
        </ul>
      </div>
    </div>
    <div class="legal">
      <span>&copy; <span data-year>2026</span> FourApps. All rights reserved.</span>
      <span><a href="{P}terms/">Terms</a> · <a href="{P}privacy/">Privacy</a> · <a href="{P}accessibility/">Accessibility</a></span>
      <span>App Store is a service mark of Apple Inc. Google Play is a trademark of Google LLC.</span>
    </div>
  </div>
</footer>"""

STORES = """<a class="store" data-store="ios" href="#"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.2 3.09 3.79 3.04 1.52-.07 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.61 1.09zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.8-3.53 1.82-.78.9-1.46 2.34-1.27 3.71 1.34.1 2.71-.69 3.55-1.7"/></svg><span><small>Download on the</small><strong>App Store</strong></span></a>
<a class="store" data-store="android" href="#"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.02 13.3l-3.92 2.22-3.52-3.5 3.55-3.52 3.89 2.2a1.49 1.49 0 0 1 0 2.6zM1.34.92a1.49 1.49 0 0 0-.11.57v21.02c0 .22.04.42.12.6l11.16-11.09zm12.2 10.07l3.26-3.24L3.45.2a1.47 1.47 0 0 0-.95-.18zm0 2.07l-11 10.93c.3.04.61-.02.9-.18l13.33-7.54z"/></svg><span><small>Get it on</small><strong>Google Play</strong></span></a>"""

PARTS = {"head": HEAD, "header": HEADER, "footer": FOOTER, "stores": STORES}

for page in sorted(ROOT.rglob("*.html")):
    rel = page.relative_to(ROOT)
    if rel.parts[0] in ("tools", "node_modules"):
        continue
    depth = len(rel.parts) - 1
    prefix = "../" * depth
    if rel.name == "404.html":
        prefix = "/"  # served for any missing path; root-relative works on a custom domain
    section = rel.parts[0] if depth else ""
    html = page.read_text()
    for name, tpl in PARTS.items():
        body = tpl.replace("{P}", prefix)
        for cur in ("apps", "support", "privacy"):
            body = body.replace("{CUR_%s}" % cur, ' aria-current="page"' if section == cur else "")
        block = "<!--@%s-->%s<!--/@%s-->" % (name, body, name)
        # replace an earlier filled block, or a bare marker
        html = re.sub(r"<!--@%s-->.*?<!--/@%s-->" % (name, name), lambda m: block, html, flags=re.S)
        html = html.replace("<!--@%s-->" % name, block) if ("<!--/@%s-->" % name) not in html else html
    page.write_text(html)
    print("filled", rel)
