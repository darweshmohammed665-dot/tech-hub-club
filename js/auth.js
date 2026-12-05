// js/auth.js — تسجيل الدخول الحقيقي بـ Firebase (Tech Hub Club)
import { auth, db } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");
const bioMsg = document.getElementById("bioMsg");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberInput = document.getElementById("remember");

function say(text) {
  if (bioMsg) bioMsg.textContent = text;
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return "2" + digits;
  return digits;
}

function toLoginEmail(identifier) {
  const value = String(identifier || "").trim();
  if (value.includes("@")) return value.toLowerCase();
  return normalizePhone(value) + "@phone.techhubclub.local";
}

function friendlyError(err) {
  const code = err && err.code ? err.code : "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "الإيميل/رقم التليفون أو كلمة السر غلط — اتأكد وحاول تاني";
  }
  if (code.includes("too-many-requests")) return "محاولات كتير غلط — استنى شوية وحاول تاني";
  if (code.includes("network")) return "مشكلة في النت — اتأكد من الاتصال وحاول تاني";
  if (code.includes("popup-closed")) return "اتقفلت نافذة Google قبل ما تكمّل";
  if (code.includes("unauthorized-domain")) return "الدومين ده مش مفعّل في Firebase — ضيفه في Authentication ثم Settings ثم Authorized domains";
  console.error(err);
  return "حصل خطأ — افتح F12 ثم Console وابعتلي صورة الخطأ";
}

async function applyPersistence() {
  const remember = rememberInput ? rememberInput.checked : true;
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
}

async function ensureStudentDocs(user) {
  try {
    const userRef = doc(db, "users", user.uid);
    const existing = await getDoc(userRef);
    const name = user.displayName || (user.email ? user.email.split("@")[0] : "عضو النادي");
    if (!existing.exists()) {
      await setDoc(userRef, {
        name,
        email: user.email || "",
        phone: "",
        track: "",
        role: "عضو",
        requestedRole: "عضو",
        createdAt: serverTimestamp()
      });
    }
    const cardRef = doc(db, "members_public", user.uid);
    const cardSnap = await getDoc(cardRef);
    if (!cardSnap.exists()) {
      await setDoc(cardRef, {
        name,
        role: "عضو",
        track: "",
        createdAt: serverTimestamp()
      });
    }
  } catch (err) {
    console.error(err);
  }
}

let isLoggingIn = false;
onAuthStateChanged(auth, user => {
  if (user && !isLoggingIn && location.pathname.endsWith("login.html")) {
    say("انت مسجل دخول أصلًا — بنوديك للرئيسية");
    setTimeout(() => { location.href = "index.html"; }, 600);
  }
});

const togglePass = document.getElementById("togglePass");
if (togglePass && passwordInput) {
  togglePass.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    togglePass.setAttribute("aria-label", show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور");
  });
}

const savedId = localStorage.getItem("thc_user");
if (savedId && emailInput) {
  emailInput.value = savedId;
  if (rememberInput) rememberInput.checked = true;
}

if (loginForm) {
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    const identifier = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value : "";
    if (!identifier || !password) { say("اكتب الإيميل أو رقم التليفون وكلمة السر"); return; }
    try {
      isLoggingIn = true;
      say("جاري تسجيل الدخول...");
      await applyPersistence();
      await signInWithEmailAndPassword(auth, toLoginEmail(identifier), password);
      if (rememberInput && rememberInput.checked) {
        localStorage.setItem("thc_user", identifier);
      } else {
        localStorage.removeItem("thc_user");
      }
      say("تم تسجيل الدخول — أهلاً بيك");
      if (window.thcCelebrate) {
        window.thcCelebrate("أهلاً بيك يا بطل!", "تم تسجيل الدخول بنجاح", "index.html");
      } else {
        location.href = "index.html";
      }
    } catch (err) {
      isLoggingIn = false;
      say(friendlyError(err));
    }
  });
}

// لو رجعنا من تسجيل دخول Google بالتحويل (لما النافذة المنبثقة تتمنع)
getRedirectResult(auth).then(async (cred) => {
  if (cred && cred.user) {
    await ensureStudentDocs(cred.user);
    if (window.thcCelebrate) {
      window.thcCelebrate("أهلاً بيك!", "تم تسجيل الدخول بـ Google بنجاح", "index.html");
    } else {
      location.href = "index.html";
    }
  }
}).catch(() => {});

