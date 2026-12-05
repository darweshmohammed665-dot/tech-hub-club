// js/dashboard.js — لوحة تحكم الأدمن والمنظم (محمد درويش)
// تبويبات: الفعاليات، الأخبار، التسجيلات، الأعضاء، رسائل التواصل.
import { db, auth, ADMIN_EMAILS } from "./firebase-config.js";
import {
  collection, getDocs, doc, getDoc, deleteDoc, addDoc, updateDoc,
  query, orderBy, Timestamp, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const msg = document.getElementById("dashMsg");
let myUid = "";
let myRole = ""; // "admin" أو "organizer"
const denied = document.getElementById("dashDenied");
const content = document.getElementById("dashContent");

function formatDate(value) {
  if (!value) return "";
  const d = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return d.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

function setCount(id, n) {
  const el = document.getElementById(id);
  if (el) el.textContent = n;
}

function wireDelete(container, collectionName, label) {
  container.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm(`متأكد إنك عايز تحذف ${label} ده؟ الحذف مش هيتلغي.`)) return;
      try {
        await deleteDoc(doc(db, collectionName, btn.dataset.del));
        msg.textContent = "اتحذف بنجاح";
        await loadDashboard();
      } catch (err) {
        console.error(err);
        msg.textContent = "الحذف فشل — اتأكد إنك أدمن وإن قواعد Firestore منشورة";
      }
    });
  });
}

