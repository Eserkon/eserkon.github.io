/* =========================================================
   ESERKON - Sekreter paneli kısayolu
   Site sayfalarının herhangi birinde Ctrl+Shift+Q (veya Alt+Shift+Q,
   Ctrl+Shift+E) tuşlarına basınca sekreter paneli tam ekran açılır.
   Aynı tuşlarla veya "Siteye Dön" düğmesiyle kapanır.
   Panele giriş için sekreterin e-posta ve şifresi gerekir.

   YENİ: Sekreter giriş yaptıktan sonra sayfa yenilense bile panel,
   "Güvenli Çıkış" yapılana (veya panel kapatılana) kadar kendiliğinden
   yeniden açılır.

   KURULUM: Bu dosyayı sitenize yükleyin ve sayfaların </body> etiketinden
   hemen önce şu satırı ekleyin:
       <script src="/eserkon-kisayol.js"></script>
   ========================================================= */
(function () {
  if (window.__eserkonPanelKisayol) return;
  window.__eserkonPanelKisayol = true;

  // Sekreter panelinin sitedeki adresi. Dosyayı farklı bir klasöre koyduysanız burayı değiştirin.
  var PANEL_URL = '/sekreter-paneli.html';
  // Panelin "açık" olduğunu hatırlayan anahtar (sekmeye özel, sekme kapanınca silinir)
  var FLAG = 'eserkon_panel_open';

  var box = null, oldOverflow = '';

  function clearFlag() {
    try { sessionStorage.removeItem(FLAG); } catch (e) {}
  }

  function openPanel() {
    if (box) return;
    box = document.createElement('div');
    box.id = 'eserkon-panel-kaplama';
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#06111e;';

    var frame = document.createElement('iframe');
    frame.src = PANEL_URL;
    frame.title = 'ESERKON Sekreter Paneli';
    frame.style.cssText = 'width:100%;height:100%;border:0;display:block;background:#06111e;';

    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '\u2715';
    x.title = 'Paneli kapat';
    x.style.cssText = 'position:absolute;top:6px;right:6px;z-index:2;width:28px;height:28px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:14px;line-height:28px;cursor:pointer;';
    x.onclick = closePanel;

    box.appendChild(frame);
    box.appendChild(x);
    document.body.appendChild(box);
    oldOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  }

  // Elle kapatılınca (X, Esc, kısayol, Siteye Dön) yenilemede tekrar açılmasın
  function closePanel() {
    clearFlag();
    if (!box) return;
    box.remove();
    box = null;
    document.documentElement.style.overflow = oldOverflow;
  }

  window.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var combo = (e.ctrlKey && e.shiftKey) || (e.altKey && e.shiftKey);
    if (combo && (e.code === 'KeyQ' || k === 'q' || e.code === 'KeyE' || k === 'e')) {
      e.preventDefault();
      box ? closePanel() : openPanel();
    } else if (e.key === 'Escape' && box) {
      closePanel();
    }
  }, true);

  // Panelin içinden ("Siteye Dön" veya kısayol) gelen kapatma isteği
  window.addEventListener('message', function (e) {
    if (e.origin === location.origin && e.data && e.data.eserkonPanel === 'close') closePanel();
  });

  // Sayfa yenilenince: sekreter girişliyse (panel işaret koymuşsa) paneli yeniden aç
  function restorePanel() {
    try {
      if (sessionStorage.getItem(FLAG) === '1') openPanel();
    } catch (e) {}
  }
  if (document.body) restorePanel();
  else document.addEventListener('DOMContentLoaded', restorePanel);
})();
