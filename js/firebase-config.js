import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const firebaseConfig = {
  apiKey: "AIzaSyBTaVHdRqeyARTh9yn7x1MQxxfISjNjuuI",
  authDomain: "tech-hub-club.firebaseapp.com",
  projectId: "tech-hub-club",
  storageBucket: "tech-hub-club.firebasestorage.app",
  messagingSenderId: "897299241618",
  appId: "1:897299241618:web:f651e7b03394ccf328a44b"
};
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const ADMIN_EMAILS = ["derwesh655@gmail.com", "darweshmohammed6657@gmail.com"];
