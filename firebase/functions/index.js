// Fairways Tycoon: sends a phone notification for every new inbox item.
// No keys or passwords live here: Cloud Functions run with the project's own built-in credentials.
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();

const KIND = { challenge: 'chal', result: 'chal', declined: 'chal', friend: 'friends', friendOk: 'friends', played: 'course', record: 'course' };
const TITLE = { chal: 'Fairways Tycoon · Match', friends: 'Fairways Tycoon · Friends', course: 'Fairways Tycoon · Your course' };

exports.pushInbox = onDocumentCreated('inbox/{uid}/items/{id}', async (event) => {
  const item = event.data && event.data.data();
  if (!item) return;
  const ref = getFirestore().doc(`private/${event.params.uid}`);
  const snap = await ref.get();
  if (!snap.exists) return;
  const { tokens = [], prefs = {} } = snap.data();
  if (!tokens.length) return;
  const kind = KIND[item.type] || 'other';
  if (prefs[kind] === false) return;

  const res = await getMessaging().sendEachForMulticast({
    tokens,
    data: { title: TITLE[kind] || 'Fairways Tycoon', body: String(item.text || '').slice(0, 200), type: String(item.type || ''), tag: kind },
    webpush: { headers: { Urgency: 'high', TTL: '86400' } },
  });

  // Forget phones that uninstalled the app or turned notifications off.
  const dead = [];
  res.responses.forEach((r, i) => {
    const code = r.error && r.error.code;
    if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token' || code === 'messaging/invalid-argument') dead.push(tokens[i]);
  });
  if (dead.length) await ref.update({ tokens: FieldValue.arrayRemove(...dead) });
});
