// AES-GCM + RSA-OAEP helpers using Web Crypto API (browser)
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
function pemToArrayBuffer(pem) {
  const b64 = pem.replace(/-----.*-----/g, '').replace(/\s+/g, '');
  return base64ToArrayBuffer(b64);
}

export async function importPublicKeyFromPem(pem) {
  const ab = pemToArrayBuffer(pem);
  return crypto.subtle.importKey(
    'spki',
    ab,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt']
  );
}

export async function generateAESKey() {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}
export async function exportAESKeyRaw(aesKey) {
  const raw = await crypto.subtle.exportKey('raw', aesKey);
  return arrayBufferToBase64(raw);
}
export async function importAESKeyRaw(base64Raw) {
  const ab = base64ToArrayBuffer(base64Raw);
  return crypto.subtle.importKey('raw', ab, 'AES-GCM', true, ['encrypt', 'decrypt']);
}

export async function encryptWithAESGCM(aesKey, dataArrayBuffer) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, dataArrayBuffer);
  return { cipherBase64: arrayBufferToBase64(cipherBuffer), ivBase64: arrayBufferToBase64(iv.buffer) };
}
export async function decryptWithAESGCM(aesKey, cipherBase64, ivBase64) {
  const cipher = base64ToArrayBuffer(cipherBase64);
  const iv = base64ToArrayBuffer(ivBase64);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(iv) }, aesKey, cipher);
  return plain; // ArrayBuffer
}

export async function encryptAESKeyWithRSA(publicKey, aesRawBase64) {
  const aesAb = base64ToArrayBuffer(aesRawBase64);
  const encrypted = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, aesAb);
  return arrayBufferToBase64(encrypted);
}

export function stringToArrayBuffer(str) {
  return textEncoder.encode(str).buffer;
}
export function arrayBufferToString(ab) {
  return textDecoder.decode(new Uint8Array(ab));
}
export async function fileToArrayBuffer(file) {
  return await file.arrayBuffer();
}