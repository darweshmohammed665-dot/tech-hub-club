// js/register-event.js — تسجيل طالب في فعالية (صفحة مروان + ربط Firebase بتاع درويش)
// بيقرأ رقم الفعالية من الرابط: register-event.html?id=EVENT_ID
// بيملأ اسم الفعالية وتاريخها ومكانها والمقاعد المتبقية، وبيتحقق من الاسم ورقم الموبايل،
// وبيمنع التسجيل مرتين، وبيحجز مقعد واحد بمعاملة (Transaction) على عدّاد seatsTaken
// في مستند الفعالية — عشان طالبين ميسجلوش في آخر مقعد في نفس اللحظة.
// التسجيل بيتحفظ في مجموعة registrations بحقل uid — كل طالب يشوف تسجيلاته هو بس.
// محتاج قواعد Firestore المحدثة (firestore.rules في الحزمة دي) منشورة.
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection, query, where, getDocs, doc, getDoc, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("register-form");
const message = document.getElementById("message");
const titleEl = document.getElementById("event-title");
const metaEl = document.getElementById("event-meta");
const seatsEl = document.getElementById("event-seats");
const theaterSection = document.getElementById("theater-section");
const theaterGrid = document.getElementById("theater-seats-grid");
const selectedSeatBadge = document.getElementById("selected-seat-badge");
let selectedSeat = "";
const submitBtn = document.getElementById("submit-btn");
const successBox = document.getElementById("success-box");
const eventId = new URLSearchParams(location.search).get("id");

let currentUser = null;
let eventData = null;

function showMessage(text, type) {
  if (!message) { alert(text); return; }
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
  message.hidden = false;
}

function hideMessage() {
  if (message) message.hidden = true;
}

function fieldError(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text || "";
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

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length === 12) digits = "0" + digits.slice(2);
  return digits;
}

async function loadEvent() {
  if (!eventId) {
    showMessage("رابط الفعالية ناقص رقمها — ارجع لصفحة الفعاليات واختار فعالية", "error");
    if (submitBtn) submitBtn.disabled = true;
    return;
  }
  try {
    const snap = await getDoc(doc(db, "events", eventId));
    if (!snap.exists()) {
      showMessage("الفعالية دي مش موجودة أو اتحذفت", "error");
      if (submitBtn) submitBtn.disabled = true;
      return;
    }
    eventData = snap.data();
    if (titleEl) titleEl.textContent = eventData.title || "";
    if (metaEl) metaEl.textContent = [formatDate(eventData.date), eventData.location].filter(Boolean).join(" - ");
    const seats = Number(eventData.seats) || 0;
    const taken = Number(eventData.seatsTaken) || 0;
    if (seatsEl) {
      seatsEl.textContent = seats > 0
        ? (taken >= seats ? "المقاعد خلصت في الفعالية دي" : "المقاعد المتبقية: " + (seats - taken))
        : "";
    }
    if (seats > 0 && taken >= seats && submitBtn) submitBtn.disabled = true;
    renderTheater(seats, Array.isArray(eventData.takenSeats) ? eventData.takenSeats : [], taken);
  } catch (err) {
    console.error(err);
    showMessage("حصل خطأ وإحنا بنجيب بيانات الفعالية — افتح F12 ثم Console وابعت صورة الخطأ", "error");
  }
}

onAuthStateChanged(auth, user => {
  if (user && !user.emailVerified && user.providerData.some(pr => pr.providerId === "password")) {
    const m = document.getElementById("message");
    if (m) { m.textContent = "لازم تفعّل إيميلك الأول — افتح رسالة التفعيل ودوس الرابط، وبعدين ارجع سجّل."; m.hidden = false; }
    const b = document.getElementById("submit-btn");
    if (b) b.disabled = true;
  }
  currentUser = user;
  if (!user) {
    showMessage("سجّل دخول الأول عشان تسجل في الفعالية", "error");
    if (submitBtn) submitBtn.disabled = true;
    return;
  }
  hideMessage();
  if (submitBtn && eventData) submitBtn.disabled = false;
  // املأ الاسم من الحساب لو موجود، والطالب يقدر يعدله
  const nameInput = document.getElementById("name");
  if (nameInput && !nameInput.value && user.displayName) nameInput.value = user.displayName;
});

