const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');

initializeApp({
  databaseURL: 'https://eserkon-sekreter-paneli-default-rtdb.europe-west1.firebasedatabase.app'
});

const REGION = 'europe-west1';

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

// Public visitor form: writes through trusted server code, not public database rules.
exports.submitAccessRequest = onCall({ region: REGION, maxInstances: 10 }, async (request) => {
  const fullName = cleanText(request.data?.fullName, 120);
  const email = cleanText(request.data?.email, 254).toLowerCase();
  const phone = cleanText(request.data?.phone, 40);

  if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 5) {
    throw new HttpsError('invalid-argument', 'Ad soyad, geçerli e-posta ve telefon bilgilerini kontrol edin.');
  }

  const now = Date.now();
  const ref = getDatabase().ref('requests').push();
  await ref.set({
    fullName,
    email,
    phone,
    createdAt: new Date(now).toISOString(),
    timestamp: now,
    status: 'pending',
    approved: false,
    sent: false,
    source: 'ozgecmis-access-request'
  });

  return { success: true, requestId: ref.key };
});

// Validates and atomically burns a six-digit code so it cannot be reused.
exports.consumeOneTimeCode = onCall({ region: REGION, maxInstances: 10 }, async (request) => {
  const code = cleanText(request.data?.code, 6);
  if (!/^\d{6}$/.test(code)) return { success: false };

  const tokenRef = getDatabase().ref(`one_time_tokens/${code}`);
  let accepted = false;

  const result = await tokenRef.transaction((token) => {
    if (!token || token.approved !== true || token.isUsed === true) return;
    const expiry = Number(token.expiresAt || 0);
    if (!expiry || expiry < Date.now()) return;
    accepted = true;
    return { ...token, isUsed: true, usedAt: Date.now() };
  }, undefined, false);

  if (!result.committed || !accepted) return { success: false };
  return { success: true };
});
