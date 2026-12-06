// js/register.js — إنشاء حساب حقيقي بـ Firebase (Tech Hub Club)
// - حساب Email/Password أو برقم التليفون كاسم مستخدم + كلمة سر
// - إنشاء حساب بـ Google
// - التخصص/المسار بيتحفظ مع بيانات الطالب
// - اختيار البصمة: بعد إنشاء الحساب بيعمل Passkey على الجهاز (نفس مفتاح auth.js)
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, setDoc, getDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("registerForm");
const msg = document.getElementById("registerMsg");
const bioOptIn = document.getElementById("bioOptIn");
const accountType = document.getElementById("accountType");

function say(text) { if (msg) msg.textContent = text; }

function field(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return "2" + digits;
  return digits;
}

function friendlyError(err) {
  const code = err && err.code ? err.code : "";
  if (code.includes("email-already-in-use")) return "الحساب ده موجود أصلًا — سجّل دخول بدل ما تعمل حساب جديد";
  if (code.includes("weak-password")) return "كلمة السر ضعيفة — خليها 6 حروف على الأقل";
  if (code.includes("invalid-email")) return "الإيميل مكتوب غلط — اتأكد منه";
  if (code.includes("popup-closed")) return "اتقفلت نافذة Google قبل ما تكمّل";
  if (code.includes("unauthorized-domain")) return "الدومين ده مش مفعّل في Firebase — ضيفه في Authentication ثم Settings ثم Authorized domains";
  if (code.includes("network")) return "مشكلة في النت — اتأكد من الاتصال وحاول تاني";
  console.error(err);
  return "حصل خطأ — افتح F12 ثم Console وابعتلي صورة الخطأ";
}

// حفظ بيانات الطالب: مستند خاص في users + بطاقة عامة في members_public
async function saveStudentDocs(user, { name, email, phone, track }) {
  const userRef = doc(db, "users", user.uid);
  const existing = await getDoc(userRef);
  if (existing.exists()) return;
  await setDoc(userRef, {
    name: name || "",
    email: email || "",
    phone: phone || "",
    track: track || "",
    role: "عضو",
    requestedRole: accountType && accountType.value === "منظم" ? "منظم" : "عضو",
    createdAt: serverTimestamp()
  });
  await setDoc(doc(db, "members_public", user.uid), {
    name: name || "",
    role: "عضو",
    track: track || "",
    createdAt: serverTimestamp()
  });
}

// تفعيل البصمة على الجهاز بعد إنشاء الحساب (اختياري — لو فشل الحساب اتعمل برضه)
async function enablePasskey(user) {
  if (!window.PublicKeyCredential) return false;
  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: "Tech Hub Club", id: location.hostname },
      user: {
        id: new TextEncoder().encode(user.uid),
        name: user.email || user.uid,
        displayName: user.displayName || "Tech Hub Club"
      },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      timeout: 60000,
      authenticatorSelection: { userVerification: "required" }
    }
  });
  if (!cred) return false;
  const id = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  localStorage.setItem("thc_passkey_id", id);
  return true;
}

async function finish(user) {
  if (bioOptIn && bioOptIn.checked) {
    try {
      say("بنفعّل البصمة على جهازك...");
      await enablePasskey(user);
    } catch (err) {
      console.error(err); // البصمة اختيارية — الحساب اتعمل في كل الأحوال
    }
  }
  say("اتعمل حسابك — أهلا بيك في Tech Hub Club");
  if (window.thcCelebrate) {
    window.thcCelebrate("تم إنشاء حسابك بنجاح!", "أهلاً بيك في Tech Hub Club — تقدر تخصّص مظهرك من أيقونة السمات ✨", "index.html");
  } else {
    location.href = "index.html";
  }
}

// إظهار/إخفاء كلمة السر
const togglePass = document.getElementById("togglePass");
const passwordInput = document.getElementById("password");
if (togglePass && passwordInput) {
  togglePass.addEventListener("click", () => {
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
  });
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const name = field("name");
  const emailRaw = field("email");
  const phoneRaw = field("phone");
  const track = field("track");
  const password = field("password");
  const confirmPassword = field("confirmPassword");

  if (name.length < 3) { say("اكتب اسمك الكامل"); return; }
  if (!emailRaw && !phoneRaw) { say("اكتب الإيميل أو رقم التليفون"); return; }
  if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) { say("الإيميل مكتوب غلط — اتأكد منه"); return; }
  if (phoneRaw && !/^01[0-9]{9}$/.test(phoneRaw.replace(/\D/g, "").replace(/^20/, "0"))) { say("رقم التليفون لازم يبقى مصري: 01 وبعده 9 أرقام"); return; }
  if (!track) { say("اختر التخصص / المسار"); return; }
  if (password.length < 6) { say("كلمة السر لازم تبقى 6 حروف على الأقل"); return; }
  if (password !== confirmPassword) { say("كلمتا السر مش متطابقين — اكتبهما زي بعض بالظبط"); return; }

  const phone = phoneRaw ? normalizePhone(phoneRaw) : "";
  const loginEmail = emailRaw ? emailRaw.toLowerCase() : phone + "@phone.techhubclub.local";

  try {
    say("بنعمل حسابك...");
    const cred = await createUserWithEmailAndPassword(auth, loginEmail, password);
    try { await sendEmailVerification(cred.user); } catch (e) { /* التحقق اختياري لو فشل الإرسال */ }
    await updateProfile(cred.user, { displayName: name });
    await saveStudentDocs(cred.user, {
      name,
      email: emailRaw ? emailRaw.toLowerCase() : "",
      phone: phoneRaw || "",
      track
    });
    say("تم إنشاء حسابك ✓ بعتّنالك رابط تفعيل على إيميلك — افتحه ودوس الرابط عشان تفعّل الحساب.");
    await finish(cred.user);
  } catch (err) {
    say(friendlyError(err));
  }
});

// إنشاء حساب بـ Google
getRedirectResult(auth).then(async (cred) => {
  if (cred && cred.user) {
    await saveStudentDocs(cred.user, {
      name: cred.user.displayName || "",
      email: cred.user.email || "",
      phone: "",
      track: field("track")
    });
    await finish(cred.user);
  }
}).catch(() => {});

const googleBtn = document.getElementById("googleBtn");
if (googleBtn) {
  googleBtn.addEventListener("click", async () => {
    try {
      say("بنفتح نافذة Google...");
      let cred;
      try {
        cred = await signInWithPopup(auth, new GoogleAuthProvider());
      } catch (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request")) {
          say("المتصفح منع النافذة — هنكمل في نفس الصفحة...");
          await signInWithRedirect(auth, new GoogleAuthProvider());
          return;
        }
        throw e;
      }
      await saveStudentDocs(cred.user, {
        name: cred.user.displayName || "",
        email: cred.user.email || "",
        phone: "",
        track: field("track")
      });
      say("تم إنشاء حسابك ✓ بعتّنالك رابط تفعيل على إيميلك — افتحه ودوس الرابط عشان تفعّل الحساب.");
    await finish(cred.user);
    } catch (err) {
      say(friendlyError(err));
    }
  });
}
