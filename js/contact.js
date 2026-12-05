// js/contact.js — رسائل التواصل (Tech Hub Club)
// التحقق من الحقول بتاع عاصم وعلاء، وربط Firestore بتاع درويش:
// الرسالة بتتحفظ في مجموعة messages وبتظهر للأدمن في لوحة التحكم.
import { db } from "./firebase-config.js";
import {
  collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("contact-form");
const success = document.getElementById("form-success");
const errorBox = document.getElementById("form-error");

// قواعد التحقق: كل حقل ليه قاعدة، ولو فشلت بتظهر رسالة خطأ تحت الحقل
const rules = {
  name: v => (v.trim().length >= 3 ? "" : "اكتب اسمك (3 حروف على الأقل)."),
  email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "اكتب بريد إلكتروني صحيح."),
  message: v => (v.trim().length >= 10 ? "" : "اكتب رسالتك (10 حروف على الأقل).")
};

form.addEventListener("submit", async e => {
  e.preventDefault();
  success.hidden = true;
  errorBox.hidden = true;
  let ok = true;
  Object.keys(rules).forEach(key => {
    const msg = rules[key](form.elements[key].value);
    const out = form.querySelector(`[data-for="${key}"]`);
    out.textContent = msg;
    out.hidden = !msg;
    if (msg) ok = false;
  });
  if (!ok) return;

  try {
    await addDoc(collection(db, "messages"), {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      subject: form.elements.subject.value.trim(),
      message: form.elements.message.value.trim(),
      read: false,
      createdAt: serverTimestamp()
    });
    form.reset();
    success.hidden = false;
  } catch (err) {
    console.error(err);
    errorBox.textContent = "الإرسال فشل — اتأكد إن قواعد Firestore محدثة ومنشورة";
    errorBox.hidden = false;
  }
});
