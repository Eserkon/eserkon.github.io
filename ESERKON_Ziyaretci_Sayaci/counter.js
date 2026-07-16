  
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCxjF7nc8KnqO4PtGoi22xpbmxAHQtNpiU",
  authDomain: "eserkon-e7f2e.firebaseapp.com",
  databaseURL: "https://eserkon-e7f2e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "eserkon-e7f2e",
  storageBucket: "eserkon-e7f2e.firebasestorage.app",
  messagingSenderId: "789376028086",
  appId: "1:789376028086:web:804549d31f3ac563a34517"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const counterRef = ref(db, "counters/siteTotal");

const SESSION_KEY="eserkon_last_visit";
const SESSION_TIMEOUT=30*60*1000;

const style=document.createElement("style");
style.textContent=`
#visitor-counter{
position:fixed;right:18px;bottom:18px;z-index:99999;
background:#0b5ed7;color:#fff;padding:10px 14px;border-radius:12px;
font-family:Arial,sans-serif;font-weight:bold;
box-shadow:0 6px 20px rgba(0,0,0,.3)}
#visitor-counter .v{color:#ffd54f;margin-left:8px}
`;
document.head.appendChild(style);

const box=document.createElement("div");
box.id="visitor-counter";
box.innerHTML='👥 Toplam Ziyaret <span id="visitor-count" class="v">0</span>';
document.body.appendChild(box);

async function countVisit(){
 const last=Number(localStorage.getItem(SESSION_KEY)||0);
 const now=Date.now();
 if(now-last<SESSION_TIMEOUT)return;
 await runTransaction(counterRef,v=>(v||0)+1);
 localStorage.setItem(SESSION_KEY,String(now));
}

onValue(counterRef,s=>{
 document.getElementById("visitor-count").textContent=
 new Intl.NumberFormat("tr-TR").format(s.val()||0);
});

// Sayfa tamamen yüklenene kadar Firebase bağlantısını ve sayacı başlatmayı geciktirir
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    countVisit().catch(console.error);
  });
} else {
  countVisit().catch(console.error);
}
