import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
// PENTING: Ganti dengan config Firebase Anda sendiri!
// Cara mendapatkan config:
// 1. Buka https://console.firebase.google.com/
// 2. Buat project baru atau pilih yang sudah ada
// 3. Klik "Web" (</>) untuk menambahkan app
// 4. Copy config yang diberikan dan paste di bawah ini

const firebaseConfig = {
  apiKey: "AIzaSyAqwio-V15uEGZ4f5mvt3WZ_nKiQyHsO-Q",
  authDomain: "list-to-do-a3ce0.firebaseapp.com",
  projectId: "list-to-do-a3ce0",
  storageBucket: "list-to-do-a3ce0.firebasestorage.app",
  messagingSenderId: "988542552668",
  appId: "1:988542552668:web:82ffeec4f81ab45e5b3499",
  measurementId: "G-9RFP5GZBGM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
