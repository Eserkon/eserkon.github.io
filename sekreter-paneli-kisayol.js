/* =========================================================
   ESERKON - Sekreter Paneli Kısayol ve Güvenli Giriş Modülü
   Kısayol: Alt + S (Sadece şifre bilen sekreter açabilir)
   ========================================================= */
(function () {
  if (window.__eserkonSekreterKisayol) return;
  window.__eserkonSekreterKisayol = true;

  // Açılacak Sekreter Paneli Dosya Adı
  var PANEL_URL = 'sekreter-paneli.html'; 

  var box = null, oldOverflow = '';

  function openSekreterGiris() {
    if (box) return;

    box = document.createElement('div');
    box.id = 'eserkon-sekreter-overlay';
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(6,17,30,0.95);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;font-family:sans-serif;';

    // Güvenli Giriş Ekranı Formu
    box.innerHTML = `
      <div style="background:#0f172a; border:1px solid rgba(255,255,255,0.1); width:90%; max-width:400px; padding:30px; border-radius:16px; box-shadow:0 25px 50px rgba(0,0,0,0.6); color:#fff; position:relative;">
        <button id="sekreterCloseBtn" style="position:absolute; top:15px; right:15px; background:none; border:none; color:#64748b; font-size:20px; cursor:pointer;">✕</button>
        <div style="text-align:center; margin-bottom:20px;">
          <h2 style="font-size:18px; color:#38bdf8; margin-bottom:5px;">ESERKON Sekreter Paneli</h2>
          <p style="font-size:12px; color:#94a3b8;">Lütfen yetkili giriş bilgilerinizi giriniz.</p>
        </div>
        <form id="sekreterLoginForm" style="display:flex; flex-direction:column; gap:14px;">
          <div>
            <label style="font-size:11px; color:#cbd5e1; display:block; margin-bottom:5px;">E-Posta Adresi</label>
            <input type="email" id="sekreterEmail" required style="width:100%; padding:10px; background:#1e293b; border:1px solid rgba(255,255,255,0.1); border-radius:8px; color:#fff; outline:none; font-size:13px;" placeholder="eserkonm@protonmail.com">
          </div>
          <div>
            <label style="font-size:11px; color:#cbd5e1; display:block; margin-bottom:5px;">Şifre</label>
            <input type="password" id="sekreterPass" required style="width:100%; padding:10px; background:#1e293b; border:1px solid rgba(255,255,255,0.1); border-radius:8px; color:#fff; outline:none; font-size:13px;" placeholder="••••••••">
          </div>
          <button type="submit" style="margin-top:10px; padding:11px; background:#0284c7; border:none; border-radius:8px; color:#fff; font-weight:bold; font-size:13px; cursor:pointer; transition:0.2s;">Giriş Yap</button>
        </form>
      </div>
    `;

    document.body.appendChild(box);
    oldOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    // Çarpı butonu ile pencereyi kapatma
    document.getElementById('sekreterCloseBtn').onclick = closeSekreterGiris;

    // Form Gönderildiğinde Doğrulama ve Sekreter Paneli Yükleme
    document.getElementById('sekreterLoginForm').onsubmit = function(e) {
      e.preventDefault();
      var email = document.getElementById('sekreterEmail').value.trim();
      var pass = document.getElementById('sekreterPass').value.trim();

      // Sekreter Giriş Doğrulaması (İhtiyacınıza göre değiştirebilirsiniz)
      if (email === "eserkonm@protonmail.com" && pass === "123456") { 
        // Giriş başarılı: sekreter-paneli.html dosyasını tam ekran yükle
        box.innerHTML = `<iframe src="${PANEL_URL}" style="width:100%; height:100%; border:0; display:block; background:#06111e;"></iframe>
        <button id="sekreterCloseBtn2" style="position:absolute; top:12px; right:20px; z-index:2147483647; padding:8px 16px; background:#991b1b; color:#fff; border:none; border-radius:8px; font-weight:bold; font-size:12px; cursor:pointer; box-shadow:0 4px 10px rgba(0,0,0,0.5);">Çıkış Yap / Kapat</button>`;
        
        document.getElementById('sekreterCloseBtn2').onclick = closeSekreterGiris;
      } else {
        alert("Yetkisiz Giriş! E-posta veya şifre hatalı.");
      }
    };
  }

  function closeSekreterGiris() {
    if (!box) return;
    box.remove();
    box = null;
    document.documentElement.style.overflow = oldOverflow;
  }

  // ALT + S Kısayol Dinleyicisi
  window.addEventListener('keydown', function (e) {
    if (e.altKey && (e.key === 'S' || e.key === 's' || e.key === 'Ş' || e.key === 'ş')) {
      e.preventDefault();
      box ? closeSekreterGiris() : openSekreterGiris();
    } else if (e.key === 'Escape' && box) {
      closeSekreterGiris();
    }
  }, true);
})();
