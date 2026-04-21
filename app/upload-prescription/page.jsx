'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// import { useAuth } from '@clerk/nextjs'; // optional, if you use Clerk
import Header from '../../components/book-appointment-component/header/page';
import Footer from '../../components/book-appointment-component/footer/page';
import {
  generateAESKey,
  exportAESKeyRaw,
  importPublicKeyFromPem,
  encryptWithAESGCM,
  fileToArrayBuffer,
  encryptAESKeyWithRSA,
} from '@/lib/crypto';

export default function CloudVaultUpload() {
  // const { isSignedIn } = useAuth ? useAuth() : { isSignedIn: true };
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  // optionally protect page with auth
  // useEffect(() => {
  //   if (typeof isSignedIn !== 'undefined' && !isSignedIn) router.push('/sign-in');
  // }, [isSignedIn, router]);

  async function uploadFile() {
    if (!file) return alert('Please select a file.');
    setLoading(true);

    try {
      // 1) fetch server public key PEM
      const pubRes = await fetch('/api/keys/public');
      if (!pubRes.ok) throw new Error('Cannot fetch server public key');
      const { publicKeyPem } = await pubRes.json();

      // 2) import server public key
      const serverPub = await importPublicKeyFromPem(publicKeyPem);

      // 3) generate ephemeral AES key and export raw
      const aesKey = await generateAESKey();
      const aesRawBase64 = await exportAESKeyRaw(aesKey);

      // 4) encrypt file with AES-GCM
      const fileAb = await fileToArrayBuffer(file);
      const { cipherBase64, ivBase64 } = await encryptWithAESGCM(aesKey, fileAb);

      // 5) encrypt AES key with server RSA public key
      const encryptedAesKey = await encryptAESKeyWithRSA(serverPub, aesRawBase64);

      // 6) prepare payload and upload
      const cipherBytes = Uint8Array.from(atob(cipherBase64), c => c.charCodeAt(0));
      const blob = new Blob([cipherBytes], { type: file.type });
      const form = new FormData();
      form.append('file', blob, file.name + '.enc');
      form.append('encryptedKey', encryptedAesKey);
      form.append('iv', ivBase64);
      form.append('origName', file.name);

      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(txt || `Upload failed with status ${res.status}`);
      }
      const data = await res.json();
      if (data.url) setUrl(data.url);
      else throw new Error(data.error || 'Upload failed');
    } catch (err) {
      console.error('Upload error:', err);
      alert(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-cover bg-center flex items-center justify-center px-4" style={{ backgroundImage: "url('/im.jpeg')" }}>
        <div className="bg-white bg-opacity-90 backdrop-blur-md p-8 rounded-2xl shadow-lg w-full max-w-xl">
          <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">MediLink Secure Vault</h1>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} className="w-full mb-4 border rounded-lg p-2" />
          <button onClick={uploadFile} className="w-full bg-blue-600 text-white py-2 rounded-full" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload'}
          </button>
          {url && (
            <div className="mt-6 text-center">
              <p className="text-green-600 font-semibold">✅ Uploaded Successfully!</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline block mt-2">View File</a>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}