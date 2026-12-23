import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth, signInAnonymously } from 'firebase/auth';

// The Firebase web config is not a secret: it ships inside the app, and access is
// controlled by firestore.rules / storage.rules. EXPO_PUBLIC_* vars in .env can override it.
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyD53vcv44X4pu1EJMnECtnVoTBjodxd5G4',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'dumb-tough.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'dumb-tough',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'dumb-tough.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '529327556114',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:529327556114:web:498cc5568df520edda3acb',
};

export const app = getApps()[0] ?? initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

let signingIn: Promise<unknown> | null = null;
/** Anonymous sign-in so Firestore/Storage rules can require request.auth. */
export function ensureSignedIn() {
  if (auth.currentUser) return Promise.resolve();
  signingIn ??= signInAnonymously(auth).catch((e) => {
    signingIn = null;
    throw e;
  });
  return signingIn;
}
