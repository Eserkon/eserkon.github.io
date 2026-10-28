/* =========================================================
   ESERKON - Brevo e-posta gönderim fonksiyonu (Vercel Serverless)
   Adres: POST /api/mail
   ========================================================= */
const DEFAULT_FIREBASE_API_KEY = 'AIzaSyDYWDjR8NCBd03BeuitXxoD8lKQEpp-1Vg';
const DEFAULT_SECRETARY = 'eserkon.yasam.merkezi@protonmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function withTimeout(url, options, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...options, signal: ctrl.signal }); }
  finally { clearTimeout(t); }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Yalnızca POST isteği kabul edilir.' });
  }

  const env = process.env;
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) {
    return res.status(500).json({ error: 'Sunucu ayarı eksik: Vercel ortam değişkenlerine BREVO_API_KEY ve BREVO_SENDER_EMAIL eklenmeli.' });
  }

  // 1) Yetki: Firebase oturum anahtarı doğrulanır
  const header = String(req.headers.authorization || '');
  const idToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!idToken) return res.status(401).json({ error: 'Oturum anahtarı yok. Lütfen panele yeniden giriş yapın.' });

  let userEmail = '';
  try {
    const fbKey = env.FIREBASE_API_KEY || DEFAULT_FIREBASE_API_KEY;
    const r = await withTimeout(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(fbKey),
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) },
      10000
    );
    if (!r.ok) return res.status(401).json({ error: 'Oturum geçersiz veya süresi dolmuş. Lütfen yeniden giriş yapın.' });
    const d = await r.json();
    userEmail = String((d.users && d.users[0] && d.users[0].email) || '').toLowerCase();
  } catch (e) {
    return res.status(502).json({ error: 'Oturum doğrulanamadı (Firebase\'e ulaşılamadı).' });
  }
  const allowed = String(env.SECRETARY_EMAILS || DEFAULT_SECRETARY).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!userEmail || !allowed.includes(userEmail)) {
    return res.status(403).json({ error: 'Bu hesabın e-posta gönderme yetkisi yok.' });
  }

  // 2) İstek içeriği doğrulanır
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'Geçersiz istek içeriği.' });

  const to = String(b.to || '').trim();
  const name = String(b.name || '').trim().slice(0, 120);
  const subject = String(b.subject || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
  const html = String(b.html || '');
  const text = String(b.text || '');
  if (!EMAIL_RE.test(to) || to.length > 254) return res.status(400).json({ error: 'Alıcı e-posta adresi geçersiz.' });
  if (!subject) return res.status(400).json({ error: 'E-posta konusu boş olamaz.' });
  if (!html && !text) return res.status(400).json({ error: 'E-posta içeriği boş olamaz.' });
  if (html.length > 400000 || text.length > 150000) return res.status(413).json({ error: 'E-posta içeriği çok büyük.' });

  // 3) Brevo ile gönderim
  const senderName = env.BREVO_SENDER_NAME || 'ESERKON Yaşam Merkezi';
  const payload = {
    sender: { name: senderName, email: env.BREVO_SENDER_EMAIL },
    to: [name ? { email: to, name } : { email: to }],
    subject,
    htmlContent: html || undefined,
    textContent: text || undefined,
    replyTo: { email: env.BREVO_REPLY_TO || env.BREVO_SENDER_EMAIL, name: senderName }
  };

  try {
    const r = await withTimeout('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }, 15000);
    let d = {};
    try { d = await r.json(); } catch (e) {}
    if (r.ok) return res.status(200).json({ ok: true, messageId: d.messageId || '' });

    const msg = d.message || ('Brevo hata kodu ' + r.status);
    if (r.status === 401) return res.status(502).json({ error: 'Brevo API anahtarı geçersiz. Vercel\'deki BREVO_API_KEY değerini kontrol edin.' });
    if (r.status === 402 || r.status === 429) return res.status(r.status).json({ error: msg + ' (Brevo gönderim limitiniz dolmuş olabilir)' });
    if (r.status === 400) return res.status(400).json({ error: msg + ' (Gönderen adresinin Brevo\'da doğrulanmış olması gerekir)' });
    return res.status(502).json({ error: msg });
  } catch (e) {
    return res.status(502).json({ error: 'Brevo\'ya ulaşılamadı: ' + (e && e.name === 'AbortError' ? 'zaman aşımı' : (e && e.message) || 'bilinmeyen hata') });
  }
};
