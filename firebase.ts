import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

/**
 * Firebase configuration for FitChosen.
 * Credentials provided for project: fitchosen-11a8e
 */
const firebaseConfig = {
  apiKey: "AIzaSyCaPQuOOrZeBvrdeUNWADvcAF1j34x63ig",
  authDomain: "fitchosen-11a8e.firebaseapp.com",
  projectId: "fitchosen-11a8e",
  storageBucket: "fitchosen-11a8e.firebasestorage.app",
  messagingSenderId: "643886478607",
  appId: "1:643886478607:web:bcefc7a9d67834ee42fa7a",
  measurementId: "G-1FHGJ8WK4L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;