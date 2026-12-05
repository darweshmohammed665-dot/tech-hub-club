// js/home.js — منطق الصفحة الرئيسية: البحث السريع + الفعاليات المميزة + آخر الأخبار من Firestore
import { db } from "./firebase-config.js";
import {
  collection, getDocs, query, orderBy, limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function toDate(v) {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

function formatDate(v) {
  const d = toDate(v);
  return d ? d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "";
}

// ربط شريط البحث في الهيرو بصفحة الفعاليات
const searchForm = document.getElementById("heroSearchForm");
const searchInput = document.getElementById("heroSearchInput");
if (searchForm && searchInput) {
  searchForm.addEventListener("submit", e => {
    e.preventDefault();
    const q = searchInput.value.trim();
    location.href = q ? "events.html?q=" + encodeURIComponent(q) : "events.html";
  });
}

async function loadHomeEvents() {
  const grid = document.getElementById("home-events-grid");
  const empty = document.getElementById("home-events-empty");
  const countBadge = document.getElementById("heroEventsCount");
  if (!grid || !empty) return;

  try {
    const snap = await getDocs(collection(db, "events"));
    const events = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    events.sort((a, b) => {
      if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
      return (toDate(a.date) || 0) - (toDate(b.date) || 0);
    });

    grid.replaceChildren();
    empty.hidden = events.length > 0;
    if (!events.length) return;

    if (countBadge) {
      countBadge.textContent = events.length === 1
        ? "فعالية واحدة متاحة الآن"
        : `${events.length} فعاليات متاحة الآن`;
    }

    events.slice(0, 3).forEach(ev => {
      const card = el("article", "card");
      if (ev.imageUrl) {
        const img = el("img", "card-img");
        img.src = ev.imageUrl;
        img.alt = ev.title || "";
        img.loading = "lazy";
        card.appendChild(img);
      } else {
        card.appendChild(el("div", "img-placeholder", ev.category || "فعالية"));
      }

      const body = el("div", "card-body");
      const badgeWrap = el("div", "");
      badgeWrap.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;";
      if (ev.featured) badgeWrap.appendChild(el("span", "badge badge-yellow", "فعالية مميزة"));
      if (ev.category) badgeWrap.appendChild(el("span", "badge", ev.category));
      body.appendChild(badgeWrap);

      body.appendChild(el("h3", "", ev.title || ""));
      const meta = [formatDate(ev.date), ev.location].filter(Boolean).join(" • ");
      if (meta) body.appendChild(el("p", "meta", meta));

      if (ev.seats != null) {
        const left = Math.max(0, Number(ev.seats) - Number(ev.seatsTaken || 0));
        body.appendChild(el("p", "meta", left > 0 ? `متاح ${left} مقعد` : "مكتمل العدد"));
      }

      const btn = el("a", ev.featured ? "btn btn-yellow btn-small" : "btn btn-teal btn-small", ev.featured ? "سجل دلوقتي" : "التفاصيل");
      btn.href = "event-details.html?id=" + encodeURIComponent(ev.id);
      body.appendChild(btn);

      card.appendChild(body);
      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    grid.replaceChildren();
    empty.hidden = false;
  }
}

async function loadHomeNews() {
  const grid = document.getElementById("home-news-grid");
  const empty = document.getElementById("home-news-empty");
  if (!grid || !empty) return;

  try {
    const snap = await getDocs(query(collection(db, "news"), orderBy("date", "desc"), limit(3)));
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    grid.replaceChildren();
    empty.hidden = items.length > 0;
    if (!items.length) return;

    items.forEach(item => {
      const card = el("article", "card card-body");
      if (item.date) card.appendChild(el("span", "badge", formatDate(item.date)));
      const h3 = el("h3", "", item.title || "");
      h3.style.marginTop = "10px";
      card.appendChild(h3);
      const text = item.summary || item.body || "";
      if (text) card.appendChild(el("p", "", text));
      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    grid.replaceChildren();
    empty.hidden = false;
  }
}

loadHomeEvents();
loadHomeNews();
