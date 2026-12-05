// js/profile.js — بروفايل الطالب (صفحة مروان + ربط Firebase بتاع درويش)
import { auth, db, ADMIN_EMAILS } from "./firebase-config.js";
import {
  onAuthStateChanged, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const nameEl = document.getElementById("profile-name");
const emailEl = document.getElementById("profile-email");
const emailLine = document.getElementById("profile-email-line");
const roleEl = document.getElementById("profile-role");
const trackEl = document.getElementById("profile-track");
const avatarEl = document.getElementById("avatar");
const listEl = document.getElementById("registrations-list");
const emptyEl = document.getElementById("empty-state");
const message = document.getElementById("message");
const template = document.getElementById("registration-card-template");
const logoutBtn = document.getElementById("logout-btn");
const statMyRegs = document.getElementById("statMyRegs");
const statRole = document.getElementById("statRole");
const adminLink = document.getElementById("adminLink");
const navAdmin = document.getElementById("navAdmin");
const editForm = document.getElementById("editForm");
const editName = document.getElementById("edit-name");
const editTrack = document.getElementById("edit-track");
const editPhone = document.getElementById("edit-phone");
const editMsg = document.getElementById("editMsg");
const bioState = document.getElementById("bioState");
const enableBioBtn = document.getElementById("enableBioBtn");

let currentUser = null;

function showMessage(text, type) {
  if (!message) return;
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
  message.hidden = false;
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

function initials(name) {
  const t = String(name || "").trim();
  return t ? t[0] : "؟";
}

function paintBioState() {
  if (!bioState) return;
  if (!window.PublicKeyCredential) {
    bioState.textContent = "جهازك مش بيدعم البصمة/الوجه — الدخول بالإيميل أو Google متاح دايمًا.";
    if (enableBioBtn) enableBioBtn.hidden = true;
    return;
  }
  bioState.textContent = localStorage.getItem("thc_passkey_id")
    ? "البصمة مفعّلة على الجهاز ده — تقدر تدخل بيها من صفحة تسجيل الدخول."
    : "فعّل البصمة على جهازك عشان تدخل بسرعة من غير كلمة سر.";
}

async function ensurePublicCard(uid, name, track) {
  try {
    const ref = doc(db, "members_public", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await setDoc(ref, { name: name || "", track: track || "" }, { merge: true });
    } else {
      await setDoc(ref, { name: name || "", role: "عضو", track: track || "", createdAt: serverTimestamp() });
    }
  } catch (err) {
    console.error(err);
  }
}

async function loadRegistrations(uid) {
  const snap = await getDocs(query(collection(db, "registrations"), where("uid", "==", uid)));
  const regs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  regs.sort((a, b) => {
    const da = toDate(a.createdAt), dbb = toDate(b.createdAt);
    return (dbb ? dbb.getTime() : 0) - (da ? da.getTime() : 0);
  });

  if (statMyRegs) statMyRegs.textContent = regs.length;
  if (listEl) listEl.replaceChildren();
  if (emptyEl) emptyEl.hidden = regs.length > 0;
  if (!listEl || !template) return;

  for (const reg of regs) {
    let title = reg.eventTitle || "";
    let meta = [formatDate(reg.eventDate), reg.eventLocation].filter(Boolean).join(" • ");
    let exists = true;
    try {
      const evSnap = await getDoc(doc(db, "events", reg.eventId));
      if (evSnap.exists()) {
        const ev = evSnap.data();
        title = ev.title || title;
        meta = [formatDate(ev.date), ev.location].filter(Boolean).join(" • ");
      } else {
        exists = false;
        if (!meta) meta = "الفعالية اتحذفت";
      }
    } catch (err) {
      console.error(err);
    }
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector(".event-card-title").textContent = title || "فعالية";
    card.querySelector(".event-card-meta").textContent = meta;
    const link = card.querySelector(".event-card-link");
    if (link) {
      if (exists && reg.eventId) {
        link.href = "event-details.html?id=" + encodeURIComponent(reg.eventId);
      } else {
        link.hidden = true;
      }
    }
    listEl.appendChild(card);
  }
}

onAuthStateChanged(auth, async user => {
  if (!user) return;
  currentUser = user;
  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    const data = userSnap.exists() ? userSnap.data() : {};
    const name = data.name || user.displayName || (user.email ? user.email.split("@")[0] : "عضو النادي");
    const realEmail = data.email || (user.email && !user.email.endsWith("@phone.techhubclub.local") ? user.email : "");

    if (nameEl) nameEl.textContent = name;
    if (emailEl) emailEl.textContent = realEmail || "—";
    if (emailLine) emailLine.textContent = realEmail;
    if (trackEl) trackEl.textContent = data.track || "";
    if (avatarEl) avatarEl.textContent = initials(name);
    if (editName) editName.value = name;
    if (editTrack) editTrack.value = data.track || "";
    if (editPhone) editPhone.value = data.phone || "";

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
    const roleLabel = isAdmin ? "أدمن" : isOrganizer ? "منظم" : "عضو";
    if (roleEl) {
      roleEl.textContent = roleLabel;
      roleEl.hidden = false;
    }
    if (statRole) statRole.textContent = roleLabel;
    if (adminLink) { adminLink.hidden = !(isAdmin || isOrganizer); adminLink.textContent = isAdmin ? "لوحة تحكم الأدمن" : "لوحة المنظم"; }
    if (navAdmin) { navAdmin.hidden = !(isAdmin || isOrganizer); navAdmin.textContent = isAdmin ? "لوحة الأدمن" : "لوحة المنظم"; }

    paintBioState();
    await ensurePublicCard(user.uid, name, data.track || "");
    await loadRegistrations(user.uid);
  } catch (err) {
    console.error(err);
    showMessage("حصل خطأ وإحنا بنجيب بياناتك — افتح F12 ثم Console وابعت صورة الخطأ", "error");
  }
});

if (editForm) {
  editForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!currentUser) return;
    const name = editName.value.trim();
    const track = editTrack.value;
    const phone = editPhone.value.trim();
    if (name.length < 3) { editMsg.textContent = "اكتب اسمك الكامل"; return; }
    if (phone && !/^01[0-9]{9}$/.test(phone.replace(/\D/g, "").replace(/^20/, "0"))) {
      editMsg.textContent = "رقم التليفون لازم يبقى مصري: 01 وبعده 9 أرقام";
      return;
    }
    try {
      editMsg.textContent = "بنحفظ...";
      await updateDoc(doc(db, "users", currentUser.uid), { name, track, phone });
      await updateProfile(currentUser, { displayName: name });
      await ensurePublicCard(currentUser.uid, name, track);
      if (nameEl) nameEl.textContent = name;
      if (trackEl) trackEl.textContent = track;
      if (avatarEl) avatarEl.textContent = initials(name);
      editMsg.textContent = "اتحفظت التعديلات";
    } catch (err) {
      console.error(err);
      editMsg.textContent = "الحفظ فشل — افتح F12 ثم Console وابعت صورة الخطأ";
    }
  });
}

if (enableBioBtn) {
  enableBioBtn.addEventListener("click", async () => {
    if (!currentUser || !window.PublicKeyCredential) return;
    try {
      bioState.textContent = "حط صباعك على مستشعر البصمة...";
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Tech Hub Club", id: location.hostname },
          user: {
            id: new TextEncoder().encode(currentUser.uid),
            name: currentUser.email || currentUser.uid,
            displayName: currentUser.displayName || "Tech Hub Club"
          },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
          timeout: 60000,
          authenticatorSelection: { userVerification: "required" }
        }
      });
      if (cred) {
        const id = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)))
          .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        localStorage.setItem("thc_passkey_id", id);
      }
      paintBioState();
    } catch (err) {
      console.error(err);
      bioState.textContent = "اتلغى أو فشل تفعيل البصمة — جرب تاني";
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
  });
}
