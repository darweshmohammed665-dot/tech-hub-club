// js/members.js — صفحة الأعضاء (صفحة مروان + ربط Firebase بتاع درويش)
import { db } from "./firebase-config.js";
import {
  collection, getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const grid = document.getElementById("members-grid");
const emptyEl = document.getElementById("empty-state");
const message = document.getElementById("message");
const template = document.getElementById("member-card-template");

function showMessage(text, type) {
  if (!message) return;
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
  message.hidden = false;
}

function initials(name) {
  const t = String(name || "").trim();
  return t ? t[0] : "؟";
}

async function loadMembers() {
  try {
    const snap = await getDocs(collection(db, "members_public"));
    const members = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    members.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "ar"));

    if (grid) grid.replaceChildren();
    if (emptyEl) emptyEl.hidden = members.length > 0;
    if (!grid || !template) return;

    for (const member of members) {
      const card = template.content.firstElementChild.cloneNode(true);
      const av = card.querySelector(".avatar"); if (member.photo) { av.innerHTML = "<img class=avatar-photo alt=member>"; av.querySelector("img").src = member.photo; } else { av.textContent = initials(member.name); }
      card.querySelector(".member-name").textContent = member.name || "عضو النادي";
      card.querySelector(".member-role").textContent = member.role || "عضو";
      const trackEl = card.querySelector(".member-track");
      if (trackEl) trackEl.textContent = member.track || "";
      grid.appendChild(card);
    }
  } catch (err) {
    console.error(err);
    if (grid) grid.replaceChildren();
    showMessage("حصل خطأ وإحنا بنجيب الأعضاء — اتأكد إن قواعد Firestore المحدثة منشورة", "error");
    if (emptyEl) emptyEl.hidden = false;
  }
}

loadMembers();

