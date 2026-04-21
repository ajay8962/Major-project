import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function toArrayBufferFromFormValue(val) {
  // FormData can give us a string or a File object (Blob).
  if (typeof val === 'string') {
    // treat as base64 string
    return Buffer.from(val, 'base64');
  }
  // If it's a File/Blob-like object, read it as ArrayBuffer
  if (val && typeof val.arrayBuffer === 'function') {
    const ab = await val.arrayBuffer();
    return Buffer.from(ab);
  }
  return null;
}

export async function POST(req) {
  try {
    const form = await req.formData();

    const file = form.get('file'); // File object (ciphertext blob)
    const encryptedKeyVal = form.get('encryptedKey'); // base64 string or File/Blob
    const ivVal = form.get('iv'); // base64 string or File/Blob
    const origName = form.get('origName') || 'file';

    if (!file || !encryptedKeyVal || !ivVal) {
      console.error('Missing one of required fields', { file: !!file, encryptedKey: !!encryptedKeyVal, iv: !!ivVal });
      return NextResponse.json({ error: 'Missing fields: file, encryptedKey, or iv' }, { status: 400 });
    }

    // Convert encryptedKey and iv to Buffers robustly
    const encryptedKeyBuf = await toArrayBufferFromFormValue(encryptedKeyVal);
    const ivBuf = await toArrayBufferFromFormValue(ivVal);

    if (!encryptedKeyBuf || !ivBuf) {
      console.error('Failed to parse encryptedKey or iv', { encryptedKeyValType: typeof encryptedKeyVal, ivValType: typeof ivVal });
      return NextResponse.json({ error: 'Invalid encryptedKey or iv format' }, { status: 400 });
    }

    // Load server private key (make sure server_private.pem exists in project root)
    const privPath = path.resolve(process.cwd(), 'server_private.pem');
    let privPem;
    try {
      privPem = await fs.readFile(privPath, 'utf8');
    } catch (e) {
      console.error('Failed to read server_private.pem', e);
      return NextResponse.json({ error: 'Server private key not found on server (server_private.pem)' }, { status: 500 });
    }

    // Try RSA-OAEP decrypt - catch and log errors with more details
    let aesRaw;
    try {
      aesRaw = crypto.privateDecrypt(
        { key: privPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
        encryptedKeyBuf
      );
    } catch (rsaErr) {
      console.error('RSA privateDecrypt failed', {
        message: rsaErr?.message,
        encryptedKeyLength: encryptedKeyBuf?.length,
        encryptedKeySample: encryptedKeyBuf?.slice(0, 16).toString('hex'),
      });
      return NextResponse.json({ error: 'RSA decrypt failed: data does not meet requirements or key mismatch' }, { status: 400 });
    }

    // Read uploaded ciphertext
    const fileArrayBuffer = await file.arrayBuffer();
    const cipherBuf = Buffer.from(fileArrayBuffer);

    // WebCrypto's AES-GCM places the 16-byte auth tag at the end of the cipher buffer.
    if (cipherBuf.length < 16) {
      console.error('Ciphertext length < 16', { cipherLength: cipherBuf.length });
      return NextResponse.json({ error: 'Ciphertext too short' }, { status: 400 });
    }

    const authTag = cipherBuf.slice(cipherBuf.length - 16);
    const ciphertext = cipherBuf.slice(0, cipherBuf.length - 16);

    // ivBuf currently holds raw bytes if client sent base64 of iv; if ivBuf seems like ASCII base64 of IV,
    // we already handled that in toArrayBufferFromFormValue: if server got a base64 string, it's decoded to bytes.
    // Ensure iv buffer length is correct (should be 12 bytes for AES-GCM used here)
    const ivLen = ivBuf.length;
    if (ivLen !== 12) {
      console.warn('IV length unexpected (expected 12 bytes for AES-GCM):', { ivLen });
      // continue anyway, but note it.
    }

    // AES-GCM decrypt
    let decrypted;
    try {
      const decipher = crypto.createDecipheriv('aes-256-gcm', aesRaw, ivBuf);
      decipher.setAuthTag(authTag);
      decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    } catch (aesErr) {
      console.error('AES-GCM decrypt failed', {
        message: aesErr?.message,
        ciphertextLength: ciphertext.length,
        authTagSample: authTag?.slice(0, 8).toString('hex'),
        aesRawLength: aesRaw?.length,
        ivLen,
      });
      return NextResponse.json({ error: 'AES decrypt failed: authentication failed or wrong key/iv' }, { status: 400 });
    }

    // Save decrypted file (dev/test only)
    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    const outPath = path.join(uploadsDir, origName);
    await fs.writeFile(outPath, decrypted);

    const url = `/uploads/${encodeURIComponent(origName)}`;
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    console.error('Unexpected upload error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}