import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace this with your actual Firebase config
// Go to Firebase Console -> Project Settings -> General -> Web Apps
const firebaseConfig = {
  apiKey: "AIzaSyA1K-UsIdnoTFEL8TAZMECG_vA-RCGRO6c",
  authDomain: "ai-test-generator-10790.firebaseapp.com",
  projectId: "ai-test-generator-10790",
  storageBucket: "ai-test-generator-10790.firebasestorage.app",
  messagingSenderId: "309976839521",
  appId: "1:309976839521:web:ebc8c4fa519e6faaec4120",
  measurementId: "G-7D7JHE2K6X"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