const btnGoogle = document.getElementById("btnGoogle");
if (btnGoogle) {
  btnGoogle.addEventListener("click", async () => {
    try {
      isLoggingIn = true;
      say("بنفتح نافذة Google...");
      const popupPromise = signInWithPopup(auth, new GoogleAuthProvider());
      applyPersistence().catch(() => {});
      let cred;
      try {
        cred = await popupPromise;
      } catch (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request")) {
          say("المتصفح منع النافذة — هنكمل في نفس الصفحة...");
          await signInWithRedirect(auth, new GoogleAuthProvider());
          return;
        }
        throw e;
      }
      await ensureStudentDocs(cred.user);
      say("تم تسجيل الدخول بـ Google — أهلاً بيك");
      if (window.thcCelebrate) {
        window.thcCelebrate("أهلاً بيك!", "تم تسجيل الدخول بـ Google بنجاح", "index.html");
      } else {
        location.href = "index.html";
      }
    } catch (err) {
      isLoggingIn = false;
      say(friendlyError(err));
    }
  });
}

const btnApple = document.getElementById("btnApple");
if (btnApple) {
  btnApple.addEventListener("click", () => {
    say("تسجيل Apple جاهز للتفعيل وبيحتاج حساب مطور Apple مدفوع — ادخل بـ Google أو الإيميل دلوقتي");
  });
}

const forgotPass = document.getElementById("forgotPass");
if (forgotPass) {
  forgotPass.addEventListener("click", async e => {
    e.preventDefault();
    const identifier = emailInput ? emailInput.value.trim() : "";
    if (!identifier.includes("@")) {
      say("اكتب إيميلك في خانة الإيميل الأول عشان نبعتلك رابط إعادة التعيين");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, identifier.toLowerCase());
      say("بعتنا رابط إعادة تعيين كلمة السر على إيميلك — شوف صندوق الوارد والسبام");
    } catch (err) {
      say(friendlyError(err));
    }
  });
}

function base64urlToBytes(text) {
  const pad = "=".repeat((4 - (text.length % 4)) % 4);
  const raw = atob((text + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

async function biometricUnlock() {
  if (!window.PublicKeyCredential) {
    say("جهازك مش بيدعم البصمة/الوجه — استخدم الإيميل أو Google");
    return;
  }
  if (!auth.currentUser) {
    say("سجّل دخول مرة بالإيميل أو Google الأول، وبعدها البصمة هتفتحلك من نفس الجهاز");
    return;
  }
  const credId = localStorage.getItem("thc_passkey_id");
  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);
  try {
    if (credId) {
      const cred = await navigator.credentials.get({
        publicKey: {
          challenge,
          timeout: 60000,
          userVerification: "required",
          rpId: location.hostname,
          allowCredentials: [{ type: "public-key", id: base64urlToBytes(credId) }]
        }
      });
      if (cred) {
        say("تم التحقق بالبصمة/الوجه — أهلاً بيك");
        if (window.thcCelebrate) {
          window.thcCelebrate("تم التحقق بنجاح!", "أهلاً بيك في Tech Hub Club", "index.html");
        } else {
          location.href = "index.html";
        }
      }
    } else {
      const user = auth.currentUser;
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
      if (cred) {
        const id = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)))
          .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        localStorage.setItem("thc_passkey_id", id);
        say("اتسجلت بصمتك على الجهاز ده — المرة الجاية هتدخل بيها على طول");
        if (window.thcCelebrate) {
          window.thcCelebrate("تم تفعيل البصمة!", "هتدخل بيها على طول المرة الجاية", "index.html");
        } else {
          location.href = "index.html";
        }
      }
    }
  } catch (err) {
    console.error(err);
    say("اتلغى أو فشل التحقق بالبصمة — جرب تاني أو ادخل بالإيميل");
  }
}

const btnFingerprint = document.getElementById("btnFingerprint");
if (btnFingerprint) {
  btnFingerprint.addEventListener("click", async () => {
    say("حط صباعك على مستشعر البصمة...");
    await biometricUnlock();
  });
}

const btnFace = document.getElementById("btnFace");
if (btnFace) {
  btnFace.addEventListener("click", async () => {
    say("بص للكاميرا...");
    await biometricUnlock();
  });
}
