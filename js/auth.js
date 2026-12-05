// js/auth.js â€” ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„ Ø§Ù„Ø­Ù‚ÙŠÙ‚ÙŠ Ø¨Ù€ Firebase (Tech Hub Club)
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
    return "Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„/Ø±Ù‚Ù… Ø§Ù„ØªÙ„ÙŠÙÙˆÙ† Ø£Ùˆ ÙƒÙ„Ù…Ø© Ø§Ù„Ø³Ø± ØºÙ„Ø· â€” Ø§ØªØ£ÙƒØ¯ ÙˆØ­Ø§ÙˆÙ„ ØªØ§Ù†ÙŠ";
  }
  if (code.includes("too-many-requests")) return "Ù…Ø­Ø§ÙˆÙ„Ø§Øª ÙƒØªÙŠØ± ØºÙ„Ø· â€” Ø§Ø³ØªÙ†Ù‰ Ø´ÙˆÙŠØ© ÙˆØ­Ø§ÙˆÙ„ ØªØ§Ù†ÙŠ";
  if (code.includes("network")) return "Ù…Ø´ÙƒÙ„Ø© ÙÙŠ Ø§Ù„Ù†Øª â€” Ø§ØªØ£ÙƒØ¯ Ù…Ù† Ø§Ù„Ø§ØªØµØ§Ù„ ÙˆØ­Ø§ÙˆÙ„ ØªØ§Ù†ÙŠ";
  if (code.includes("popup-closed")) return "Ø§ØªÙ‚ÙÙ„Øª Ù†Ø§ÙØ°Ø© Google Ù‚Ø¨Ù„ Ù…Ø§ ØªÙƒÙ…Ù‘Ù„";
  if (code.includes("unauthorized-domain")) return "Ø§Ù„Ø¯ÙˆÙ…ÙŠÙ† Ø¯Ù‡ Ù…Ø´ Ù…ÙØ¹Ù‘Ù„ ÙÙŠ Firebase â€” Ø¶ÙŠÙÙ‡ ÙÙŠ Authentication Ø«Ù… Settings Ø«Ù… Authorized domains";
  console.error(err);
  return "Ø­ØµÙ„ Ø®Ø·Ø£ â€” Ø§ÙØªØ­ F12 Ø«Ù… Console ÙˆØ§Ø¨Ø¹ØªÙ„ÙŠ ØµÙˆØ±Ø© Ø§Ù„Ø®Ø·Ø£";
}

async function applyPersistence() {
  const remember = rememberInput ? rememberInput.checked : true;
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
}

async function ensureStudentDocs(user) {
  try {
    const userRef = doc(db, "users", user.uid);
    const existing = await getDoc(userRef);
    const name = user.displayName || (user.email ? user.email.split("@")[0] : "Ø¹Ø¶Ùˆ Ø§Ù„Ù†Ø§Ø¯ÙŠ");
    if (!existing.exists()) {
      await setDoc(userRef, {
        name,
        email: user.email || "",
        phone: "",
        track: "",
        role: "Ø¹Ø¶Ùˆ",
        requestedRole: "Ø¹Ø¶Ùˆ",
        createdAt: serverTimestamp()
      });
    }
    const cardRef = doc(db, "members_public", user.uid);
    const cardSnap = await getDoc(cardRef);
    if (!cardSnap.exists()) {
      await setDoc(cardRef, {
        name,
        role: "Ø¹Ø¶Ùˆ",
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
    say("Ø§Ù†Øª Ù…Ø³Ø¬Ù„ Ø¯Ø®ÙˆÙ„ Ø£ØµÙ„Ù‹Ø§ â€” Ø¨Ù†ÙˆØ¯ÙŠÙƒ Ù„Ù„Ø±Ø¦ÙŠØ³ÙŠØ©");
    setTimeout(() => { location.href = "index.html"; }, 600);
  }
});

const togglePass = document.getElementById("togglePass");
if (togglePass && passwordInput) {
  togglePass.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    togglePass.setAttribute("aria-label", show ? "Ø¥Ø®ÙØ§Ø¡ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±" : "Ø¥Ø¸Ù‡Ø§Ø± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±");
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
    if (!identifier || !password) { say("Ø§ÙƒØªØ¨ Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„ Ø£Ùˆ Ø±Ù‚Ù… Ø§Ù„ØªÙ„ÙŠÙÙˆÙ† ÙˆÙƒÙ„Ù…Ø© Ø§Ù„Ø³Ø±"); return; }
    try {
      isLoggingIn = true;
      say("Ø¬Ø§Ø±ÙŠ ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„...");
      await applyPersistence();
      await signInWithEmailAndPassword(auth, toLoginEmail(identifier), password);
      if (rememberInput && rememberInput.checked) {
        localStorage.setItem("thc_user", identifier);
      } else {
        localStorage.removeItem("thc_user");
      }
      say("ØªÙ… ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„ â€” Ø£Ù‡Ù„Ø§Ù‹ Ø¨ÙŠÙƒ");
      location.href = "index.html";
    } catch (err) {
      isLoggingIn = false;
      say(friendlyError(err));
    }
  });
}

