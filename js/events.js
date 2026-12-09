// js/events.js — عرض الفعاليات + البحث + الفلاتر + التفاصيل (قراءة فقط)
// بيشتغل في صفحتين: events.html و event-details.html
import { db } from "./firebase-config.js";
import {
  collection, getDocs, doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const EVENTS = "events";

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
  return d ? d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
}

function imageBlock(ev, cls) {
  if (ev.imageUrl) {
    const img = el("img", cls);
    img.src = ev.imageUrl;
    img.alt = ev.title || "";
    img.loading = "lazy";
    return img;
  }
  return el("div", cls + " img-placeholder", ev.category || "فعالية");
}

function metaLine(ev) {
  return [formatDate(ev.date), ev.timeLabel, ev.location].filter(Boolean).join(" • ");
}

function remainingSeats(ev) {
  if (ev.seats == null) return null;
  const total = Number(ev.seats) || 0;
  const taken = Number(ev.seatsTaken) || 0;
  return { total, left: Math.max(0, total - taken) };
}

/* ---------- صفحة الفعاليات ---------- */
let allEvents = [];
let activeCat = "all";

async function loadEvents() {
  const snap = await getDocs(collection(db, EVENTS));
  allEvents = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  allEvents.sort((a, b) => (toDate(a.date) || 0) - (toDate(b.date) || 0));
}

function featuredCard(ev) {
  const card = el("article", "card featured-card");
  card.appendChild(imageBlock(ev, "featured-img"));
  const body = el("div", "featured-body");
  const badges = el("div", "");
  badges.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
  badges.appendChild(el("span", "badge badge-yellow", ev.featured ? "فعالية مميزة" : "الفعالية القادمة"));
  if (ev.category) badges.appendChild(el("span", "badge", ev.category));
  body.appendChild(badges);

  body.appendChild(el("h2", "", ev.title || ""));
  if (ev.description) body.appendChild(el("p", "desc", ev.description));
  body.appendChild(el("p", "meta", metaLine(ev)));

  const seatsInfo = remainingSeats(ev);
  if (seatsInfo) {
    body.appendChild(el("p", "meta", seatsInfo.left > 0
      ? `الأماكن المتبقية: ${seatsInfo.left} من ${seatsInfo.total}`
      : "مكتمل العدد"));
  }

  const a = el("a", "btn btn-yellow", "التفاصيل والتسجيل");
  a.href = "event-details.html?id=" + encodeURIComponent(ev.id);
  body.appendChild(a);
  card.appendChild(body);
  return card;
}

function eventCard(ev) {
  const card = el("article", "card event-card");
  card.appendChild(imageBlock(ev, "card-img"));
  const body = el("div", "card-body");
  if (ev.category) {
    const cat = el("span", "badge", ev.category);
    cat.style.marginBottom = "10px";
    body.appendChild(cat);
  }
  body.appendChild(el("h3", "", ev.title || ""));
  body.appendChild(el("p", "meta", metaLine(ev)));

  const seatsInfo = remainingSeats(ev);
  if (seatsInfo) {
    body.appendChild(el("p", "meta", seatsInfo.left > 0
      ? `متاح ${seatsInfo.left} مقعد`
      : "مكتمل العدد"));
  }

  const a = el("a", "btn btn-teal btn-small", "التفاصيل");
  a.href = "event-details.html?id=" + encodeURIComponent(ev.id);
  body.appendChild(a);
  card.appendChild(body);
  return card;
}

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();
  const list = allEvents.filter(ev =>
    (activeCat === "all" || ev.category === activeCat) &&
    (!q ||
      (ev.title || "").toLowerCase().includes(q) ||
      (ev.location || "").toLowerCase().includes(q) ||
      (ev.category || "").toLowerCase().includes(q))
  );

  const featured = document.getElementById("featured");
  const grid = document.getElementById("events-grid");
  featured.replaceChildren();
  grid.replaceChildren();
  document.getElementById("empty-state").hidden = list.length > 0;

  if (!list.length) return;
  const featuredIndex = list.findIndex(ev => ev.featured);
  const topIndex = featuredIndex >= 0 ? featuredIndex : 0;
  featured.appendChild(featuredCard(list[topIndex]));
  list.forEach((ev, idx) => {
    if (idx !== topIndex) grid.appendChild(eventCard(ev));
  });
}

async function initList() {
  const search = document.getElementById("search");
  const filters = document.getElementById("filters");
  const params = new URLSearchParams(location.search);
  const initialQ = params.get("q");
  const initialCat = params.get("cat");

  if (initialQ && search) search.value = initialQ;
  if (initialCat && filters) {
    const match = Array.from(filters.querySelectorAll("button[data-cat]"))
      .find(b => b.dataset.cat === initialCat);
    if (match) {
      activeCat = initialCat;
      filters.querySelectorAll(".pill").forEach(p => p.classList.toggle("pill-active", p === match));
    }
  }

  search.addEventListener("input", render);
  filters.addEventListener("click", e => {
    const btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    filters.querySelectorAll(".pill").forEach(p => p.classList.toggle("pill-active", p === btn));
    render();
  });

  try {
    await loadEvents();
  } catch (err) {
    console.error(err);
    allEvents = [];
  }
  render();
}

/* ---------- صفحة التفاصيل ---------- */
async function initDetails() {
  const box = document.getElementById("event-details");
  const empty = document.getElementById("empty-state");
  const id = new URLSearchParams(location.search).get("id");
  if (!id) { empty.hidden = false; return; }

  let ev = null;
  try {
    const snap = await getDoc(doc(db, EVENTS, id));
    if (snap.exists()) ev = { id: snap.id, ...snap.data() };
  } catch (err) { console.error(err); }

  if (!ev) { empty.hidden = false; return; }
  document.title = (ev.title || "تفاصيل الفعالية") + " | Tech Hub Club";

  box.appendChild(imageBlock(ev, "details-img"));
  const body = el("div", "details-body");
  if (ev.category) body.appendChild(el("span", "badge", ev.category));
  body.appendChild(el("h1", "", ev.title || ""));

  const facts = el("ul", "facts");
  if (ev.date) facts.appendChild(el("li", "", "التاريخ: " + formatDate(ev.date)));
  if (ev.timeLabel) facts.appendChild(el("li", "", "الموعد: " + ev.timeLabel));
  if (ev.location) facts.appendChild(el("li", "", "المكان: " + ev.location));
  const seatsInfo = remainingSeats(ev);
  if (seatsInfo) {
    facts.appendChild(el("li", "", seatsInfo.left > 0
      ? `الأماكن المتبقية: ${seatsInfo.left} من ${seatsInfo.total}`
      : "مكتمل العدد"));
  }
  body.appendChild(facts);

  if (ev.description) body.appendChild(el("p", "desc", ev.description));

  const seatHost = el("section", "seat-map-box"); seatHost.id = "seat-map-host"; body.appendChild(seatHost); if (window.THCSeatMap) window.THCSeatMap.render(ev); const reg = el("a", "btn btn-yellow", "سجل في الفعالية واختار مقعدك");
  reg.href = "register-event.html?id=" + encodeURIComponent(ev.id);
  reg.addEventListener("click", () => { if (window.THCSelectedSeat) reg.href += "&seat=" + encodeURIComponent(window.THCSelectedSeat); }); body.appendChild(reg);

  box.appendChild(body);
}

if (document.getElementById("events-grid")) initList();
else if (document.getElementById("event-details")) initDetails();

