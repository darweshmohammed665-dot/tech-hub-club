// js/main.js — إعدادات عامة للموقع (Tech Hub Club)
// الوضع الليلي/النهاري + قائمة الموبايل + أنيميشن الظهور مع السكرول
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("thc_theme");
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }

  const MOON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const toggle = document.getElementById("themeToggle") || document.getElementById("themeBtn");

  function paintIcon() {
    if (!toggle) return;
    const dark = root.getAttribute("data-theme") === "dark";
    toggle.innerHTML = dark ? SUN : MOON;
    toggle.setAttribute("aria-label", dark ? "الوضع النهاري" : "الوضع الليلي");
  }

  paintIcon();
  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("thc_theme", next);
      paintIcon();
    });
  }

  // قائمة الموبايل
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Scroll Reveal للسكاشن
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-visible"));
  }
})();

// Bottom mobile navigation (fixed, always visible on phones)
(function () {
  if (document.querySelector(".bottom-nav")) return;
  var page = location.pathname.split("/").pop() || "index.html";
  var items = [
    ["index.html", "الرئيسية", '<path d="M3 10.5L12 3l9 7.5V21h-6v-6h-6v6H3z"/>'],
    ["events.html", "الفعاليات", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
    ["index.html#news", "الأخبار", '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/>'],
    ["members.html", "الأعضاء", '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><circle cx="17.5" cy="9" r="2.8"/><path d="M16 15.2c2.6.2 4.6 1.7 5.3 4.8"/>'],
    ["contact.html", "تواصل", '<path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/>']
  ];
  var nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "التنقل السفلي");
  nav.innerHTML = items.map(function (it) {
    var active = page === it[0] ? ' class="active"' : "";
    return '<a href="' + it[0] + '"' + active + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + it[2] + '</svg><span>' + it[1] + '</span></a>';
  }).join("");
  document.body.appendChild(nav);
})();

// Dynamic theme-reactive SVG logo (replaces static PNG on all pages)
(function () {
  var wrap = document.querySelector(".brand-logo-wrap");
  if (!wrap) return;
  wrap.classList.add("brand-logo-dynamic");
  wrap.innerHTML =
    '<svg class="brand-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="thcLogoGrad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0%" stop-color="var(--teal)"/>' +
          '<stop offset="100%" stop-color="var(--yellow)"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="24" cy="25" r="11" stroke="url(#thcLogoGrad)" stroke-width="2.6"/>' +
      '<circle cx="24" cy="25" r="4.2" fill="url(#thcLogoGrad)"/>' +
      '<path d="M24 14v5M24 31v5M13 25h5M30 25h5M16.5 17.5l3.2 3.2M28.3 29.3l3.2 3.2M31.5 17.5l-3.2 3.2M19.7 29.3l-3.2 3.2" stroke="var(--teal)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="8.5" r="3.4" fill="var(--teal)"/>' +
      '<circle cx="10.5" cy="34.5" r="3.2" fill="var(--yellow)"/>' +
      '<circle cx="37.5" cy="34.5" r="3.2" fill="var(--yellow)"/>' +
      '<path d="M24 12v2M13.2 32.8l2.4-1.6M34.8 32.8l-2.4-1.6" stroke="url(#thcLogoGrad)" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';
})();