getRedirectResult(auth).then(async (cred) => { if (cred && cred.user) { await ensureStudentDocs(cred.user); location.href = "index.html"; } }).catch(() => {});

const btnGoogle = document.getElementById("btnGoogle");
if (btnGoogle) {
  btnGoogle.addEventListener("click", async () => {
    try {
      isLoggingIn = true;
      say("Ø¨Ù†ÙØªØ­ Ù†Ø§ÙØ°Ø© Google...");
      await applyPersistence();
      const popupPromise = signInWithPopup(auth, new GoogleAuthProvider()); applyPersistence().catch(() => {}); let cred; try { cred = await popupPromise; } catch (e) { if (e && (e.code === "auth/popup-blocked" || e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request")) { say("المتصفح منع النافذة — هنكمل في نفس الصفحة..."); await signInWithRedirect(auth, new GoogleAuthProvider()); return; } throw e; }
      await ensureStudentDocs(cred.user);
      say("ØªÙ… ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„ Ø¨Ù€ Google â€” Ø£Ù‡Ù„Ø§Ù‹ Ø¨ÙŠÙƒ");
      location.href = "index.html";
    } catch (err) {
      isLoggingIn = false;
      say(friendlyError(err));
    }
  });
}

const btnApple = document.getElementById("btnApple");
if (btnApple) {
  btnApple.addEventListener("click", () => {
    say("ØªØ³Ø¬ÙŠÙ„ Apple Ø¬Ø§Ù‡Ø² Ù„Ù„ØªÙØ¹ÙŠÙ„ ÙˆØ¨ÙŠØ­ØªØ§Ø¬ Ø­Ø³Ø§Ø¨ Ù…Ø·ÙˆØ± Apple Ù…Ø¯ÙÙˆØ¹ â€” Ø§Ø¯Ø®Ù„ Ø¨Ù€ Google Ø£Ùˆ Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„ Ø¯Ù„ÙˆÙ‚ØªÙŠ");
  });
}

const forgotPass = document.getElementById("forgotPass");
if (forgotPass) {
  forgotPass.addEventListener("click", async e => {
    e.preventDefault();
    const identifier = emailInput ? emailInput.value.trim() : "";
    if (!identifier.includes("@")) {
      say("Ø§ÙƒØªØ¨ Ø¥ÙŠÙ…ÙŠÙ„Ùƒ ÙÙŠ Ø®Ø§Ù†Ø© Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„ Ø§Ù„Ø£ÙˆÙ„ Ø¹Ø´Ø§Ù† Ù†Ø¨Ø¹ØªÙ„Ùƒ Ø±Ø§Ø¨Ø· Ø¥Ø¹Ø§Ø¯Ø© Ø§Ù„ØªØ¹ÙŠÙŠÙ†");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, identifier.toLowerCase());
      say("Ø¨Ø¹ØªÙ†Ø§ Ø±Ø§Ø¨Ø· Ø¥Ø¹Ø§Ø¯Ø© ØªØ¹ÙŠÙŠÙ† ÙƒÙ„Ù…Ø© Ø§Ù„Ø³Ø± Ø¹Ù„Ù‰ Ø¥ÙŠÙ…ÙŠÙ„Ùƒ â€” Ø´ÙˆÙ ØµÙ†Ø¯ÙˆÙ‚ Ø§Ù„ÙˆØ§Ø±Ø¯ ÙˆØ§Ù„Ø³Ø¨Ø§Ù…");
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
    say("Ø¬Ù‡Ø§Ø²Ùƒ Ù…Ø´ Ø¨ÙŠØ¯Ø¹Ù… Ø§Ù„Ø¨ØµÙ…Ø©/Ø§Ù„ÙˆØ¬Ù‡ â€” Ø§Ø³ØªØ®Ø¯Ù… Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„ Ø£Ùˆ Google");
    return;
  }
  if (!auth.currentUser) {
    say("Ø³Ø¬Ù‘Ù„ Ø¯Ø®ÙˆÙ„ Ù…Ø±Ø© Ø¨Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„ Ø£Ùˆ Google Ø§Ù„Ø£ÙˆÙ„ØŒ ÙˆØ¨Ø¹Ø¯Ù‡Ø§ Ø§Ù„Ø¨ØµÙ…Ø© Ù‡ØªÙØªØ­Ù„Ùƒ Ù…Ù† Ù†ÙØ³ Ø§Ù„Ø¬Ù‡Ø§Ø²");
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
        say("ØªÙ… Ø§Ù„ØªØ­Ù‚Ù‚ Ø¨Ø§Ù„Ø¨ØµÙ…Ø©/Ø§Ù„ÙˆØ¬Ù‡ â€” Ø£Ù‡Ù„Ø§Ù‹ Ø¨ÙŠÙƒ");
        location.href = "index.html";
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
        say("Ø§ØªØ³Ø¬Ù„Øª Ø¨ØµÙ…ØªÙƒ Ø¹Ù„Ù‰ Ø§Ù„Ø¬Ù‡Ø§Ø² Ø¯Ù‡ â€” Ø§Ù„Ù…Ø±Ø© Ø§Ù„Ø¬Ø§ÙŠØ© Ù‡ØªØ¯Ø®Ù„ Ø¨ÙŠÙ‡Ø§ Ø¹Ù„Ù‰ Ø·ÙˆÙ„");
        location.href = "index.html";
      }
    }
  } catch (err) {
    console.error(err);
    say("Ø§ØªÙ„ØºÙ‰ Ø£Ùˆ ÙØ´Ù„ Ø§Ù„ØªØ­Ù‚Ù‚ Ø¨Ø§Ù„Ø¨ØµÙ…Ø© â€” Ø¬Ø±Ø¨ ØªØ§Ù†ÙŠ Ø£Ùˆ Ø§Ø¯Ø®Ù„ Ø¨Ø§Ù„Ø¥ÙŠÙ…ÙŠÙ„");
  }
}

const btnFingerprint = document.getElementById("btnFingerprint");
if (btnFingerprint) {
  btnFingerprint.addEventListener("click", async () => {
    say("Ø­Ø· ØµØ¨Ø§Ø¹Ùƒ Ø¹Ù„Ù‰ Ù…Ø³ØªØ´Ø¹Ø± Ø§Ù„Ø¨ØµÙ…Ø©...");
    await biometricUnlock();
  });
}

const btnFace = document.getElementById("btnFace");
if (btnFace) {
  btnFace.addEventListener("click", async () => {
    say("Ø¨Øµ Ù„Ù„ÙƒØ§Ù…ÙŠØ±Ø§...");
    await biometricUnlock();
  });
}






