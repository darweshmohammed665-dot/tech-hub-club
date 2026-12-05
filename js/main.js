// js/main.js â€” Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø¹Ø§Ù…Ø© Ù„Ù„Ù…ÙˆÙ‚Ø¹ (Tech Hub Club)
// Ø§Ù„ÙˆØ¶Ø¹ Ø§Ù„Ù„ÙŠÙ„ÙŠ/Ø§Ù„Ù†Ù‡Ø§Ø±ÙŠ + Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ù…ÙˆØ¨Ø§ÙŠÙ„ + Ø£Ù†ÙŠÙ…ÙŠØ´Ù† Ø§Ù„Ø¸Ù‡ÙˆØ± Ù…Ø¹ Ø§Ù„Ø³ÙƒØ±ÙˆÙ„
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
    toggle.setAttribute("aria-label", dark ? "Ø§Ù„ÙˆØ¶Ø¹ Ø§Ù„Ù†Ù‡Ø§Ø±ÙŠ" : "Ø§Ù„ÙˆØ¶Ø¹ Ø§Ù„Ù„ÙŠÙ„ÙŠ");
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

  // Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ù…ÙˆØ¨Ø§ÙŠÙ„
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Scroll Reveal Ù„Ù„Ø³ÙƒØ§Ø´Ù†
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


