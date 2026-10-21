/* ============================================================
   ESERKON & S. UYMAZ - MERKEZİ GİRİŞ VE DOĞRULAMA KONTROLÜ
   ============================================================ */

// Brevo API Key Değişkeni
const BREVO_API_KEY = "xkeysib-BURAYA_API_KEY_GELECEK"; 

// ------------------------------------------------------------
// BREVO API E-POSTA GÖNDERİM FONKSİYONLARI
// ------------------------------------------------------------

// 1. Logolu Giriş Paneli OTP Gönderimi (Template ID: 3)
async function sendOTPEmail(toEmail, otpCode) {
  const payload = {
    templateId: 3, // Logolu OTP Şablon ID'si
    to: [{ email: toEmail }],
    params: {
      subject: "ESERKON Giriş Paneli Doğrulama Kodu",
      preview_text: "Sisteme giriş yapmak için onay kodunuz.",
      otp_code: otpCode
    }
  };

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    return await response.json();
  } catch (error) {
    console.error("OTP E-posta gönderim hatası:", error);
  }
}

// 2. Genel Sistem Bildirim Gönderimi (Template ID: 1)
async function sendGeneralEmail(toEmail, subjectText, previewText, messageBody) {
  const payload = {
    templateId: 1, // Genel Şablon ID'si
    to: [{ email: toEmail }],
    params: {
      subject: subjectText,
      preview_text: previewText,
      message: messageBody
    }
  };

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    return await response.json();
  } catch (error) {
    console.error("Genel Bildirim E-posta hatası:", error);
  }
}

// ------------------------------------------------------------
// SAYFA YÜKLENDİĞİNDE ÇALIŞACAK KONTROLLER
// ------------------------------------------------------------
document.addEventListener("DOMContentLoaded", function() {
  // 1. URL Üzerindeki Onay Parametresini Yakala (?access=approved)
  const urlParams = new URLSearchParams(window.location.search);
  const accessStatus = urlParams.get('access');
  const currentPath = window.location.pathname;
  const currentHost = window.location.hostname;

  // ------------------------------------------------------------
  // A. ESERKON ÖZGEÇMİŞ SİSTEMİ (eserkon.github.io veya ozgecmis.html)
  // ------------------------------------------------------------
  if (currentPath.includes('ozgecmis') || currentHost.includes('eserkon')) {
    const eserkonModal = document.getElementById('loginModal');
    const eserkonContent = document.getElementById('protectedContent');
    const eserkonForm = document.getElementById('accessForm');

    // Onay Linki Kontrolü
    if (accessStatus === 'approved') {
      if (eserkonModal) eserkonModal.style.display = 'none';
      if (eserkonContent) eserkonContent.style.display = 'block';
      localStorage.setItem('eserkon_access', 'approved');
    } else if (localStorage.getItem('eserkon_access') === 'approved') {
      if (eserkonModal) eserkonModal.style.display = 'none';
      if (eserkonContent) eserkonContent.style.display = 'block';
    } else {
      if (eserkonModal) eserkonModal.style.display = 'flex';
      if (eserkonContent) eserkonContent.style.display = 'none';
    }

    // Form Gönderildiğinde Otomatik OTP Maili Gönder
    if (eserkonForm) {
      eserkonForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const emailInput = eserkonForm.querySelector('input[type="email"]');
        const userEmail = emailInput ? emailInput.value : null;

        const generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();

        if (userEmail) {
          await sendOTPEmail(userEmail, generatedOTP);
          alert("ESERKON Özgeçmiş erişim onay kodunuz e-posta adresinize gönderilmiştir.\n\nLütfen e-posta kutunuzu kontrol ediniz.");
        } else {
          alert("ESERKON Özgeçmiş erişim talebiniz alınmıştır.\n\nDeğerlendirme sonucunda onay adresi e-posta adresinize gönderilecektir.");
        }

        eserkonForm.submit();
      });
    }
  }

  // ------------------------------------------------------------
  // B. S. UYMAZ PORTAL SİSTEMİ (s-uymaz.org.tr veya index.html)
  // ------------------------------------------------------------
  if (currentHost.includes('s-uymaz') || (!currentPath.includes('ozgecmis') && !currentHost.includes('eserkon'))) {
    const suymazOverlay = document.getElementById('siteAccessOverlay');
    const suymazMainContent = document.getElementById('mainSiteWrapper');
    const suymazForm = document.getElementById('suymazAccessForm');

    // Onay Linki Kontrolü
    if (accessStatus === 'approved') {
      if (suymazOverlay) suymazOverlay.style.display = 'none';
      if (suymazMainContent) suymazMainContent.style.display = 'block';
      localStorage.setItem('suymaz_access', 'approved');
    } else if (localStorage.getItem('suymaz_access') === 'approved') {
      if (suymazOverlay) suymazOverlay.style.display = 'none';
      if (suymazMainContent) suymazMainContent.style.display = 'block';
    } else {
      if (suymazOverlay) suymazOverlay.style.display = 'flex';
      if (suymazMainContent) suymazMainContent.style.display = 'none';
    }

    // Form Gönderildiğinde Otomatik OTP Maili Gönder
    if (suymazForm) {
      suymazForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const emailInput = suymazForm.querySelector('input[type="email"]');
        const userEmail = emailInput ? emailInput.value : null;

        const generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();

        if (userEmail) {
          await sendOTPEmail(userEmail, generatedOTP);
          alert("S. UYMAZ Web Portalı erişim onay kodunuz e-posta adresinize gönderilmiştir.\n\nLütfen e-posta kutunuzu kontrol ediniz.");
        } else {
          alert("S. UYMAZ Web Portalı erişim talebiniz alınmıştır.\n\nDeğerlendirme sonucunda onay adresi e-posta adresinize gönderilecektir.");
        }

        suymazForm.submit();
      });
    }
  }
});

// ------------------------------------------------------------
// C. GÜVENLİ OTURUM KAPATMA FONKSİYONLARI
// ------------------------------------------------------------
function eserkonCikisYap() {
  localStorage.removeItem('eserkon_access');
  window.location.href = window.location.pathname;
}

function suymazCikisYap() {
  localStorage.removeItem('suymaz_access');
  window.location.href = window.location.pathname;
}
