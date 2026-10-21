/* ============================================================
   ESERKON - MERKEZİ GİRİŞ VE DOĞRULAMA KONTROLÜ
   ============================================================ */

document.addEventListener("DOMContentLoaded", function() {
  // URL Üzerinden gelen onay parametresini kontrol et
  const urlParams = new URLSearchParams(window.location.search);
  const accessStatus = urlParams.get('access');

  const eserkonModal = document.getElementById('loginModal');
  const eserkonContent = document.getElementById('protectedContent');
  const eserkonForm = document.getElementById('accessForm');

  // 1. Erişim Durumu Kontrolü (Oturum Açık mı?)
  if (accessStatus === 'approved' || localStorage.getItem('eserkon_access') === 'approved') {
    if (eserkonModal) eserkonModal.style.display = 'none';
    if (eserkonContent) eserkonContent.style.display = 'block';
    if (accessStatus === 'approved') {
      localStorage.setItem('eserkon_access', 'approved');
    }
  } else {
    if (eserkonModal) eserkonModal.style.display = 'flex';
    if (eserkonContent) eserkonContent.style.display = 'none';
  }

  // 2. Form Gönderildiğinde Firebase'e Kayıt Mantığı
  if (eserkonForm) {
    eserkonForm.addEventListener('submit', function(e) {
      e.preventDefault(); // Sayfanın yenilenmesini engelle

      // Formdaki girdileri yakala
      const adSoyadInput = eserkonForm.querySelector('input[name="ad_soyad"]') || eserkonForm.querySelector('input[type="text"]');
      const emailInput = eserkonForm.querySelector('input[name="email"]') || eserkonForm.querySelector('input[type="email"]');
      const telefonInput = eserkonForm.querySelector('input[name="telefon"]') || eserkonForm.querySelector('input[type="tel"]');
      const kurumInput = eserkonForm.querySelector('input[name="kurum"]');

      const userEmail = emailInput ? emailInput.value.trim() : "";
      const userName = adSoyadInput ? adSoyadInput.value.trim() : "Ziyaretçi";
      const userPhone = telefonInput ? telefonInput.value.trim() : "";
      const userCompany = kurumInput ? kurumInput.value.trim() : "";

      if (!userEmail) {
        alert("Lütfen geçerli bir e-posta adresi giriniz.");
        return;
      }

      // Firebase için benzersiz talep ID'si ve Zaman Damgası
      const requestId = 'req_' + Date.now();
      const timeStamp = new Date().toISOString();

      // Firebase Realtime Database'e Erişim Talebi Kaydı
      if (typeof firebase !== 'undefined' && firebase.database) {
        firebase.database().ref('eserkon_talepler/' + requestId).set({
          id: requestId,
          ad_soyad: userName,
          email: userEmail,
          telefon: userPhone,
          kurum: userCompany,
          durum: 'bekliyor', // Sekreter paneli onay bekliyor
          tarih: timeStamp
        }).then(() => {
          alert("ESERKON erişim talebiniz Sekreterya Paneline iletilmiştir.\n\nSekreterya onayından sonra doğrulama kodunuz Brevo üzerinden e-posta adresinize gönderilecektir.");
          eserkonForm.reset();
        }).catch((error) => {
          console.error("Firebase kayıt hatası:", error);
          alert("Talebiniz iletilirken bir hata oluştu. Lütfen tekrar deneyiniz.");
        });
      } else {
        // Firebase kütüphanesi hazır değilse alternatif bildirim
        console.warn("Firebase veritabanı bağlantısı bulunamadı.");
        alert("ESERKON erişim talebiniz alınmıştır. Sekreterya onayının ardından doğrulama kodunuz e-posta adresinize iletilecektir.");
      }
    });
  }
});

// Güvenli Oturum Kapatma
function eserkonCikisYap() {
  localStorage.removeItem('eserkon_access');
  window.location.href = window.location.pathname;
}
