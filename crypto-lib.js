// REJAUL API Pro — encrypted data link crypto (Node built-in only, no deps)
// Data file on GitHub is AES-256-GCM encrypted. Password derives a key (PBKDF2)
// that unwraps the data key. Without the password the link is only unreadable code.
const crypto = require('crypto');
const ITER = 210000;
const b64 = b => Buffer.from(b).toString('base64');
const unb64 = s => Buffer.from(s, 'base64');
function encWith(key, plainBuf) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(plainBuf), c.final()]);
  return { iv: b64(iv), tag: b64(c.getAuthTag()), data: b64(ct) };
}
function decWith(key, e) {
  const d = crypto.createDecipheriv('aes-256-gcm', key, unb64(e.iv));
  d.setAuthTag(unb64(e.tag));
  return Buffer.concat([d.update(unb64(e.data)), d.final()]); // throws on wrong password
}
function kek(password, salt) { return crypto.pbkdf2Sync(password, salt, ITER, 32, 'sha256'); }
// plainObj -> {dataFile, keysFile}; users = [{id, password}]
function publish(plainObj, users) {
  const dek = crypto.randomBytes(32);
  const enc = encWith(dek, Buffer.from(JSON.stringify(plainObj)));
  const dataFile = { v: 1, alg: 'AES-256-GCM', note: 'REJAUL API Pro encrypted data. Password required - link alone gives no data.',
    updated: new Date().toISOString(), iv: enc.iv, tag: enc.tag, data: enc.data };
  const keys = {};
  for (const u of users) {
    const salt = crypto.randomBytes(16);
    const w = encWith(kek(u.password, salt), dek);
    keys[u.id] = { salt: b64(salt), iv: w.iv, tag: w.tag, wrapped: w.data };
  }
  return { dataFile, keysFile: { v: 1, iter: ITER, users: keys } };
}
// Try password against every wrapped key; returns decrypted object or throws.
function unlock(dataFile, keysFile, password) {
  for (const id of Object.keys(keysFile.users || {})) {
    const e = keysFile.users[id];
    try {
      const dek = decWith(kek(password, unb64(e.salt)), { iv: e.iv, tag: e.tag, data: e.wrapped });
      return JSON.parse(decWith(dek, dataFile).toString());
    } catch (_) { /* wrong password for this user, try next */ }
  }
  throw new Error('Wrong password / ভুল password');
}

// Per-user: each user gets own file users/<ID>.json + own password.
// Revoke one user = delete only their file. Other users unaffected.
function publishPerUser(plainObj, users) {
  const files = {};
  for (const u of users) {
    const salt = crypto.randomBytes(16);
    const enc = encWith(kek(u.password, salt), Buffer.from(JSON.stringify(plainObj)));
    files['users/' + u.id + '.json'] = { v: 2, alg: 'AES-256-GCM', id: u.id,
      note: 'REJAUL API Pro - your personal encrypted data. Your password required.',
      updated: new Date().toISOString(), iter: ITER, salt: b64(salt),
      iv: enc.iv, tag: enc.tag, data: enc.data };
  }
  return files;
}
function unlockUser(userFile, password) {
  try {
    return JSON.parse(decWith(kek(password, unb64(userFile.salt)), userFile).toString());
  } catch (_) { throw new Error('Wrong password / ভুল password'); }
}
module.exports = { publish, unlock, publishPerUser, unlockUser };
