// Buyer client: node client.js <data-link> <password>
// Link alone = encrypted code. Password unlocks the candle JSON.
const { unlock, unlockUser } = require('./crypto-lib');
async function getData(link, password) {
  const dataFile = await (await fetch(link)).json();
  if (dataFile.v === 2) return unlockUser(dataFile, password); // per-user link
  const keysLink = link.replace(/data\.json.*$/, 'keys.json');
  const keysFile = await (await fetch(keysLink)).json();
  return unlock(dataFile, keysFile, password);
}
if (require.main === module) {
  getData(process.argv[2], process.argv[3])
    .then(d => console.log(JSON.stringify(d, null, 2)))
    .catch(e => { console.error(e.message); process.exit(1); });
}
module.exports = { getData };
