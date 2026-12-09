// js/add-event.js — إضافة فعالية (شغل الأدمن والمنظم)
import { db, auth, ADMIN_EMAILS } from "./firebase-config.js";
import {
  collection, addDoc, doc, getDoc, Timestamp, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("add-event-form");
const msg = document.getElementById("add-event-msg");
const btn = document.getElementById("addEventBtn");
let canPublish = false;
let myUid = "";

onAuthStateChanged(auth, async user => {
  if (!user) { location.href = "login.html"; return; }
  myUid = user.uid;
  try {
    let isAdmin = Array.isArray(ADMIN_EMAILS) && ADMIN_EMAILS.includes(user.email);
    if (!isAdmin) {
      const adminSnap = await getDoc(doc(db, "admins", user.uid));
      isAdmin = adminSnap.exists();
    }
    let isOrganizer = false;
    if (!isAdmin) {
      const cardSnap = await getDoc(doc(db, "members_public", user.uid));
      isOrganizer = cardSnap.exists() && cardSnap.data().role === "منظم";
    }
    canPublish = isAdmin || isOrganizer;
    if (!canPublish) msg.textContent = "حسابك مش أدمن أو منظم — إضافة الفعاليات للإدارة والمنظمين بس";
  } catch (err) {
    console.error(err);
    msg.textContent = "مش قادر أتحقق من صلاحيتك — اتأكد إن قواعد Firestore منشورة";
  }
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!canPublish) { msg.textContent = "حسابك مش أدمن أو منظم — إضافة الفعاليات للإدارة والمنظمين بس"; return; }
  const data = new FormData(form);
  const dateValue = data.get("date");
  const event = {
    title: String(data.get("title") || "").trim(),
    description: String(data.get("description") || "").trim(),
    category: String(data.get("category") || "").trim(),
    location: String(data.get("location") || "").trim(),
    seats: 40, seatRows: 6, seatPerRow: 10, vipRows: 2, takenSeats: [],
    seatsTaken: 0,
    imageUrl: String(data.get("imageUrl") || "").trim(),
    featured: Boolean(form.elements.featured && form.elements.featured.checked),
    date: dateValue ? Timestamp.fromDate(new Date(dateValue)) : null,
    createdBy: myUid,
    createdAt: serverTimestamp()
  };
  if (event.title.length < 3) { msg.textContent = "اكتب عنوان فعالية واضح (3 حروف على الأقل)"; return; }
  if (!event.category) { msg.textContent = "اختر تصنيف الفعالية"; return; }
  if (!event.date) { msg.textContent = "اختر تاريخ الفعالية"; return; }
  if (event.seats < 1) { msg.textContent = "عدد المقاعد لازم يبقى 1 على الأقل"; return; }
  try {
    btn.disabled = true;
    msg.textContent = "بنضيف الفعالية...";
    await addDoc(collection(db, "events"), event);
    msg.textContent = "تمت إضافة الفعالية — هتلاقيها دلوقتي في صفحة الفعاليات";
    form.reset();
  } catch (err) {
    console.error(err);
    msg.textContent = "حصل خطأ — اتأكد إنك أدمن أو منظم وإن قواعد Firestore منشورة";
  } finally {
    btn.disabled = false;
  }
});


