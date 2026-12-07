// js/pro-effects.js — تأثيرات الواجهة الاحترافية (Tech Hub Club)
// يعتمد على css/pro-effects.css. يعمل بعد main.js.
(function () {
  "use strict";
  var root = document.documentElement;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 1 + 2. Card spotlight & border glow ----------
  var GLOW_SEL = ".card, .event-card, .strip-card, .member-card, .stat-card, .info-card";
  document.querySelectorAll(GLOW_SEL).forEach(function (el) {
    el.classList.add("pro-glow");
  });
  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest && e.target.closest(".pro-glow");
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - r.left) + "px");
    card.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  // ---------- 3. Hero glare ----------
  var heroFrame = document.querySelector(".hero-media-frame");
  if (heroFrame && finePointer) {
    var glare = document.createElement("span");
    glare.className = "pro-glare";
    heroFrame.appendChild(glare);
    heroFrame.addEventListener("pointermove", function (e) {
      var r = heroFrame.getBoundingClientRect();
      heroFrame.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100) + "%");
      heroFrame.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100) + "%");
    }, { passive: true });
  }

  // ---------- 4. Magnetic buttons ----------
  if (finePointer && !reduced) {
    document.querySelectorAll(".btn-primary, .btn-yellow, .btn-teal").forEach(function (b) {
      b.classList.add("pro-magnetic");
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var y = (e.clientY - (r.top + r.height / 2)) * 0.25;
        b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  // ---------- 5. Ripple on press ----------
  if (!reduced) {
    var RIPPLE_SEL = ".btn, .pill, .quick-chip, .card, .event-card, .strip-card, .member-card";
    document.addEventListener("pointerdown", function (e) {
      var host = e.target.closest && e.target.closest(RIPPLE_SEL);
      if (!host) return;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      host.classList.add("pro-host");
      var r = host.getBoundingClientRect();
      var s = document.createElement("span");
      s.className = "pro-ripple";
      s.style.left = (e.clientX - r.left) + "px";
      s.style.top = (e.clientY - r.top) + "px";
      host.appendChild(s);
      setTimeout(function () { s.remove(); }, 650);
    });
  }

  // ---------- 6. Custom cursor ----------
  if (finePointer && !reduced) {
    root.classList.add("pro-cursor-on");
    var dot = document.createElement("div");
    dot.className = "pro-cursor-dot";
    var ring = document.createElement("div");
    ring.className = "pro-cursor-ring";
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      dot.classList.remove("is-hidden");
      ring.classList.remove("is-hidden");
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () {
      dot.classList.add("is-hidden"); ring.classList.add("is-hidden");
    });
    (function loop() {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest && e.target.closest("a, button, .pro-glow, input, select, textarea");
      ring.classList.toggle("is-hover", !!t);
    });
  }

  // ---------- 8. Header shrink + scrollspy ----------
  var header = document.querySelector(".site-header");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".main-nav a"));
  var spyTargets = [];
  navLinks.forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.indexOf("#") > -1 && href.split("#")[0] === (location.pathname.split("/").pop() || "index.html")) {
      var sec = document.getElementById(href.split("#")[1]);
      if (sec) spyTargets.push({ link: a, sec: sec });
    }
  });
  var ticking = false;
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 40);
    if (spyTargets.length) {
      var y = window.scrollY + window.innerHeight * 0.35;
      var current = null;
      spyTargets.forEach(function (t) { if (t.sec.offsetTop <= y) current = t; });
      navLinks.forEach(function (a) { a.classList.remove("nav-active"); a.removeAttribute("aria-current"); });
      if (current) {
        current.link.classList.add("nav-active");
        current.link.setAttribute("aria-current", "location");
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // ---------- 9. Marquee (partners / club strip) ----------
  var marqueeHost = document.querySelector("[data-pro-marquee]");
  if (marqueeHost) {
    var labels = (marqueeHost.getAttribute("data-pro-marquee") || "").split("|").filter(Boolean);
    var itemsHtml = labels.map(function (t) {
      return '<span class="pro-marquee-item"><i></i>' + t + '</span>';
    }).join("");
    marqueeHost.innerHTML = '<div class="pro-marquee-track">' + itemsHtml + itemsHtml + '</div>';
    marqueeHost.setAttribute("aria-hidden", "true");
  }

  // ---------- 10. Timeline (about page) ----------
  var timeline = document.querySelector(".pro-timeline");
  if (timeline) {
    var steps = Array.prototype.slice.call(timeline.querySelectorAll(".pro-step"));
    var fill = timeline.querySelector(".pro-timeline-fill");
    var stepObs = "IntersectionObserver" in window && new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); stepObs.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    steps.forEach(function (s) {
      if (reduced || !stepObs) s.classList.add("is-in");
      else stepObs.observe(s);
    });
    if (fill) {
      var updateFill = function () {
        var r = timeline.getBoundingClientRect();
        var vh = window.innerHeight;
        var progress = (vh * 0.6 - r.top) / r.height;
        progress = Math.max(0, Math.min(1, progress));
        fill.style.height = (progress * 100) + "%";
      };
      window.addEventListener("scroll", updateFill, { passive: true });
      updateFill();
    }
  }

  // ---------- 11. Command palette (Ctrl+K) ----------
  var PAGES = [
    { t: "الرئيسية", u: "index.html", d: "الصفحة الرئيسية" },
    { t: "الفعاليات", u: "events.html", d: "ورش ومسابقات ولقاءات" },
    { t: "الأخبار", u: "index.html#news", d: "آخر أخبار النادي" },
    { t: "الأعضاء", u: "members.html", d: "أعضاء النادي والمنظمون" },
    { t: "عن النادي", u: "about.html", d: "تعرف على Tech Hub Club" },
    { t: "تواصل معنا", u: "contact.html", d: "الدعم والاستفسارات" },
    { t: "تسجيل الدخول", u: "login.html", d: "حسابك على المنصة" },
    { t: "إنشاء حساب", u: "register.html", d: "انضم للنادي" },
    { t: "بروفايلي", u: "profile.html", d: "تسجيلاتك ومظهرك" }
  ];
  var pal = document.createElement("div");
  pal.className = "pro-palette";
  pal.setAttribute("role", "dialog");
  pal.setAttribute("aria-modal", "true");
  pal.setAttribute("aria-label", "بحث سريع");
  pal.innerHTML =
    '<div class="pro-palette-box">' +
      '<input class="pro-palette-input" type="search" placeholder="ابحث عن صفحة... (Ctrl+K)" autocomplete="off">' +
      '<ul class="pro-palette-list" role="listbox"></ul>' +
      '<div class="pro-palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> تنقل</span><span><kbd>Enter</kbd> فتح</span><span><kbd>Esc</kbd> إغلاق</span></div>' +
    '</div>';
  document.body.appendChild(pal);
  var input = pal.querySelector("input");
  var list = pal.querySelector(".pro-palette-list");
  var idx = 0;
  var shown = [];

  function render() {
    var q = input.value.trim().toLowerCase();
    shown = PAGES.filter(function (p) {
      return !q || (p.t + " " + p.d).toLowerCase().indexOf(q) > -1;
    });
    idx = 0;
    if (!shown.length) {
      list.innerHTML = '<li class="pro-palette-empty">لا توجد نتائج</li>';
      return;
    }
    list.innerHTML = shown.map(function (p, i) {
      return '<li><a href="' + p.u + '" data-i="' + i + '' + '" class="' + (i === 0 ? "is-active" : "") + '">' +
        '<span>' + p.t + '</span><small>' + p.d + '</small></a></li>';
    }).join("");
  }
  function setActive(n) {
    var items = list.querySelectorAll("a");
    if (!items.length) return;
    idx = (n + items.length) % items.length;
    items.forEach(function (a, i) { a.classList.toggle("is-active", i === idx); });
    items[idx].scrollIntoView({ block: "nearest" });
  }
  function openPal() {
    pal.classList.add("open");
    input.value = "";
    render();
    setTimeout(function () { input.focus(); }, 30);
  }
  function closePal() { pal.classList.remove("open"); }

  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(idx + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(idx - 1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[idx]) location.href = shown[idx].u;
    }
  });
  pal.addEventListener("click", function (e) { if (e.target === pal) closePal(); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      pal.classList.contains("open") ? closePal() : openPal();
    } else if (e.key === "Escape" && pal.classList.contains("open")) {
      closePal();
    }
  });
  var searchBtn = document.createElement("button");
  searchBtn.type = "button";
  searchBtn.className = "theme-toggle pro-search-btn";
  searchBtn.setAttribute("aria-label", "بحث سريع (Ctrl+K)");
  searchBtn.title = "بحث سريع (Ctrl+K)";
  searchBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
  searchBtn.addEventListener("click", openPal);
  var actions = document.querySelector(".header-actions");
  if (actions) actions.insertBefore(searchBtn, actions.firstChild);
})();
