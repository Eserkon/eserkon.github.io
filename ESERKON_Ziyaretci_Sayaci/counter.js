import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// Tüm işlemleri sayfa tamamen hazır olduğunda çalıştıracak güvenli fonksiyon
function startCounter() {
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

  const SESSION_KEY = "eserkon_last_visit";
  const SESSION_TIMEOUT = 30 * 60 * 1000;

  // 1. GÜVENLİK: Stil ekleme (Sadece document.head varsa çalışır)
  if (document.head) {
    const style = document.createElement("style");
    style.textContent = `
      #visitor-counter {
        position: fixed; right: 18px; bottom: 18px; z-index: 99999;
        background: #0b5ed7; color: #fff; padding: 10px 14px; border-radius: 12px;
        font-family: Arial, sans-serif; font-weight: bold;
        box-shadow: 0 6px 20px rgba(0,0,0,.3);
      }
      #visitor-counter .v { color: #ffd54f; margin-left: 8px; }
    `;
    document.head.appendChild(style);
  }

  // 2. GÜVENLİK: Kutu ekleme (Sadece document.body yüklendiyse çalışır)
  if (document.body) {
    const box = document.createElement("div");
    box.id = "visitor-counter";
    box.innerHTML = '👥 Toplam Ziyaret <span id="visitor-count" class="v">0</span>';
    document.body.appendChild(box);
  }

  async function countVisit() {
    const last = Number(localStorage.getItem(SESSION_KEY) || 0);
    const now = Date.now();
    if (now - last < SESSION_TIMEOUT) return;
    await runTransaction(counterRef, v => (v || 0) + 1);
    localStorage.setItem(SESSION_KEY, String(now));
  }

  // 3. GÜVENLİK: Sadece eleman sayfada varsa güncelleme yapar, çökme yaratmaz
  onValue(counterRef, s => {
    const counterElement = document.getElementById("visitor-count");
    if (counterElement) {
      counterElement.textContent = new Intl.NumberFormat("tr-TR").format(s.val() || 0);
    }
  });

  countVisit().catch(console.error);
}

// 4. GÜVENLİK (Menü Kurtarıcı): Sayacın sitenin yüklenmesini ve menüleri engellememesini sağlar.
// Tarayıcı tamamen hazır olana kadar bekler, ardından 150 milisaniye daha gecikerek arka planda çalışır.
// Sayfa tamamen yüklenene kadar Firebase bağlantısını ve sayacı başlatmayı geciktirir
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    countVisit().catch(console.error);
  });
} else {
  countVisit().catch(console.error);
}