// Color theme picker (full themes)
(function () {
  var savedAccent = localStorage.getItem("thc_accent");
  if (savedAccent) document.documentElement.setAttribute("data-accent", savedAccent);
  var actions = document.querySelector(".header-actions");
  if (!actions || document.querySelector(".accent-picker")) return;
  var themes = [
    ["teal", "التركوازي", "linear-gradient(135deg,#0E7C86,#f5bc35)"],
    ["orange", "البرتقالي الناري", "linear-gradient(135deg,#F06423,#FF8A3D)"],
    ["sunset", "الغروب", "linear-gradient(135deg,#DB2777,#F97316)"],
    ["gold", "الذهبي الليلي", "linear-gradient(135deg,#B48214,#D9A62E)"],
    ["violet", "البنفسجي", "linear-gradient(135deg,#7C3AED,#DB2777)"],
    ["green", "الأخضر الزمردي", "linear-gradient(135deg,#0E9F6E,#65A30D)"],
    ["blue", "الأزرق الملكي", "linear-gradient(135deg,#2563EB,#0284C7)"]
  ];
  var wrap = document.createElement("span");
  wrap.className = "accent-picker";
  wrap.innerHTML = '<button class="accent-btn" type="button" aria-label="سمات الألوان"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor"/><path d="M12 21c4 0 4-3 1.5-3.5"/></svg></button><div class="accent-menu" hidden>' + themes.map(function (t) {
    var active = (savedAccent || "teal") === t[0] ? " active" : "";
    return '<button class="accent-item' + active + '" type="button" data-accent="' + t[0] + '"><span class="accent-swatch" style="background:' + t[2] + '"></span>' + t[1] + '</button>';
  }).join("") + "</div>";
  actions.insertBefore(wrap, actions.firstChild);
  var btn = wrap.querySelector(".accent-btn");
  var menu = wrap.querySelector(".accent-menu");
  btn.addEventListener("click", function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
  document.addEventListener("click", function () { menu.hidden = true; });
  menu.addEventListener("click", function (e) {
    var item = e.target.closest(".accent-item");
    if (!item) return;
    var name = item.getAttribute("data-accent");
    if (name === "teal") { document.documentElement.removeAttribute("data-accent"); localStorage.removeItem("thc_accent"); }
    else { document.documentElement.setAttribute("data-accent", name); localStorage.setItem("thc_accent", name); }
    menu.querySelectorAll(".accent-item").forEach(function (d) { d.classList.toggle("active", d === item); });
    menu.hidden = true;
  });
})();

// Glass quick sheet (bottom sheet like mobile apps)
(function () {
  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function getCard() { try { return JSON.parse(localStorage.getItem("thc_user_card") || "null"); } catch (e) { return null; } }
  var backdrop = document.createElement("div");
  backdrop.className = "quick-sheet-backdrop";
  backdrop.hidden = true;
  var sheet = document.createElement("section");
  sheet.className = "quick-sheet";
  sheet.setAttribute("aria-label", "التنقل السريع");
  sheet.hidden = true;
  document.body.appendChild(backdrop);
  document.body.appendChild(sheet);
  function icon(path) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>'; }
  function row(href, label, path) { return '<a class="quick-row" href="' + href + '"><span class="quick-ico">' + icon(path) + '</span><span>' + label + '</span><span class="quick-chevron">‹</span></a>'; }
  function render() {
    var card = getCard();
    var html = '<div class="quick-handle"></div><div class="quick-head"><h2>التنقل السريع</h2><button class="quick-close" type="button" aria-label="إغلاق">×</button></div>';
    if (card) {
      var initial = (card.name || "؟").trim().charAt(0) || "؟";
      html += '<div class="quick-user"><span class="quick-avatar">' + esc(initial) + '</span><span class="quick-user-text"><strong>' + esc(card.name) + '</strong><small>' + esc(card.email) + '</small></span><span class="quick-role">' + esc(card.role || "عضو") + '</span></div>';
      html += row("profile.html", "ملفي الشخصي وحجوزاتي", '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>');
      if (card.role === "أدمن" || card.role === "منظم") html += row("dashboard.html", card.role === "أدمن" ? "لوحة تحكم الأدمن" : "لوحة المنظم", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>');
    } else {
      html += '<div class="quick-user"><span class="quick-avatar">؟</span><span class="quick-user-text"><strong>زائر</strong><small>سجّل دخولك عشان تحجز وتتابع فعالياتك</small></span><span class="quick-role">زائر</span></div>';
      html += row("login.html", "تسجيل الدخول", '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>');
      html += row("register.html", "إنشاء حساب", '<path d="M12 5v14M5 12h14"/>');
    }
    html += row("about.html", "عن النادي", '<path d="M3 10.5L12 3l9 7.5V21h-6v-6h-6v6H3z"/>');
    html += row("contact.html", "تواصل معنا", '<path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/>');
    html += '<button class="quick-row quick-themes" type="button"><span class="quick-ico">' + icon('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor"/>') + '</span><span>سمات الألوان</span><span class="quick-chevron">‹</span></button>';
    if (card) html += '<button class="quick-logout" type="button">تسجيل الخروج</button>';
    sheet.innerHTML = html;
    sheet.querySelector(".quick-close").addEventListener("click", closeSheet);
    var logout = sheet.querySelector(".quick-logout");
    if (logout) logout.addEventListener("click", function () { document.dispatchEvent(new CustomEvent("thc:logout")); });
    var themes = sheet.querySelector(".quick-themes");
    if (themes) themes.addEventListener("click", function () { closeSheet(); var b = document.querySelector(".accent-btn"); if (b) setTimeout(function () { b.click(); }, 80); });
  }
  function openSheet() { render(); backdrop.hidden = false; sheet.hidden = false; requestAnimationFrame(function () { backdrop.classList.add("open"); sheet.classList.add("open"); }); document.body.classList.add("quick-open"); }
  function closeSheet() { backdrop.classList.remove("open"); sheet.classList.remove("open"); document.body.classList.remove("quick-open"); setTimeout(function () { backdrop.hidden = true; sheet.hidden = true; }, 300); }
  backdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) closeSheet(); });
  document.addEventListener("thc:user", function () { if (sheet.classList.contains("open")) render(); });
  var contact = document.querySelector('.bottom-nav a[href="contact.html"]');
  if (contact) {
    var more = document.createElement("button");
    more.type = "button";
    more.className = "bottom-more";
    more.innerHTML = icon('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>') + '<span>المزيد</span>';
    more.addEventListener("click", openSheet);
    contact.replaceWith(more);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".user-btn");
    if (btn && window.innerWidth <= 780) { e.preventDefault(); e.stopPropagation(); openSheet(); }
  }, true);
  window.__thcOpenQuickSheet = openSheet;
})();
