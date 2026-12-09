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
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/></svg>' +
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
      var themeObj = themes.find(function (t) { return t.id === applied; });
      if (window.thcToast && themeObj) window.thcToast('تم تطبيق سمة "' + themeObj.name + '"');
      var profLabel = document.getElementById("profileThemeName");
      var profSwatch = document.getElementById("profileThemeSwatch");
      if (profLabel && themeObj) profLabel.textContent = themeObj.name;
      if (profSwatch && themeObj) profSwatch.style.background = themeObj.preview;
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
      if (window.thcToast) window.thcToast("تم تحديث لون النمط");
    }
  });
})();

// Delightful Micro-Interactions: Scroll Progress Bar + Toast + Animated Checkmark Celebration
(function () {
  // 1. Top Scroll Progress Bar
  var bar = document.createElement("div");
  bar.className = "thc-scroll-bar";
  document.body.appendChild(bar);
  function updateScrollBar() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = pct + "%";
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  // 2. Floating Toast Notification
  var toastTimer = null;
  window.thcToast = function (msg) {
    var el = document.querySelector(".thc-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "thc-toast";
      document.body.appendChild(el);
    }
    el.innerHTML =
      '<span class="thc-toast-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></span>' +
      '<span>' + msg + '</span>';
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
  };

  // 3. Animated Checkmark Celebration Overlay (Login / Register / Event Success)
  window.thcCelebrate = function (title, subtitle, redirectUrl) {
    var old = document.querySelector(".thc-celebrate-overlay");
    if (old) old.remove();
    var overlay = document.createElement("div");
    overlay.className = "thc-celebrate-overlay";
    var sparks = "";
    for (var i = 0; i < 8; i++) {
      sparks += '<span class="thc-spark" style="--i:' + i + '"></span>';
    }
    overlay.innerHTML =
      '<div class="thc-celebrate-card" role="status" aria-live="polite">' +
        '<div class="thc-check-wrap">' +
          sparks +
          '<svg class="thc-check-svg" viewBox="0 0 64 64" fill="none">' +
            '<circle class="thc-check-circle" cx="32" cy="32" r="28" stroke-width="4"/>' +
            '<path class="thc-check-mark" d="M20 33l8.5 8.5L45 24" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</div>' +
        '<h3>' + (title || "تم بنجاح!") + '</h3>' +
        (subtitle ? '<p>' + subtitle + '</p>' : '') +
      '</div>';
    document.body.appendChild(overlay);
    if (redirectUrl) {
      setTimeout(function () { location.href = redirectUrl; }, 1350);
    } else {
      setTimeout(function () {
        overlay.classList.add("hiding");
        setTimeout(function () { overlay.remove(); }, 300);
      }, 1700);
    }
  };

  // 4. High-Craft Front-End: Ambient Cursor Spotlight + 3D Card Tilt + Staggered Reveals + Stat Counters
  if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    var spot = document.createElement("div");
    spot.className = "thc-spotlight";
    document.body.appendChild(spot);
    var rafSpot = false;
    var sx = -999, sy = -999;
    window.addEventListener("mousemove", function (e) {
      sx = e.clientX;
      sy = e.clientY;
      if (!rafSpot) {
        rafSpot = true;
        requestAnimationFrame(function () {
          spot.style.transform = "translate3d(" + (sx - 220) + "px," + (sy - 220) + "px,0)";
          spot.style.opacity = "1";
          rafSpot = false;
        });
      }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { spot.style.opacity = "0"; });

    // Subtle 3D tilt on cards & hero frame
    document.addEventListener("mousemove", function (e) {
      var card = e.target.closest(".strip-card, .event-card, .hero-media-frame");
      if (!card) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      var tilt = card.classList.contains("hero-media-frame") ? 6 : 8;
      card.style.transform = "perspective(900px) rotateX(" + (-y * tilt).toFixed(2) + "deg) rotateY(" + (x * tilt).toFixed(2) + "deg) translateY(-4px)";
    }, { passive: true });

    document.addEventListener("mouseout", function (e) {
      var card = e.target.closest(".strip-card, .event-card, .hero-media-frame");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    });
  }

  // Staggered scroll reveal for all cards & sections
  var animTargets = document.querySelectorAll(".strip-card, .event-card, .member-card, .stat-card, .section-head");
  if ("IntersectionObserver" in window && animTargets.length) {
    var staggerObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("thc-in");
          staggerObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    animTargets.forEach(function (el, idx) {
      el.classList.add("thc-anim");
      el.style.transitionDelay = Math.min((idx % 6) * 70, 350) + "ms";
      staggerObs.observe(el);
    });
  }

  // Animated count-up for numeric stats
  var stats = document.querySelectorAll(".stat-num");
  if ("IntersectionObserver" in window && stats.length) {
    var statObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var raw = el.textContent.trim();
        var num = parseInt(raw.replace(/[^\d]/g, ""), 10);
        if (!isNaN(num) && num > 0 && num < 100000) {
          var suffix = raw.replace(/[\d,.\s]/g, "");
          var start = performance.now();
          var dur = 900;
          function tick(now) {
            var p = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(num * eased) + suffix;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }
        statObs.unobserve(el);
      });
    }, { threshold: 0.3 });
    stats.forEach(function (s) { statObs.observe(s); });
  }

  // 5. Mobile Eye-Catching Animations: Scroll-Centered Card Glow + Touch Spring
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
    var touchCards = document.querySelectorAll(".strip-card, .event-card, .member-card, .stat-card");
    if ("IntersectionObserver" in window && touchCards.length) {
      var focusObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          entry.target.classList.toggle("thc-mobile-focus", entry.isIntersecting);
        });
      }, { threshold: 0.65, rootMargin: "-12% 0px -18% 0px" });
      touchCards.forEach(function (c) { focusObs.observe(c); });
    }
  }

  // 6. Smart Addition in Profile Page: "مظهرك المفضل" Theme Shortcut Card
  var bioBtn = document.getElementById("enableBioBtn");
  if (bioBtn && bioBtn.closest(".info-card") && !document.getElementById("profileThemeCard")) {
    var curId = localStorage.getItem("thc_accent") || "teal";
    var activeCard = document.querySelector('.theme-card-btn[data-accent="' + curId + '"]');
    var curName = activeCard ? activeCard.querySelector(".theme-card-name").textContent : "التركوازي";
    var curBg = activeCard ? activeCard.querySelector(".theme-card-swatch").style.background : "linear-gradient(135deg, #083F44, #0E7C86, #f5bc35)";
    var sec = document.createElement("section");
    sec.className = "info-card";
    sec.id = "profileThemeCard";
    sec.innerHTML =
      '<h2 class="section-title">مظهرك المفضل</h2>' +
      '<p class="muted" style="margin-bottom:14px;">السمة الحالية: <strong id="profileThemeName">' + curName + '</strong></p>' +
      '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
        '<span id="profileThemeSwatch" style="width:54px;height:34px;border-radius:10px;display:inline-block;border:1.5px solid var(--border-strong);background:' + curBg + '"></span>' +
        '<button id="openThemeFromProfile" class="btn btn-outline btn-small" type="button">تغيير السمة واللون ✨</button>' +
      '</div>';
    bioBtn.closest(".info-card").insertAdjacentElement("afterend", sec);
    document.getElementById("openThemeFromProfile").addEventListener("click", function (e) {
      e.stopPropagation();
      var ab = document.querySelector(".accent-btn");
      if (ab) {
        ab.click();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  // 0. Browser Tab Favicon (Logo next to site title in browser tab)
  if (!document.querySelector('link[rel*="icon"]')) {
    var fav = document.createElement("link");
    fav.rel = "icon";
    fav.type = "image/png";
    fav.href = "assets/club-logo.png";
    document.head.appendChild(fav);
  }

  // 7. Creative 5-Second Orbital + Particle Constellation Splash Screen (Once per session, with Skip)
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && !sessionStorage.getItem("thc_splashed")) {
    sessionStorage.setItem("thc_splashed", "1");
    var splash = document.createElement("div");
    splash.className = "thc-splash";
    splash.innerHTML =
      '<canvas class="thc-splash-canvas" id="thcSplashCanvas"></canvas>' +
      '<div class="thc-splash-aurora"></div>' +
      '<button type="button" class="thc-splash-skip">تخطي ↵</button>' +
      '<div class="thc-splash-inner">' +
        '<span class="thc-hud thc-hud-tl"></span><span class="thc-hud thc-hud-tr"></span>' +
        '<span class="thc-hud thc-hud-bl"></span><span class="thc-hud thc-hud-br"></span>' +
        '<div class="thc-splash-stage">' +
          '<span class="thc-pulse-wave"></span>' +
          '<span class="thc-pulse-wave thc-pulse-wave-2"></span>' +
          '<span class="thc-orbit thc-orbit-1"><span class="thc-sat"></span></span>' +
          '<span class="thc-orbit thc-orbit-2"><span class="thc-sat"></span></span>' +
          '<span class="thc-orbit thc-orbit-3"></span>' +
          '<span class="thc-splash-logo-bg"><img src="assets/club-logo.png" alt="Tech Hub Club"><span class="thc-holo-scan"></span></span>' +
        '</div>' +
        '<div class="thc-splash-badge">UNIVERSITY TECH COMMUNITY</div>' +
        '<div class="thc-splash-title brand-en">Tech Hub Club</div>' +
        '<div class="thc-splash-status" id="thcSplashStatus">تهيئة بيئة النادي الرقمية...</div>' +
        '<div class="thc-splash-progress-wrap">' +
          '<div class="thc-splash-bar"><span class="thc-splash-fill" id="thcSplashFill"></span></div>' +
          '<span class="thc-splash-pct brand-en" id="thcSplashPct">0%</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(splash);

    // Interactive Neural/Circuit Constellation Canvas
    var canvas = document.getElementById("thcSplashCanvas");
    var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    var cs = getComputedStyle(document.documentElement);
    var c1 = (cs.getPropertyValue("--teal") || "#0E7C86").trim();
    var c2 = (cs.getPropertyValue("--yellow") || "#f5bc35").trim();
    var pts = [];
    var pointer = { x: -999, y: -999 };
    function resizeCanvas() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    if (ctx) {
      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
      splash.addEventListener("mousemove", function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
      splash.addEventListener("touchmove", function (e) {
        if (e.touches[0]) { pointer.x = e.touches[0].clientX; pointer.y = e.touches[0].clientY; }
      }, { passive: true });
      var count = window.innerWidth < 640 ? 28 : 48;
      for (var k = 0; k < count; k++) {
        pts.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          r: Math.random() * 2.2 + 1.2,
          alt: k % 2 === 0
        });
      }
    }

    var stages = [
      [0, "تهيئة بيئة النادي الرقمية..."],
      [28, "تحميل الفعاليات وورش العمل..."],
      [58, "تجهيز السمات والتأثيرات البصرية..."],
      [86, "أهلاً بيك في Tech Hub Club ✨"]
    ];
    var fillEl = document.getElementById("thcSplashFill");
    var pctEl = document.getElementById("thcSplashPct");
    var statusEl = document.getElementById("thcSplashStatus");
    var closed = false;

    function closeSplash() {
      if (closed) return;
      closed = true;
      window.removeEventListener("resize", resizeCanvas);
      splash.classList.add("thc-splash-hide");
      setTimeout(function () { splash.remove(); }, 700);
    }

    splash.querySelector(".thc-splash-skip").addEventListener("click", closeSplash);

    var totalMs = 4800;
    var startT = performance.now();
    function stepSplash(now) {
      if (closed) return;
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var i = 0; i < pts.length; i++) {
          var a = pts[i];
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
          if (a.y < 0 || a.y > canvas.height) a.vy *= -1;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fillStyle = a.alt ? c1 : c2;
          ctx.globalAlpha = 0.75;
          ctx.fill();
          for (var j = i + 1; j < pts.length; j++) {
            var b = pts[j];
            var dx = a.x - b.x, dy = a.y - b.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 125) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = c1;
              ctx.globalAlpha = (1 - dist / 125) * 0.35;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
          var pdx = a.x - pointer.x, pdy = a.y - pointer.y;
          var pdist = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pdist < 150) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = c2;
            ctx.globalAlpha = (1 - pdist / 150) * 0.55;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      var p = Math.min(1, (now - startT) / totalMs);
      var eased = 1 - Math.pow(1 - p, 2.2);
      var pct = Math.round(eased * 100);
      if (fillEl) fillEl.style.width = pct + "%";
      if (pctEl) pctEl.textContent = pct + "%";
      for (var s = stages.length - 1; s >= 0; s--) {
        if (pct >= stages[s][0]) {
          if (statusEl && statusEl.textContent !== stages[s][1]) {
            statusEl.textContent = stages[s][1];
          }
          break;
        }
      }
      if (p < 1) {
        requestAnimationFrame(stepSplash);
      } else {
        setTimeout(closeSplash, 220);
      }
    }
    requestAnimationFrame(stepSplash);
  }
})();