// 3D Glossy Icons (Orb, Torus Ring, Tilted Pill) matching Theme Studio UI
(function () {
  var orb3D =
    '<svg class="ico-3d" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="orbG" cx="32%" cy="28%" r="72%">' +
          '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
          '<stop offset="28%" stop-color="var(--yellow)"/>' +
          '<stop offset="78%" stop-color="var(--teal)"/>' +
          '<stop offset="100%" stop-color="var(--teal-dark)"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<circle cx="24" cy="24" r="19" fill="url(#orbG)"/>' +
    '</svg>';

  var ring3D =
    '<svg class="ico-3d" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="ringG" cx="30%" cy="25%" r="75%">' +
          '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
          '<stop offset="35%" stop-color="var(--yellow)"/>' +
          '<stop offset="85%" stop-color="var(--teal)"/>' +
          '<stop offset="100%" stop-color="var(--teal-dark)"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<path fill-rule="evenodd" clip-rule="evenodd" d="M24 5C13.5 5 5 13.5 5 24s8.5 19 19 19 19-8.5 19-19S34.5 5 24 5zm0 10.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z" fill="url(#ringG)"/>' +
    '</svg>';

  var pill3D =
    '<svg class="ico-3d" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="pillG" cx="30%" cy="28%" r="75%">' +
          '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
          '<stop offset="32%" stop-color="var(--yellow)"/>' +
          '<stop offset="82%" stop-color="var(--teal)"/>' +
          '<stop offset="100%" stop-color="var(--teal-dark)"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect x="7" y="15" width="34" height="18" rx="9" transform="rotate(-32 24 24)" fill="url(#pillG)"/>' +
    '</svg>';

  var shapes = [orb3D, ring3D, pill3D];
  document.querySelectorAll(".strip-ico").forEach(function (el, idx) {
    el.classList.add("strip-ico-3d");
    el.innerHTML = shapes[idx % shapes.length];
  });

  document.querySelectorAll(".floating-ico").forEach(function (el, idx) {
    el.classList.add("floating-ico-3d");
    el.innerHTML = idx % 2 === 0 ? orb3D : ring3D;
  });
})();

