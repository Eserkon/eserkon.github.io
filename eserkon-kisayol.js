/* =========================================================
   ESERKON - Sekreter paneli kısayolu (Kalıcı Oturum Güncellemeli)
   ========================================================= */

(function() {
    // 1. Sekreter Paneli HTML Yapısı ve Tasarımı
    const panelHTML = `
    <div id="eserkonSecretaryPanel" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; z-index:999999; background:#0a0e17; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; overflow-y:auto; color:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:15px 30px; border-bottom:1px solid rgba(255,255,255,0.1);">
            <div style="display:flex; align-items:center; gap:12px;">
                <span style="background:#22c55e; width:12px; height:12px; border-radius:50%; display:inline-block; box-shadow:0 0 10px #22c55e;"></span>
                <h2 style="margin:0; font-size:18px; color:#fff;">ESERKON | Sekreter ve Dış İlişkiler Yönetim Paneli</h2>
            </div>
            <div style="display:flex; gap:15px;">
                <button id="eserkonCloseBtn" style="background:#ef4444; color:white; border:none; padding:8px 16px; border-radius:8px; cursor:pointer; font-weight:600;">Siteye Dön / Gizle</button>
                <button id="eserkonLogoutBtn" style="background:#334155; color:#cbd5e1; border:none; padding:8px 16px; border-radius:8px; cursor:pointer; font-weight:600;">Güvenli Çıkış</button>
            </div>
        </div>
        <div style="width:100%; height:calc(100vh - 70px);">
            <iframe id="eserkonPanelFrame" src="/sekreter-paneli.html" style="width:100%; height:100%; border:none;"></iframe>
        </div>
    </div>

    <!-- Giriş Modal Penceresi -->
    <div id="eserkonLoginModal" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; z-index:1000000; background:rgba(10,14,23,0.85); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center;">
        <div style="background:#1e293b; padding:40px; border-radius:20px; width:400px; box-shadow:0 25px 50px rgba(0,0,0,0.5); border:1px solid rgba(255,255,255,0.1);">
            <h3 style="margin-top:0; color:#fff; text-align:center; margin-bottom:20px;">Sekreter Girişi</h3>
            <p style="font-size:13px; color:#94a3b8; text-align:center; margin-bottom:20px;">Paneli açmak için yetkili bilgilerinizi giriniz.</p>
            <input type="email" id="eserkonUserEmail" placeholder="E-posta adresi" style="width:100%; padding:12px; margin-bottom:15px; background:#0f172a; border:1px solid rgba(255,255,255,0.1); color:#fff; border-radius:8px; outline:none;">
            <input type="password" id="eserkonUserPass" placeholder="Şifre" style="width:100%; padding:12px; margin-bottom:20px; background:#0f172a; border:1px solid rgba(255,255,255,0.1); color:#fff; border-radius:8px; outline:none;">
            <button id="eserkonLoginSubmit" style="width:100%; background:#4f46e5; color:white; border:none; padding:12px; border-radius:8px; font-weight:700; cursor:pointer;">Giriş Yap</button>
            <button id="eserkonLoginCancel" style="width:100%; background:transparent; color:#94a3b8; border:none; padding:10px; margin-top:10px; cursor:pointer;">İptal</button>
        </div>
    </div>
    `;

    // Paneli sayfaya enjekte et
    const div = document.createElement('div');
    div.innerHTML = panelHTML;
    document.body.appendChild(div);

    const panel = document.getElementById('eserkonSecretaryPanel');
    const loginModal = document.getElementById('eserkonLoginModal');
    loginModal.style.display = 'none'; // Başlangıçta gizle

    // 2. SAYFAYI YENİLESE BİLE OTURUMU KONTROL ET
    function checkSessionAndOpen() {
        const isLoggedIn = localStorage.getItem("eserkon_secretary_logged");
        if (isLoggedIn === "true") {
            panel.style.display = 'block';
        }
    }

    // Sayfa yüklendiği an kontrolü çalıştır
    checkSessionAndOpen();

    // 3. Kısayol Tuşları Dinleyicisi (Ctrl + Shift + Q)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.shiftKey && (e.key === 'Q' || e.key === 'q' || e.key === 'E' || e.key === 'e')) {
            e.preventDefault();
            const isLoggedIn = localStorage.getItem("eserkon_secretary_logged");
            
            if (isLoggedIn === "true") {
                // Zaten giriş yapılmışsa direkt aç/kapat yap
                panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
            } else {
                // Giriş yapılmadıysa şifre modalını aç
                loginModal.style.display = 'flex';
            }
        }
    });

    // Giriş Kontrolü (Rema Hanım'ın e-posta ve şifresi)
    document.getElementById('eserkonLoginSubmit').addEventListener('click', function() {
        const email = document.getElementById('eserkonUserEmail').value.trim();
        const pass = document.getElementById('eserkonUserPass').value.trim();

        // Eserkon resmi sekreter e-postası ve belirlediğiniz giriş bilgisi
        if (email === "eserkon.yasam.merkezi@protonmail.com" && pass === "wJoselvesahinw2526") { // Şifreyi kendi sisteminize göre ayarlayabilirsiniz
            localStorage.setItem("eserkon_secretary_logged", "true");
            loginModal.style.display = 'none';
            panel.style.display = 'block';
        } else {
            alert("Hatalı e-posta veya şifre!");
        }
    });

    document.getElementById('eserkonLoginCancel').addEventListener('click', function() {
        loginModal.style.display = 'none';
    });

    // Siteye Dön / Paneli Gizle Butonu
    document.getElementById('eserkonCloseBtn').addEventListener('click', function() {
        panel.style.display = 'none';
    });

    // Güvenli Çıkış Butonu (İşte burası oturumu tamamen sıfırlar ve yenilense dahi bir daha açılmaz)
    document.getElementById('eserkonLogoutBtn').addEventListener('click', function() {
        if(confirm("Güvenli çıkış yapmak istediğinize emin misiniz?")) {
            localStorage.removeItem("eserkon_secretary_logged");
            panel.style.display = 'none';
            alert("Güvenli çıkış yapıldı.");
        }
    });
})();
