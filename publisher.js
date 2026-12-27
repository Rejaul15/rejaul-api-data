// OWNER ONLY: node publisher.js plain.json users.local.json
// Writes one encrypted file per user: users/<ID>.json (own link + own password).
// Revoke: remove user, re-publish, delete their file from GitHub.
const fs = require('fs'); const path = require('path');
const { publishPerUser } = require('./crypto-lib');
const plain = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const users = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const files = publishPerUser(plain, users);
fs.mkdirSync(path.join(__dirname, 'users'), { recursive: true });
for (const [rel, content] of Object.entries(files))
  fs.writeFileSync(path.join(__dirname, rel), JSON.stringify(content));
console.log('published', Object.keys(files).length, 'per-user encrypted file(s)');
