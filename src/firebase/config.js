
import { initializeApp, getApp, getApps } from 'firebase/app';

import { getFirestore } from 'firebase/firestore';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAn7jBZv7QwpQVM48UBOsMf8_xTY6FX25s',
  authDomain: 'guestmanagmentsystem.firebaseapp.com',
  projectId: 'guestmanagmentsystem',
  storageBucket: 'guestmanagmentsystem.firebasestorage.app',
  messagingSenderId: '971751282853',
  appId: '1:971751282853:web:74ac27d7b60a9fdecad54c',
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export const db = getFirestore(app);


let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {

  auth = getAuth(app);
}

export { auth };

export default app;
