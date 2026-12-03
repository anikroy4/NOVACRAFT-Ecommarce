import { getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

export const isFirebaseStorageConfigured = Boolean(
  isFirebaseConfigured && firebaseConfig.storageBucket
);

let firebaseApp = null;
let firebaseAuth = null;
let firebaseStorage = null;

if (isFirebaseConfigured) {
  firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseAuth = getAuth(firebaseApp);
  if (firebaseConfig.storageBucket) {
    firebaseStorage = getStorage(firebaseApp);
  }
}

export { firebaseApp, firebaseAuth, firebaseStorage };

export async function signInWithFirebaseGooglePopup() {
  if (!firebaseAuth) {
    throw new Error(
      'Firebase is not configured yet. Add VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, and VITE_FIREBASE_PROJECT_ID in frontend/.env.'
    );
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(firebaseAuth, provider);
  const idToken = await result.user.getIdToken();

  return {
    idToken,
    profile: {
      uid: result.user.uid,
      email: result.user.email,
      name: result.user.displayName,
      avatar: result.user.photoURL,
    },
  };
}

export async function signOutFromFirebase() {
  if (firebaseAuth?.currentUser) {
    await signOut(firebaseAuth).catch(() => {});
  }
}

export function uploadProductImageToFirebase(file, onProgress) {
  return new Promise((resolve, reject) => {
    if (!firebaseStorage) {
      reject(
        new Error(
          'Firebase Storage is not configured. Add VITE_FIREBASE_STORAGE_BUCKET in frontend/.env to upload files directly.'
        )
      );
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(firebaseStorage, `products/${Date.now()}-${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
