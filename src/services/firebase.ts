import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import Constants from 'expo-constants';

// Expect firebase config under expo extra
// Add to app.json/app.config.js under expo.extra.firebase
const extra = (Constants as any).expoConfig?.extra || (Constants as any).manifest?.extra || {};
const firebaseConfig = extra.firebase || {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Firebase v11 uses IndexedDB persistence by default in web environments
// For Expo/React Native web, this provides persistent auth state
export const auth = getAuth(app);
export const db = getFirestore(app);