async function loadDashboard() {
  const [eventsSnap, regsSnap, membersSnap, newsSnap, msgsSnap] = await Promise.all([
    getDocs(query(collection(db, "events"), orderBy("date", "asc"))),
    getDocs(query(collection(db, "registrations"), orderBy("createdAt", "desc"))),
    getDocs(collection(db, "members_public")),
    getDocs(query(collection(db, "news"), orderBy("date", "desc"))),
    myRole === "admin"
      ? getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")))
      : Promise.resolve({ size: 0, forEach: () => {} })
  ]);

  const titles = new Map();
  const myEventIds = new Set();
  const eventsBody = document.getElementById("eventsTableBody");
  eventsBody.innerHTML = "";
  let visibleEventsCount = 0;

  eventsSnap.forEach(docSnap => {
    const ev = docSnap.data();
    titles.set(docSnap.id, ev.title || "");
    if (ev.createdBy === myUid) myEventIds.add(docSnap.id);
    if (myRole === "organizer" && ev.createdBy !== myUid) return;
    visibleEventsCount++;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(ev.title)}${ev.featured ? ' <span class="chip badge-yellow">رئيسية</span>' : ""}</td>
      <td><span class="chip">${escapeHtml(ev.category)}</span></td>
      <td>${escapeHtml(formatDate(ev.date))}${ev.timeLabel ? " — " + escapeHtml(ev.timeLabel) : ""}</td>
      <td>${Number(ev.seatsTaken || 0)} / ${Number(ev.seats || 0)}</td>
      <td><button class="btn btn-danger" type="button" data-del="${docSnap.id}">حذف</button></td>`;
    eventsBody.appendChild(tr);
  });
  document.getElementById("eventsEmpty").hidden = visibleEventsCount > 0;
  wireDelete(eventsBody, "events", "الفعالية");

  const newsList = document.getElementById("newsList");
  newsList.innerHTML = "";
  newsSnap.forEach(docSnap => {
    const n = docSnap.data();
    const item = document.createElement("div");
    item.className = "reg-item";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(n.title)}</strong>
        <div class="muted">${escapeHtml(n.summary || "")}</div>
        <small class="muted">${escapeHtml(formatDate(n.date))}</small>
      </div>
      <button class="btn btn-danger" type="button" data-del="${docSnap.id}">حذف</button>`;
    newsList.appendChild(item);
  });
  document.getElementById("newsEmpty").hidden = newsSnap.size > 0;
  wireDelete(newsList, "news", "الخبر");

  const regsList = document.getElementById("regsList");
  regsList.innerHTML = "";
  let visibleRegsCount = 0;
  regsSnap.forEach(docSnap => {
    const r = docSnap.data();
    if (myRole === "organizer" && !myEventIds.has(r.eventId)) return;
    visibleRegsCount++;
    const item = document.createElement("div");
    item.className = "reg-item";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(r.name || "طالب")}</strong>
        <div>سجّل في: ${escapeHtml(titles.get(r.eventId) || r.eventTitle || "فعالية محذوفة")}</div>
        <small class="muted">${escapeHtml(r.phone || "")} — ${escapeHtml(formatDate(r.createdAt))}</small>
      </div>
      <button class="btn btn-danger" type="button" data-del="${docSnap.id}">حذف</button>`;
    regsList.appendChild(item);
  });
  document.getElementById("regsEmpty").hidden = visibleRegsCount > 0;
  wireDelete(regsList, "registrations", "التسجيل");

  setCount("statEvents", visibleEventsCount);
  setCount("statRegistrations", visibleRegsCount);
  setCount("statMembers", membersSnap.size);
  setCount("statMessages", msgsSnap.size);

  const membersList = document.getElementById("membersList");
  membersList.innerHTML = "";
  const requests = new Map();
  if (myRole === "admin") {
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      usersSnap.forEach(u => { if (u.data().requestedRole === "منظم") requests.set(u.id, true); });
    } catch (err) { console.error(err); }
  }
  membersSnap.forEach(docSnap => {
    const m = docSnap.data();
    const item = document.createElement("div");
    item.className = "reg-item";
    const pending = requests.has(docSnap.id) && m.role !== "منظم";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(m.name || "عضو")}</strong>
        <span class="chip">${escapeHtml(m.role || "عضو")}</span>
        ${pending ? '<span class="chip chip-warn">طلب منظم</span>' : ""}
        <div class="muted">${escapeHtml(m.track || "")}</div>
      </div>
      <span class="role-controls">
        <select data-role-sel="${docSnap.id}">
          <option value="عضو" ${m.role !== "منظم" ? "selected" : ""}>عضو</option>
          <option value="منظم" ${m.role === "منظم" ? "selected" : ""}>منظم</option>
        </select>
        <button class="btn btn-outline btn-small" type="button" data-role-save="${docSnap.id}">حفظ الدور</button>
        <button class="btn btn-danger" type="button" data-del="${docSnap.id}">حذف البطاقة</button>
      </span>`;
    membersList.appendChild(item);
  });
  membersList.querySelectorAll("[data-role-save]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const uid = btn.dataset.roleSave;
      const role = membersList.querySelector(`[data-role-sel="${uid}"]`).value;
      try {
        await updateDoc(doc(db, "members_public", uid), { role });
        await updateDoc(doc(db, "users", uid), { role, requestedRole: role });
        msg.textContent = "اتحفظ الدور بنجاح";
        await loadDashboard();
      } catch (err) {
        console.error(err);
        msg.textContent = "حفظ الدور فشل — اتأكد إن قواعد Firestore منشورة";
      }
    });
  });
  document.getElementById("membersEmpty").hidden = membersSnap.size > 0;
  wireDelete(membersList, "members_public", "بطاقة العضو");

  const messagesList = document.getElementById("messagesList");
  messagesList.innerHTML = "";
  msgsSnap.forEach(docSnap => {
    const m = docSnap.data();
    const item = document.createElement("div");
    item.className = "reg-item msg-item";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(m.name || "زائر")}</strong>
        ${m.subject ? `<span class="chip">${escapeHtml(m.subject)}</span>` : ""}
        <div class="muted">${escapeHtml(m.email || "")} — ${escapeHtml(formatDate(m.createdAt))}</div>
        <p>${escapeHtml(m.message || "")}</p>
      </div>
      <button class="btn btn-danger" type="button" data-del="${docSnap.id}">حذف</button>`;
    messagesList.appendChild(item);
  });
  document.getElementById("messagesEmpty").hidden = msgsSnap.size > 0;
  wireDelete(messagesList, "messages", "الرسالة");
}

document.querySelectorAll(".dash-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".dash-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".tab-panel").forEach(p => { p.hidden = true; });
    document.getElementById("tab-" + tab.dataset.tab).hidden = false;
  });
});

function toggleWrap(id, show) {
  document.getElementById(id).hidden = !show;
}

document.getElementById("showEventForm").addEventListener("click", () => {
  if (!myRole) {
    msg.textContent = "لازم حسابك يبقى أدمن أو منظم عشان تضيف فعالية";
    denied.hidden = false;
    denied.scrollIntoView({ behavior: "smooth" });
    return;
  }
  toggleWrap("newsFormWrap", false);
  toggleWrap("eventFormWrap", true);
  document.getElementById("eventFormWrap").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("showNewsForm").addEventListener("click", () => {
  if (myRole !== "admin") {
    msg.textContent = "إضافة الأخبار للأدمن بس";
    denied.hidden = false;
    denied.scrollIntoView({ behavior: "smooth" });
    return;
  }
  toggleWrap("eventFormWrap", false);
  toggleWrap("newsFormWrap", true);
  document.getElementById("newsFormWrap").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll("[data-close]").forEach(btn => {
  btn.addEventListener("click", () => toggleWrap(btn.dataset.close, false));
});

document.getElementById("dash-event-form").addEventListener("submit", async e => {
  e.preventDefault();
  const evMsg = document.getElementById("evMsg");
  const title = document.getElementById("ev-title").value.trim();
  const category = document.getElementById("ev-category").value;
  const dateValue = document.getElementById("ev-date").value;
  const seats = Number(document.getElementById("ev-seats").value) || 0;
  if (title.length < 3) { evMsg.textContent = "اكتب اسم فعالية واضح"; return; }
  if (!dateValue) { evMsg.textContent = "اختر تاريخ الفعالية"; return; }
  if (seats < 1) { evMsg.textContent = "السعة لازم تبقى 1 على الأقل"; return; }
  try {
    evMsg.textContent = "بننشر الفعالية...";
    await addDoc(collection(db, "events"), {
      title,
      category,
      date: Timestamp.fromDate(new Date(dateValue)),
      timeLabel: document.getElementById("ev-time").value.trim(),
      location: document.getElementById("ev-location").value.trim(),
      seats,
      seatsTaken: 0,
      color: document.getElementById("ev-color").value,
      imageUrl: document.getElementById("ev-image").value.trim(),
      description: document.getElementById("ev-desc").value.trim(),
      featured: document.getElementById("ev-featured").checked,
      createdBy: myUid,
      createdAt: serverTimestamp()
    });
    evMsg.textContent = "اتنشرت الفعالية — هتظهر في صفحة الفعاليات فورًا";
    e.target.reset();
    document.getElementById("ev-seats").value = 50;
    await loadDashboard();
  } catch (err) {
    console.error(err);
    evMsg.textContent = "النشر فشل — اتأكد إنك أدمن أو منظم وإن القواعد منشورة";
  }
});

document.getElementById("dash-news-form").addEventListener("submit", async e => {
  e.preventDefault();
  const nwMsg = document.getElementById("nwMsg");
  const title = document.getElementById("nw-title").value.trim();
  const dateValue = document.getElementById("nw-date").value;
  if (title.length < 3) { nwMsg.textContent = "اكتب عنوان الخبر"; return; }
  if (!dateValue) { nwMsg.textContent = "اختر تاريخ النشر"; return; }
  try {
    nwMsg.textContent = "بننشر الخبر...";
    await addDoc(collection(db, "news"), {
      title,
      date: Timestamp.fromDate(new Date(dateValue)),
      summary: document.getElementById("nw-summary").value.trim(),
      body: document.getElementById("nw-body").value.trim(),
      createdAt: serverTimestamp()
    });
    nwMsg.textContent = "اتنشر الخبر";
    e.target.reset();
    await loadDashboard();
  } catch (err) {
    console.error(err);
    nwMsg.textContent = "النشر فشل — اتأكد إنك أدمن وإن القواعد منشورة";
  }
});

onAuthStateChanged(auth, async user => {
  if (!user) { location.href = "login.html"; return; }
  myUid = user.uid;
  try {
    let isAdmin = Array.isArray(ADMIN_EMAILS) && ADMIN_EMAILS.includes(user.email);
    if (!isAdmin) {
      const adminSnap = await getDoc(doc(db, "admins", user.uid));
      isAdmin = adminSnap.exists();
    }
    if (isAdmin) {
      myRole = "admin";
    } else {
      const cardSnap = await getDoc(doc(db, "members_public", user.uid));
      if (cardSnap.exists() && cardSnap.data().role === "منظم") myRole = "organizer";
    }
    if (!myRole) { denied.hidden = false; return; }
    if (myRole === "organizer") {
      document.getElementById("dashTitle").textContent = "لوحة المنظم";
      document.getElementById("showNewsForm").hidden = true;
      document.querySelectorAll('[data-tab="news"], [data-tab="members"], [data-tab="messages"]')
        .forEach(t => { t.hidden = true; });
    }
    content.hidden = false;
    await loadDashboard();
  } catch (err) {
    console.error(err);
    msg.textContent = "حصل خطأ في تحميل اللوحة — اتأكد إن قواعد Firestore منشورة، وافتح F12 ثم Console لو استمر";
  }
});
