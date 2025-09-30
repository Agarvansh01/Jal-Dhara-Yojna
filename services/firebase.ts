

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// WARNING: PUBLIC DEMO CONFIGURATION
// This Firebase configuration is for demonstration purposes only.
// For your hackathon project or any real application, you MUST replace this
// with the configuration from your own Firebase project.
// For better security, use environment variables as described below.
const firebaseConfig = {
    apiKey: "AIzaSyD15KmqRwVVzpnFZJ6BaWLktcqqyDT_mBM",
    authDomain: "grahampanchayat.firebaseapp.com",
    projectId: "grahampanchayat",
    storageBucket: "grahampanchayat.firebasestorage.app",
    messagingSenderId: "708723430055",
    appId: "1:708723430055:web:972e16711bd30c96320182",
    measurementId: "G-LKXYP8ZZTP"
};


// IMPORTANT: Do not hardcode Firebase credentials in production.
// Create a .env.local file in your project root and add your Firebase config there.
// Example .env.local:
// VITE_API_KEY="AIza..."
// VITE_AUTH_DOMAIN="your-project.firebaseapp.com"
// ...etc.
// Then, you would use them like this: import.meta.env.VITE_API_KEY

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Enable offline persistence for a seamless, offline-first experience.
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      // This can happen if multiple tabs are open. Persistence is only enabled in one tab at a time.
      console.warn("Firestore persistence failed: Multiple tabs open?");
    } else if (err.code == 'unimplemented') {
      // The current browser does not support the required features.
      console.error("Firestore persistence is not available in this browser.");
    }
  });


const appId = firebaseConfig.projectId;
const BASE_PATH = `artifacts/${appId}/public/data`;

export { app, auth, db, BASE_PATH };