(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Header shadow + mobile nav */
  var header = $(".site-header");
  var onScroll = function () { if (header) header.classList.toggle("scrolled", window.scrollY > 10); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = $(".nav-toggle"), nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });
  }

  /* Logo tiles spin on click (easter egg, still navigates) */
  $$(".brand-mark").forEach(function (m) {
    m.addEventListener("animationend", function () { m.classList.remove("spin"); });
    m.closest("a").addEventListener("pointerdown", function () { m.classList.remove("spin"); void m.offsetWidth; m.classList.add("spin"); });
  });

  /* Reveal on scroll */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* Store buttons from links.js */
  var links = window.STORE_LINKS || {};
  $$("[data-store]").forEach(function (a) {
    var app = a.getAttribute("data-app") || document.body.getAttribute("data-app");
    var url = links[app] && links[app][a.getAttribute("data-store")];
    if (url) {
      a.href = url; a.target = "_blank"; a.rel = "noopener";
    } else {
      a.classList.add("soon");
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      var small = a.querySelector("small");
      if (small) small.textContent = "Coming soon to";
    }
  });

  /* Sparkle burst */
  var colors = ["#ffc233", "#ff6b5b", "#5ccf5a", "#2e8bff", "#ff9f1c", "#b07cff"];
  function burst(x, y, n) {
    if (reduced) return;
    for (var i = 0; i < (n || 14); i++) {
      var s = document.createElement("i");
      s.className = "spark";
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.background = colors[i % colors.length];
      document.body.appendChild(s);
      var ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 70;
      s.animate([
        { transform: "translate(-50%,-50%) rotate(0) scale(1)", opacity: 1 },
        { transform: "translate(" + (Math.cos(ang) * dist - 5) + "px," + (Math.sin(ang) * dist + 30) + "px) rotate(" + (Math.random() * 540) + "deg) scale(0.4)", opacity: 0 }
      ], { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
    }
  }

  /* Coins: tap to collect */
  var score = $(".score"), scoreN = score && $("b", score), got = 0;
  $$(".coin").forEach(function (c) {
    c.addEventListener("click", function (e) {
      got++;
      var r = c.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 10);
      var p = document.createElement("div");
      p.className = "plus-one"; p.textContent = "+1";
      p.style.left = r.left + "px"; p.style.top = r.top - 10 + "px";
      document.body.appendChild(p);
      setTimeout(function () { p.remove(); }, 900);
      c.classList.add("got");
      if (score) {
        scoreN.textContent = got;
        score.classList.add("show");
        score.classList.remove("bump"); void score.offsetWidth; score.classList.add("bump");
      }
      // respawn somewhere else after a bit
      setTimeout(function () {
        c.style.left = 5 + Math.random() * 85 + "%";
        c.style.top = 5 + Math.random() * 80 + "%";
        c.classList.remove("got");
      }, 2200);
    });
  });

  /* Draggable app icons with a spring back home */
  $$(".toy").forEach(function (toy) {
    var x = 0, y = 0, vx = 0, vy = 0, dragging = false, sx = 0, sy = 0, raf = 0, moved = 0, rot = 0;
    function render() { toy.style.transform = "translate(" + x + "px," + y + "px) rotate(" + rot + "deg)"; }
    function spring() {
      if (dragging) return;
      vx += -x * 0.09; vy += -y * 0.09; vx *= 0.8; vy *= 0.8;
      x += vx; y += vy; rot = x * 0.05;
      render();
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > 0.3) raf = requestAnimationFrame(spring);
      else { x = y = rot = 0; render(); }
    }
    toy.addEventListener("pointerdown", function (e) {
      dragging = true; moved = 0; cancelAnimationFrame(raf);
      sx = e.clientX - x; sy = e.clientY - y;
      toy.setPointerCapture(e.pointerId); toy.classList.add("dragging");
    });
    toy.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var nx = e.clientX - sx, ny = e.clientY - sy;
      moved += Math.abs(nx - x) + Math.abs(ny - y);
      rot = (nx - x) * 0.6; x = nx; y = ny; render();
    });
    var end = function (e) {
      if (!dragging) return;
      dragging = false; toy.classList.remove("dragging");
      if (moved < 6) { // treat as a tap: hop + sparkles
        var r = toy.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 16);
        vy = -14;
      }
      raf = requestAnimationFrame(spring);
    };
    toy.addEventListener("pointerup", end);
    toy.addEventListener("pointercancel", end);
    toy.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); var a = toy.getAttribute("data-href"); if (a) location.href = a; }
    });
    toy.addEventListener("dblclick", function () { var a = toy.getAttribute("data-href"); if (a) location.href = a; });
  });

  /* Gentle parallax of the playground with the mouse */
  var pg = $(".playground");
  if (pg && !reduced && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      var dx = e.clientX / window.innerWidth - 0.5, dy = e.clientY / window.innerHeight - 0.5;
      pg.style.transform = "translate(" + dx * -14 + "px," + dy * -10 + "px)";
    }, { passive: true });
  }

  /* 3D tilt on cards */
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--tilt-y", px * 10 + "deg");
        card.style.setProperty("--tilt-x", py * -10 + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--tilt-y", "0deg"); card.style.setProperty("--tilt-x", "0deg");
      });
    });
  }

  /* Platform switch + screenshot slideshow */
  var sw = $(".switch"), device = $(".device");
  if (sw && device) {
    $$("button", sw).forEach(function (b) {
      b.addEventListener("click", function () {
        var os = b.getAttribute("data-os");
        sw.setAttribute("data-os", os); device.setAttribute("data-os", os);
        $$("button", sw).forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        var cap = $(".device-caption");
        if (cap) cap.textContent = os === "ios" ? "On iPhone and iPad" : "On Android phones and tablets";
      });
    });
  }
  var slides = $$(".device .screen img"), dots = $$(".dots button"), cur = 0, timer = 0;
  function show(i) {
    if (!slides.length) return;
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle("on", k === cur); });
    dots.forEach(function (d, k) { d.setAttribute("aria-current", k === cur); });
  }
  function auto() { clearInterval(timer); if (!reduced) timer = setInterval(function () { show(cur + 1); }, 3200); }
  dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); auto(); }); });
  if (slides.length) { show(0); auto(); }

  /* Horizontal screenshot strip: arrows + drag */
  var strip = $(".shots");
  if (strip) {
    var step = function () { var f = $("figure", strip); return f ? f.getBoundingClientRect().width + 22 : 400; };
    var prev = $("[data-shots='prev']"), next = $("[data-shots='next']");
    if (prev) prev.addEventListener("click", function () { strip.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { strip.scrollBy({ left: step(), behavior: "smooth" }); });
    var down = false, startX = 0, startL = 0;
    strip.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; startX = e.clientX; startL = strip.scrollLeft; strip.classList.add("dragging"); });
    window.addEventListener("pointermove", function (e) { if (down) strip.scrollLeft = startL - (e.clientX - startX); });
    window.addEventListener("pointerup", function () { if (down) { down = false; strip.classList.remove("dragging"); } });
  }

  /* Big app icon on app pages: tap for confetti */
  $$(".big-icon").forEach(function (ic) {
    ic.addEventListener("click", function () {
      var r = ic.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 24);
    });
  });

  /* Panda collection (Pand Ot page) */
  var pandas = $$(".panda");
  pandas.forEach(function (p, i) {
    p.addEventListener("click", function () {
      var on = !p.classList.contains("on");
      pandas.forEach(function (q, k) { q.classList.toggle("on", on ? k <= i : k < i); q.setAttribute("aria-pressed", q.classList.contains("on")); });
      var r = p.getBoundingClientRect();
      if (on) burst(r.left + r.width / 2, r.top + r.height / 2, 12);
      var note = $(".panda-note");
      var n = pandas.filter(function (q) { return q.classList.contains("on"); }).length;
      if (note) note.textContent = n === pandas.length ? "All six pandas unlocked. Mega!" : n + " of " + pandas.length + " pandas unlocked. Keep learning!";
    });
  });

  /* Copy email */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      var done = function () {
        var label = $("span", b), old = label.textContent;
        label.textContent = "Copied!"; b.setAttribute("data-done", "true");
        var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 12);
        setTimeout(function () { label.textContent = old; b.removeAttribute("data-done"); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { location.href = "mailto:" + text; });
      else location.href = "mailto:" + text;
    });
  });

  /* Support form: builds a mailto with the app and message */
  var form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var app = (form.querySelector("input[name=app]:checked") || {}).value || "General";
      var topic = form.topic.value;
      var device = form.device.value.trim();
      var msg = form.message.value.trim();
      var body = msg + "\n\n---\nApp: " + app + "\nTopic: " + topic + (device ? "\nDevice: " + device : "");
      location.href = "mailto:" + form.getAttribute("data-email") + "?subject=" + encodeURIComponent("[" + app + "] " + topic) + "&body=" + encodeURIComponent(body);
    });
  }

  /* Footer year */
  $$("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
