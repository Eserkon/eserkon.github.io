/* ============================================================
   ESERKON & S. UYMAZ - MERKEZİ GİRİŞ VE DOĞRULAMA KONTROLÜ
   ============================================================ */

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

    // Form Gönderildiğinde
    if (eserkonForm) {
      eserkonForm.addEventListener('submit', function(e) {
        alert("ESERKON Özgeçmiş erişim talebiniz alınmıştır.\n\nDeğerlendirme sonucunda onay linki e-posta adresinize gönderilecektir.");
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

    // Form Gönderildiğinde
    if (suymazForm) {
      suymazForm.addEventListener('submit', function(e) {
        alert("S. UYMAZ Web Portalı erişim talebiniz alınmıştır.\n\nDeğerlendirme sonucunda onay linki e-posta adresinize gönderilecektir.");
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
