// scripts/decrypt-test.js
const fs = require('fs');
const crypto = require('crypto');

if (process.argv.length < 5) {
  console.log('Usage: node decrypt-test.js <encryptedAesKey_base64> <cipher_base64> <iv_base64>');
  process.exit(1);
}

const [ , , encryptedAesKey_b64, cipher_b64, iv_b64 ] = process.argv;
const privPem = fs.readFileSync('./server_private.pem', 'utf8');
const encryptedAesKey = Buffer.from(encryptedAesKey_b64, 'base64');
const aesRaw = crypto.privateDecrypt(
  { key: privPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
  encryptedAesKey
);

const cipher = Buffer.from(cipher_b64, 'base64');
// split tag (last 16 bytes)
const tag = cipher.slice(cipher.length - 16);
const ciphertext = cipher.slice(0, cipher.length - 16);
const iv = Buffer.from(iv_b64, 'base64');

const decipher = crypto.createDecipheriv('aes-256-gcm', aesRaw, iv);
decipher.setAuthTag(tag);
let decrypted = decipher.update(ciphertext);
decrypted = Buffer.concat([decrypted, decipher.final()]);
console.log('Decrypted:', decrypted.toString('utf8'));