(function() {
  window.addEventListener('load', function() {
    setTimeout(async function() {
      // Botları engelle
      if (navigator.userAgent.match(/bot|crawl|spider|slurp|facebook/i)) return;
      
      // Aynı oturumda sayfalar arası gezinirken her sayfada tekrar mail atıp kutuyu doldurmasın
      if (sessionStorage.getItem('visited')) return;
      sessionStorage.setItem('visited', 'true');

      try {
        // ip-api.com üzerinden doğru konum çekme
        const ipRes = await fetch('https://ip-api.com/json/?lang=tr');
        const ipData = await ipRes.json();

        // Cihaz tespiti
        const ua = navigator.userAgent;
        let device = "Masaüstü (PC)";
        if (/Mobi|Android|iPhone|iPad/i.test(ua)) {
          device = /iPad|Tablet/i.test(ua) ? "Tablet" : "Mobil (" + (navigator.platform || "Telefon") + ")";
        }

        const visitorData = {
          sayfa: window.location.pathname || 'Ana Sayfa',
          sehir: ipData.city || 'Bilinmiyor',
          ulke: ipData.country || 'Bilinmiyor',
          ip: ipData.query || 'Bilinmiyor',
          cihaz: device,
          tarih: new Date().toLocaleString('tr-TR')
        };

        // Formspree bildirimi
        fetch('https://formspree.io/f/xjyvwbjy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(visitorData)
        });
      } catch (e) {}
    }, 2000);
  });
})();
