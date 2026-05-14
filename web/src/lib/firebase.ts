import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { appEnv } from "./env";

export const firebaseApp = appEnv
  ? initializeApp({
      apiKey: appEnv.VITE_FIREBASE_API_KEY,
      authDomain: appEnv.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: appEnv.VITE_FIREBASE_PROJECT_ID,
      storageBucket: appEnv.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: appEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: appEnv.VITE_FIREBASE_APP_ID,
      measurementId: appEnv.VITE_FIREBASE_MEASUREMENT_ID || undefined,
    })
  : null;

export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const functions =
  firebaseApp && appEnv
    ? getFunctions(firebaseApp, appEnv.VITE_FIREBASE_FUNCTIONS_REGION)
    : null;