// Color theme picker (Theme Studio with 22+ gradient & glass themes)
(function () {
  var root = document.documentElement;
  var THEME_KEY = "thc_accent";
  var PATTERN_PREFIX = "thc_pattern_";

  var themes = [
    { id: "teal", name: "التركوازي", preview: "linear-gradient(135deg, #083F44 0%, #0E7C86 55%, #f5bc35 100%)", defaultMode: null },
    { id: "dark-chrome", name: "كروم داكن", preview: "linear-gradient(135deg, #1b1d21 0%, #4b5059 55%, #b8bec7 100%)", defaultMode: "dark" },
    { id: "liquid-chrome-3d", name: "كروم سائل 3D", preview: "linear-gradient(135deg, #d7dce2 0%, #6b717a 32%, #0a0b0d 55%, #3d4148 82%, #7d838d 100%)", defaultMode: "dark" },
    { id: "dot-os", name: "Dot OS", preview: "linear-gradient(135deg, #ff5e3a 0%, #e11d74 52%, #7c3aed 100%)", defaultMode: null },
    { id: "warm-amber", name: "إمبر دافئ", preview: "linear-gradient(135deg, #2b0f03 0%, #9a3412 52%, #ea7b30 100%)", defaultMode: "dark" },
    { id: "opal", name: "أوبال", preview: "linear-gradient(135deg, #0d2b2b 0%, #2dd4bf 48%, #a855f7 100%)", defaultMode: null },
    { id: "moving-glass", name: "زجاج متحرك", preview: "linear-gradient(135deg, #7e93a6 0%, #f3c68f 52%, #2c2824 100%)", defaultMode: null },
    { id: "y2k-holo", name: "Y2K هولو", preview: "linear-gradient(135deg, #0f172a 0%, #38bdf8 46%, #c084fc 100%)", defaultMode: null },
    { id: "deerflow", name: "DeerFlow", preview: "linear-gradient(135deg, #9c7a62 0%, #140f0d 52%, #9f2213 100%)", defaultMode: "dark" },
    { id: "y2k-reboot", name: "Y2K ريبوت", preview: "linear-gradient(135deg, #fce7f3 0%, #f472b6 50%, #c084fc 100%)", defaultMode: "light" },
    { id: "warm-glass", name: "زجاج دافئ", preview: "linear-gradient(135deg, #fbd2c0 0%, #fb7b54 50%, #3d1b10 100%)", defaultMode: null },
    { id: "y2k-glossy", name: "Y2K جلوسي", preview: "linear-gradient(135deg, #f1f5f9 0%, #7aa2d4 52%, #4f46e5 100%)", defaultMode: "light" },
    { id: "thermal", name: "حراري", preview: "linear-gradient(135deg, #0284c7 0%, #22d3ee 32%, #facc15 68%, #ea580c 100%)", defaultMode: null },
    { id: "glassy-blue", name: "أزرق زجاجي", preview: "linear-gradient(135deg, #bae6fd 0%, #60a5fa 48%, #1d4ed8 100%)", defaultMode: "light" },
    { id: "dark-lime", name: "داكن وليموني", preview: "linear-gradient(135deg, #1b2407 0%, #65a30d 55%, #bef264 100%)", defaultMode: "dark" },
    { id: "pastel-glass", name: "زجاج باستيل", preview: "linear-gradient(135deg, #fde2d8 0%, #e2d4f8 52%, #c7f0f5 100%)", defaultMode: "light" },
    { id: "soft-mist", name: "ضباب ناعم", preview: "linear-gradient(135deg, #fb8a75 0%, #d8c4f2 52%, #6b72d6 100%)", defaultMode: "light" },
    { id: "neon-run", name: "جري نيون", preview: "linear-gradient(135deg, #1c0f0a 0%, #7c2d12 50%, #ea580c 100%)", defaultMode: "dark" },
    { id: "track", name: "مضمار", preview: "linear-gradient(135deg, #f8e1e4 0%, #f07b8b 52%, #c83349 100%)", defaultMode: "light" },
    { id: "iron-gym", name: "جيم حديد", preview: "linear-gradient(135deg, #272716 0%, #856b0e 52%, #eab308 100%)", defaultMode: "dark" },
    { id: "biphoria", name: "BiPhoria", preview: "linear-gradient(135deg, #ec4899 0%, #9333ea 50%, #3b82f6 100%)", defaultMode: "dark" },
    { id: "abstract-3d", name: "3D مجرد", preview: "linear-gradient(135deg, #fda481 0%, #f472b6 52%, #9333ea 100%)", defaultMode: null },
    { id: "clean-ui", name: "UI نظيف", preview: "linear-gradient(135deg, #ffffff 0%, #eef2ff 54%, #6384ff 100%)", defaultMode: "light" },
    { id: "y2k", name: "Y2K", preview: "linear-gradient(135deg, #fff1f8 0%, #f9a8d4 52%, #c084fc 100%)", defaultMode: "light" },
    { id: "silver-chrome", name: "سيلفر كروم", preview: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 52%, #64748b 100%)", defaultMode: "light" }
  ];

  var patternColors = [
    { id: "auto", label: "تلقائي", color: "conic-gradient(#0E7C86, #7C3AED, #EC4899, #F97316, #0E7C86)" },
    { id: "red", label: "أحمر", color: "#EF4444" },
    { id: "violet", label: "بنفسجي", color: "#A855F7" },
    { id: "pink", label: "وردي", color: "#EC4899" },
    { id: "orange", label: "برتقالي", color: "#F97316" },
    { id: "cyan", label: "سماوي", color: "#06B6D4" },
    { id: "lime", label: "ليموني", color: "#A3E635" },
    { id: "blue", label: "أزرق", color: "#3B82F6" },
    { id: "gold", label: "ذهبي", color: "#EAB308" },
    { id: "emerald", label: "زمردي", color: "#10B981" },
    { id: "slate", label: "رمادي", color: "#64748B" }
  ];

  function applyPatternColor(themeId, colorVal) {
    if (!colorVal || colorVal === "auto") {
      root.style.removeProperty("--teal");
      root.style.removeProperty("--yellow");
      root.removeAttribute("data-pattern");
    } else {
      root.style.setProperty("--teal", colorVal);
      root.style.setProperty("--yellow", colorVal);
      root.setAttribute("data-pattern", colorVal);
    }
  }

  function applyTheme(themeId, switchMode) {
    var found = themes.find(function (t) { return t.id === themeId; }) || themes[0];
    if (found.id === "teal") {
      root.removeAttribute("data-accent");
      localStorage.removeItem(THEME_KEY);
    } else {
      root.setAttribute("data-accent", found.id);
      localStorage.setItem(THEME_KEY, found.id);
    }
    if (switchMode && found.defaultMode) {
      root.setAttribute("data-theme", found.defaultMode);
      localStorage.setItem("thc_theme", found.defaultMode);
      var tgl = document.getElementById("themeToggle") || document.getElementById("themeBtn");
      if (tgl) {
        var dark = found.defaultMode === "dark";
        tgl.innerHTML = dark
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      }
    }
    var savedPat = localStorage.getItem(PATTERN_PREFIX + found.id) || "auto";
    applyPatternColor(found.id, savedPat);
    return found.id;
  }

  var savedAccent = localStorage.getItem(THEME_KEY) || "teal";
  applyTheme(savedAccent, false);

  var actions = document.querySelector(".header-actions");
  if (!actions || document.querySelector(".accent-picker")) return;

  var wrap = document.createElement("span");
  wrap.className = "accent-picker";
  wrap.innerHTML =
    '<button class="accent-btn" type="button" aria-label="سمات المظهر" title="سمات المظهر">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor"/><path d="M12 21c4 0 4-3 1.5-3.5"/></svg>' +
    '</button>' +
    '<div class="accent-menu" hidden>' +
      '<div class="theme-studio-head">' +
        '<strong>سمات المظهر</strong>' +
        '<span class="theme-studio-count">' + themes.length + ' سمة</span>' +
      '</div>' +
      '<div class="theme-cards-grid">' +
        themes.map(function (t) {
          var active = savedAccent === t.id ? " active" : "";
          return '<button class="theme-card-btn' + active + '" type="button" data-accent="' + t.id + '">' +
            '<span class="theme-card-swatch" style="background:' + t.preview + '"></span>' +
            '<span class="theme-card-name">' + t.name + '</span>' +
          '</button>';
        }).join("") +
      '</div>' +
      '<div class="pattern-section">' +
        '<div class="pattern-title">لون النمط (يتغير لكل نمط على حدة)</div>' +
        '<div class="pattern-dots">' +
          patternColors.map(function (p) {
            return '<button class="pattern-dot" type="button" data-pattern="' + p.color + '" data-pattern-id="' + p.id + '" title="' + p.label + '" style="background:' + p.color + '"></button>';
          }).join("") +
        '</div>' +
      '</div>' +
    '</div>';

  actions.insertBefore(wrap, actions.firstChild);

  var btn = wrap.querySelector(".accent-btn");
  var menu = wrap.querySelector(".accent-menu");

  function syncPatternDots(themeId) {
    var activePat = localStorage.getItem(PATTERN_PREFIX + themeId) || "auto";
    menu.querySelectorAll(".pattern-dot").forEach(function (dot) {
      var val = dot.getAttribute("data-pattern-id") === "auto" ? "auto" : dot.getAttribute("data-pattern");
      dot.classList.toggle("active", val === activePat);
    });
  }
  syncPatternDots(savedAccent);

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
  });
  menu.addEventListener("click", function (e) {
    e.stopPropagation();
  });
  document.addEventListener("click", function () {
    menu.hidden = true;
  });

  menu.addEventListener("click", function (e) {
    var card = e.target.closest(".theme-card-btn");
    if (card) {
      var name = card.getAttribute("data-accent");
      var applied = applyTheme(name, true);
      menu.querySelectorAll(".theme-card-btn").forEach(function (c) {
        c.classList.toggle("active", c === card);
      });
      syncPatternDots(applied);
      return;
    }

    var patDot = e.target.closest(".pattern-dot");
    if (patDot) {
      var currentTheme = localStorage.getItem(THEME_KEY) || "teal";
      var patId = patDot.getAttribute("data-pattern-id");
      var patVal = patId === "auto" ? "auto" : patDot.getAttribute("data-pattern");
      if (patVal === "auto") {
        localStorage.removeItem(PATTERN_PREFIX + currentTheme);
      } else {
        localStorage.setItem(PATTERN_PREFIX + currentTheme, patVal);
      }
      applyPatternColor(currentTheme, patVal);
      syncPatternDots(currentTheme);
    }
  });
})();