if (form) {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    hideMessage();
    fieldError("name-error", "");
    fieldError("phone-error", "");

    if (!eventId) { showMessage("رابط الفعالية ناقص رقمها (id)", "error"); return; }
    if (!currentUser) { location.href = "login.html"; return; }

    const name = document.getElementById("name").value.trim();
    const phone = normalizePhone(document.getElementById("phone").value);
    const notes = document.getElementById("notes").value.trim();

    let valid = true;
    if (name.length < 3) { fieldError("name-error", "اكتب الاسم بالكامل (3 حروف على الأقل)"); valid = false; }
    if (!/^01[0-9]{9}$/.test(phone)) { fieldError("phone-error", "اكتب رقم موبايل مصري صحيح (01xxxxxxxxx)"); valid = false; }
    if (!valid) return;

    try {
      if (submitBtn) submitBtn.disabled = true;
      showMessage("بنحجز مكانك...");

      // منع التسجيل مرتين: الاستعلام مقيد بـ uid بتاعي، فالقواعد بتسمح بيه
      const mine = await getDocs(query(
        collection(db, "registrations"),
        where("uid", "==", currentUser.uid),
        where("eventId", "==", eventId)
      ));
      if (!mine.empty) {
        showMessage("انت مسجل في الفعالية دي أصلًا — هتلاقيها في بروفايلك", "error");
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      const eventRef = doc(db, "events", eventId);
      const regRef = doc(collection(db, "registrations"));
      await runTransaction(db, async tx => {
        const snap = await tx.get(eventRef);
        if (!snap.exists()) throw new Error("not-found");
        const data = snap.data();
        const seats = Number(data.seats) || 0;
        const taken = Number(data.seatsTaken) || 0;
        if (seats > 0 && taken >= seats) throw new Error("full");
        const updatePayload = { seatsTaken: taken + 1 };
        if (selectedSeat) {
          const prevList = Array.isArray(data.takenSeats) ? data.takenSeats : [];
          if (!prevList.includes(selectedSeat)) updatePayload.takenSeats = [...prevList, selectedSeat];
        }
        tx.update(eventRef, updatePayload);
        tx.set(regRef, {
          uid: currentUser.uid,
          eventId,
          eventTitle: data.title || "",
          eventDate: data.date || null,
          eventLocation: data.location || "",
          name,
          phone,
          notes,
          seatNumber: selectedSeat || null,
          email: currentUser.email || "",
          createdAt: serverTimestamp()
        });
      });

      hideMessage();
      form.hidden = true;
      if (successBox) successBox.hidden = false;
      if (window.thcCelebrate) window.thcCelebrate("تم حجز مقعدك!", "سجّلناك في الفعالية بنجاح");
      function renderTheater(totalSeats, takenList, takenCount) {
  if (!theaterSection || !theaterGrid) return;
  const count = totalSeats > 0 ? Math.min(totalSeats, 80) : 30;
  theaterSection.hidden = false;
  theaterGrid.innerHTML = "";
  const cols = 10; // 3 blocks: [3] | aisle | [4] | aisle | [3]
  const rows = Math.ceil(count / cols);
  const rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let seatIndex = 0;

  for (let r = 0; r < rows; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "theater-row";
    const rowLabel = document.createElement("span");
    rowLabel.className = "theater-row-label";
    rowLabel.textContent = rowLetters[r] || String(r + 1);
    rowEl.appendChild(rowLabel);

    for (let c = 1; c <= cols && seatIndex < count; c++) {
      seatIndex++;
      const seatId = (rowLetters[r] || String(r + 1)) + "-" + c;
      // Front row (r === 0) is always reserved in red, plus any booked seats
      const isTaken = r === 0 || takenList.includes(seatId) || (!takenList.length && seatIndex <= takenCount);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theater-seat" + (isTaken ? " is-taken" : "");
      btn.dataset.seat = seatId;
      btn.disabled = isTaken;
      btn.title = isTaken ? `المقعد ${seatId} محجوز` : `اختر المقعد ${seatId}`;
      btn.innerHTML = isTaken ? '<span class="seat-x">✕</span>' : `<span class="seat-num">${c}</span>`;
      btn.addEventListener("click", () => {
        if (isTaken) return;
        theaterGrid.querySelectorAll(".theater-seat.is-selected").forEach((s) => s.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        selectedSeat = seatId;
        if (selectedSeatBadge) {
          selectedSeatBadge.textContent = "المقعد المختار: " + seatId;
          selectedSeatBadge.classList.add("has-seat");
        }
      });
      rowEl.appendChild(btn);

      // Add glowing aisle strip after seat 3 and seat 7 (creating 3 distinct blocks)
      if (c === 3 || c === 7) {
        const aisle = document.createElement("span");
        aisle.className = "theater-aisle-strip";
        aisle.setAttribute("aria-hidden", "true");
        rowEl.appendChild(aisle);
      }
    }
    theaterGrid.appendChild(rowEl);
  }
}

loadEvent();
    } catch (err) {
      if (submitBtn) submitBtn.disabled = false;
      if (err && err.message === "full") { showMessage("المقاعد خلصت في الفعالية دي", "error"); function renderTheater(totalSeats, takenList, takenCount) {
  if (!theaterSection || !theaterGrid) return;
  const count = totalSeats > 0 ? Math.min(totalSeats, 80) : 30;
  theaterSection.hidden = false;
  theaterGrid.innerHTML = "";
  const cols = 10; // 3 blocks: [3] | aisle | [4] | aisle | [3]
  const rows = Math.ceil(count / cols);
  const rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let seatIndex = 0;

  for (let r = 0; r < rows; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "theater-row";
    const rowLabel = document.createElement("span");
    rowLabel.className = "theater-row-label";
    rowLabel.textContent = rowLetters[r] || String(r + 1);
    rowEl.appendChild(rowLabel);

    for (let c = 1; c <= cols && seatIndex < count; c++) {
      seatIndex++;
      const seatId = (rowLetters[r] || String(r + 1)) + "-" + c;
      // Front row (r === 0) is always reserved in red, plus any booked seats
      const isTaken = r === 0 || takenList.includes(seatId) || (!takenList.length && seatIndex <= takenCount);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theater-seat" + (isTaken ? " is-taken" : "");
      btn.dataset.seat = seatId;
      btn.disabled = isTaken;
      btn.title = isTaken ? `المقعد ${seatId} محجوز` : `اختر المقعد ${seatId}`;
      btn.innerHTML = isTaken ? '<span class="seat-x">✕</span>' : `<span class="seat-num">${c}</span>`;
      btn.addEventListener("click", () => {
        if (isTaken) return;
        theaterGrid.querySelectorAll(".theater-seat.is-selected").forEach((s) => s.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        selectedSeat = seatId;
        if (selectedSeatBadge) {
          selectedSeatBadge.textContent = "المقعد المختار: " + seatId;
          selectedSeatBadge.classList.add("has-seat");
        }
      });
      rowEl.appendChild(btn);

      // Add glowing aisle strip after seat 3 and seat 7 (creating 3 distinct blocks)
      if (c === 3 || c === 7) {
        const aisle = document.createElement("span");
        aisle.className = "theater-aisle-strip";
        aisle.setAttribute("aria-hidden", "true");
        rowEl.appendChild(aisle);
      }
    }
    theaterGrid.appendChild(rowEl);
  }
}

loadEvent(); return; }
      if (err && err.message === "not-found") { showMessage("الفعالية دي مش موجودة", "error"); return; }
      console.error(err);
      showMessage("حصل خطأ — اتأكد إنك مسجل دخول وإن قواعد Firestore المحدثة منشورة", "error");
    }
  });
}

function renderTheater(totalSeats, takenList, takenCount) {
  if (!theaterSection || !theaterGrid) return;
  const count = totalSeats > 0 ? Math.min(totalSeats, 80) : 30;
  theaterSection.hidden = false;
  theaterGrid.innerHTML = "";
  const cols = 10; // 3 blocks: [3] | aisle | [4] | aisle | [3]
  const rows = Math.ceil(count / cols);
  const rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let seatIndex = 0;

  for (let r = 0; r < rows; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "theater-row";
    const rowLabel = document.createElement("span");
    rowLabel.className = "theater-row-label";
    rowLabel.textContent = rowLetters[r] || String(r + 1);
    rowEl.appendChild(rowLabel);

    for (let c = 1; c <= cols && seatIndex < count; c++) {
      seatIndex++;
      const seatId = (rowLetters[r] || String(r + 1)) + "-" + c;
      // Front row (r === 0) is always reserved in red, plus any booked seats
      const isTaken = r === 0 || takenList.includes(seatId) || (!takenList.length && seatIndex <= takenCount);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theater-seat" + (isTaken ? " is-taken" : "");
      btn.dataset.seat = seatId;
      btn.disabled = isTaken;
      btn.title = isTaken ? `المقعد ${seatId} محجوز` : `اختر المقعد ${seatId}`;
      btn.innerHTML = isTaken ? '<span class="seat-x">✕</span>' : `<span class="seat-num">${c}</span>`;
      btn.addEventListener("click", () => {
        if (isTaken) return;
        theaterGrid.querySelectorAll(".theater-seat.is-selected").forEach((s) => s.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        selectedSeat = seatId;
        if (selectedSeatBadge) {
          selectedSeatBadge.textContent = "المقعد المختار: " + seatId;
          selectedSeatBadge.classList.add("has-seat");
        }
      });
      rowEl.appendChild(btn);

      // Add glowing aisle strip after seat 3 and seat 7 (creating 3 distinct blocks)
      if (c === 3 || c === 7) {
        const aisle = document.createElement("span");
        aisle.className = "theater-aisle-strip";
        aisle.setAttribute("aria-hidden", "true");
        rowEl.appendChild(aisle);
      }
    }
    theaterGrid.appendChild(rowEl);
  }
}

loadEvent();
