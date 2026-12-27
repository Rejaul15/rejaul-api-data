const { publish, unlock, publishPerUser, unlockUser } = require('./crypto-lib');
const plain = { ok: true, market: 'EURUSD_OTC', candles: [{ time: 1, open: 1, high: 2, low: 0.5, close: 1.5 }] };
const { dataFile, keysFile } = publish(plain, [{ id: 'RAP-TEST', password: 'sothik-password-123' }]);
console.assert(!JSON.stringify(dataFile).includes('EURUSD'), 'plaintext leaked!');
console.assert(unlock(dataFile, keysFile, 'sothik-password-123').market === 'EURUSD_OTC');
let threw = false; try { unlock(dataFile, keysFile, 'bhul-password'); } catch (e) { threw = true; }
console.assert(threw, 'wrong password must fail');
console.log('TEST PASS: encrypted, right password unlocks, wrong password fails');

const files = publishPerUser(plain, [{id:'RAP-AAAA-1111-2222',password:'pw-one-123456'},{id:'RAP-BBBB-3333-4444',password:'pw-two-123456'}]);
console.assert(files['users/RAP-AAAA-1111-2222.json'] && files['users/RAP-BBBB-3333-4444.json'], 'per-user files');
console.assert(unlockUser(files['users/RAP-AAAA-1111-2222.json'],'pw-one-123456').market==='EURUSD_OTC');
let threw2=false; try{unlockUser(files['users/RAP-AAAA-1111-2222.json'],'pw-two-123456')}catch(e){threw2=true}
console.assert(threw2,'other user password must not open this link');
console.log('TEST PASS: per-user link + per-user password, cross-password fails');
