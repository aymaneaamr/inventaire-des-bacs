import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCiiGsuqUbQSJWLNBtHeMFfEmv7frMwwdA",
  authDomain: "inventaire-bacs.firebaseapp.com",
  projectId: "inventaire-bacs",
  storageBucket: "inventaire-bacs.firebasestorage.app",
  messagingSenderId: "993999055497",
  appId: "1:993999055497:web:8d7c02a1f04252844e7458",
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);
