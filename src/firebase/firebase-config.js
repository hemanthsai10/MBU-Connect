// src/firebase-config.js

// Import the functions you need from the SDKs
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBBJ1SuxBEh7Go0Zq8rcmU5J9omKL8YBUg",
  authDomain: "mbu-transport.firebaseapp.com",
  projectId: "mbu-transport",
  storageBucket: "mbu-transport.firebasestorage.app",
  messagingSenderId: "500888363837",
  appId: "1:500888363837:web:d292864fa57e449a2b1b54"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services so you can use them anywhere
export const auth = getAuth(app);       // Firebase Authentication
export const db = getFirestore(app);    // Firestore Database
