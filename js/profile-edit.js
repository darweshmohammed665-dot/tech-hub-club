// js/profile-edit.js — تعديل الصورة والإيميل من البروفايل
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, verifyBeforeUpdateEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let me = null;

function paintAvatar(photo) {
  const av = document.getElementById("avatar");
  if (!av || !photo) return;
  av.innerHTML = "";
  const img = document.createElement("img");
  img.src = photo;
  img.alt = "صورة العضو";
  img.className = "avatar-photo";
  av.appendChild(img);
}

function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext("2d");
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function buildUI() {
  const form = document.getElementById("editForm");
  if (!form || document.getElementById("photoInput")) return;
  const box = document.createElement("div");
  box.className = "profile-edit-extra";
  box.innerHTML =
    '<div class="field"><label for="photoInput">صورتك الشخصية</label>' +
    '<input type="file" id="photoInput" accept="image/*">' +
    '<p class="muted">اختار صورة وهتتظبط وتتحفظ على طول، وتظهر في صفحة الأعضاء.</p></div>' +
    '<div class="field"><label for="edit-email">تغيير البريد الإلكتروني</label>' +
    '<input type="email" id="edit-email" dir="ltr" autocomplete="email" placeholder="new@email.com">' +
    '<button type="button" id="changeEmailBtn" class="btn btn-outline btn-small">ابعت رابط تأكيد للإيميل الجديد</button>' +
    '<p class="muted">الإيميل ما بيتغيرش إلا لما تدوس رابط التأكيد اللي هيوصلك على الإيميل الجديد.</p></div>' +
    '<p id="photoEmailMsg" class="form-msg" role="status"></p>';
  form.insertBefore(box, form.firstChild);

  const msg = document.getElementById("photoEmailMsg");
  document.getElementById("photoInput").addEventListener("change", async e => {
    const file = e.target.files && e.target.files[0];
    if (!file || !me) return;
    try {
      msg.textContent = "بنظبط الصورة ونحفظها...";
      const photo = await resizePhoto(file);
      await updateDoc(doc(db, "users", me.uid), { photo });
      await setDoc(doc(db, "members_public", me.uid), { photo }, { merge: true });
      paintAvatar(photo);
      msg.textContent = "اتحفظت صورتك وهتظهر في صفحة الأعضاء";
    } catch (err) {
      console.error(err);
      msg.textContent = "حفظ الصورة فشل — جرب صورة تانية";
    }
  });

  document.getElementById("changeEmailBtn").addEventListener("click", async () => {
    const email = document.getElementById("edit-email").value.trim();
    if (!me) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "اكتب إيميل صحيح"; return; }
    if (me.email && me.email.endsWith("@phone.techhubclub.local")) {
      msg.textContent = "حسابك داخل برقم التليفون، تغيير الإيميل هيبوظ دخولك بالتليفون فمش متاح للحساب ده";
      return;
    }
    if ((me.providerData || []).some(p => p.providerId === "google.com")) {
      msg.textContent = "حسابك داخل بـ Google، الإيميل بيتغير من حساب Google نفسه";
      return;
    }
    try {
      msg.textContent = "بنبعت رابط التأكيد...";
      await verifyBeforeUpdateEmail(me, email);
      msg.textContent = "اتبعت رابط التأكيد على " + email + " — افتحه عشان الإيميل يتغير";
    } catch (err) {
      console.error(err);
      msg.textContent = err && err.code === "auth/requires-recent-login"
        ? "لازم تسجل خروج وتدخل تاني الأول، وبعدين غيّر الإيميل"
        : "تغيير الإيميل فشل — اتأكد إن الإيميل مش مستخدم قبل كده";
    }
  });
}

onAuthStateChanged(auth, async user => {
  me = user;
  if (!user) return;
  buildUI();
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    const data = snap.exists() ? snap.data() : {};
    if (data.photo) paintAvatar(data.photo);
    else if (user.photoURL) paintAvatar(user.photoURL);
  } catch (err) { console.error(err); }
});
