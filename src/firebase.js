import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD0Inwjex2wzOrhOFKPrQ4RYbPPoUWaANM",
  authDomain: "chat-application-a1168.firebaseapp.com",
  projectId: "chat-application-a1168",
  storageBucket: "chat-application-a1168.firebasestorage.app",
  messagingSenderId: "446034959268",
  appId: "1:446034959268:web:8b11ff7d41231eb33fff31",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);
