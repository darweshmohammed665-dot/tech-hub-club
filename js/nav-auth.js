// js/nav-auth.js — حالة تسجيل الدخول في الهيدر (كل الصفحات)
// اللي مش مسجل: زرار «تسجيل الدخول». اللي مسجل: أفاتار + الاسم + قائمة منسدلة.
// أيقونة الوضع الليلي بتقعد جنب الحساب على طول في نفس الطرف.
import { auth, db, ADMIN_EMAILS } from "./firebase-config.js";
import {
  onAuthStateChanged, signOut, sendEmailVerification
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const protectedPages = ["profile.html", "register-event.html", "dashboard.html", "add-event.html"];
const page = location.pathname.split("/").pop() || "index.html";

// بيحط أيقونة الليل والنهار جنب عنصر الحساب في طرف الهيدر
function wrapHeaderEnd(el) {
  const wrap = document.createElement("span");
  wrap.className = "header-end";
  el.replaceWith(wrap);
  const toggle = document.getElementById("themeToggle");
  if (toggle) wrap.appendChild(toggle);
  wrap.appendChild(el);
  return wrap;
}

function buildUserMenu(user, isAdmin, isOrganizer) {
  const name = user.displayName || (user.email ? user.email.split("@")[0] : "حسابي");
  const wrap = document.createElement("div");
  wrap.className = "user-menu";
  wrap.innerHTML = `
    <button class="user-btn" type="button" aria-haspopup="true" aria-expanded="false">
      <span class="user-avatar">${name.trim() ? name.trim()[0] : "؟"}</span>
      <span class="user-name"></span>
      <span class="user-caret">▾</span>
    </button>
    <div class="user-dropdown" hidden>
      <a href="profile.html">لوحتي الخاصة</a>
      ${isAdmin ? '<a href="dashboard.html">لوحة تحكم الأدمن</a>' : isOrganizer ? '<a href="dashboard.html">لوحة المنظم</a>' : ""}
      <a href="events.html">الفعاليات</a>
      <button class="user-logout" type="button">تسجيل الخروج</button>
    </div>`;
  wrap.querySelector(".user-name").textContent = name;
  const btn = wrap.querySelector(".user-btn");
  const drop = wrap.querySelector(".user-dropdown");
  btn.addEventListener("click", e => {
    e.stopPropagation();
    const open = drop.hidden;
    drop.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", () => {
    drop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  });
  wrap.querySelector(".user-logout").addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
  });
  return wrap;
}

function showVerifyBanner(user) {
  if (document.getElementById("verifyBanner")) return;
  const bar = document.createElement("div");
  bar.id = "verifyBanner";
  bar.style.cssText = "background:#f5bc35;color:#083f44;text-align:center;padding:10px 14px;font-weight:700;font-size:14px";
  bar.innerHTML = 'إيميلك لسه مش متفعّل — افتح رسالة التفعيل اللي بعتّناها على إيميلك ودوس الرابط، وبعدين حدّث الصفحة. ';
  const btn = document.createElement("button");
  btn.textContent = "ابعت الرابط تاني";
  btn.style.cssText = "background:#083f44;color:#fff;border:none;border-radius:999px;padding:6px 16px;cursor:pointer;font-weight:700";
  btn.addEventListener("click", async () => {
    try { await sendEmailVerification(user); btn.textContent = "اتبعت ✓ شوف إيميلك"; }
    catch (e) { btn.textContent = "استنى شوية وحاول تاني"; }
  });
  bar.appendChild(btn);
  document.body.prepend(bar);
}

onAuthStateChanged(auth, async user => {
  if (!user && protectedPages.includes(page)) {
    location.href = "login.html";
    return;
  }
  const navLogin = document.getElementById("navLogin")
    || document.querySelector('a[href="login.html"]');
  if (!navLogin) return;
  if (user) {
    if (!user.emailVerified && user.providerData.some(pr => pr.providerId === "password") && user.email && !user.email.endsWith("@phone.techhubclub.local")) showVerifyBanner(user);
    let isAdmin = false;
    let isOrganizer = false;
    try {
      isAdmin = ADMIN_EMAILS.includes(user.email);
      if (!isAdmin) {
        const snap = await getDoc(doc(db, "admins", user.uid));
        isAdmin = snap.exists();
      }
      if (!isAdmin) {
        const card = await getDoc(doc(db, "members_public", user.uid));
        isOrganizer = card.exists() && card.data().role === "منظم";
      }
    } catch (err) {
      console.error(err);
    }
    const menu = buildUserMenu(user, isAdmin, isOrganizer);
    navLogin.replaceWith(menu);
    wrapHeaderEnd(menu);
  } else {
    navLogin.textContent = "تسجيل الدخول";
    navLogin.href = "login.html";
    wrapHeaderEnd(navLogin);
  }
});


// Quick sheet user card + logout bridge
document.addEventListener("thc:logout", async () => {
  try { await signOut(auth); } catch (e) {}
  localStorage.removeItem("thc_user_card");
  location.href = "index.html";
});
onAuthStateChanged(auth, async user => {
  if (!user) {
    localStorage.removeItem("thc_user_card");
    document.dispatchEvent(new CustomEvent("thc:user", { detail: null }));
    return;
  }
  let role = "عضو";
  try {
    if (ADMIN_EMAILS.includes(user.email)) role = "أدمن";
    else {
      const adm = await getDoc(doc(db, "admins", user.uid));
      if (adm.exists()) role = "أدمن";
      else {
        const card = await getDoc(doc(db, "members_public", user.uid));
        if (card.exists() && card.data().role) role = card.data().role;
      }
    }
  } catch (e) {}
  const detail = { name: user.displayName || (user.email ? user.email.split("@")[0] : "حسابي"), email: user.email || "", role };
  localStorage.setItem("thc_user_card", JSON.stringify(detail));
  document.dispatchEvent(new CustomEvent("thc:user", { detail }));
});
