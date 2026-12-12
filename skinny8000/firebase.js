// ===================================
// IMPORTS FIREBASE SDK
// ===================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import {
    getFirestore, collection, addDoc, Timestamp, query,
    orderBy, onSnapshot, where, limit, getDocs,
    writeBatch, doc, getDoc, setDoc, deleteDoc,
    connectFirestoreEmulator, enableIndexedDbPersistence // <--- PERSISTENCE IMPORT
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";
import {
    getAuth, onAuthStateChanged, GoogleAuthProvider,
    signInWithPopup, signOut, OAuthProvider, signInWithRedirect, getRedirectResult,
    connectAuthEmulator, setPersistence, browserLocalPersistence // <--- PERSISTENCE AUTH
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";

// ===================================
// CONFIGURATION FIREBASE
// ===================================
const firebaseConfig = {
    apiKey: "AIzaSyD_KUmvd98Rjx1V9dQKQXsoeFYXKwNTNbM",
    authDomain: "skinny8000-c94d6.firebaseapp.com",
    projectId: "skinny8000-c94d6",
    storageBucket: "skinny8000-c94d6.firebasestorage.app",
    messagingSenderId: "184814121541",
    appId: "1:184814121541:web:b79d205ad19375684a292c",
    measurementId: "G-7D0K7QPEB0"
};

// ===================================
// INITIALISATION
// ===================================

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ===================================
// DÉTECTION ENVIRONNEMENT LOCAL (PRIORITAIRE)
// ===================================
if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    console.log("🛠️ Mode Local détecté : Connexion aux Émulateurs...");
    try {
        connectFirestoreEmulator(db, '127.0.0.1', 8081);
        connectAuthEmulator(auth, "http://127.0.0.1:9099");
    } catch (e) {
        console.warn("Erreur connexion émulateur (déjà connecté ?)", e);
    }
}

// --- OFFLINE PERSISTENCE (APRÈS CONFIG EMULATEUR) ---
enableIndexedDbPersistence(db)
    .catch((err) => {
        if (err.code == 'failed-precondition') {
            console.warn('Persistence failed: Multiple tabs open');
        } else if (err.code == 'unimplemented') {
            console.warn('Persistence not supported by browser');
        }
    });

// ===================================
// EXPORT
// ===================================
export { db, auth, app };

export {
    collection, addDoc, Timestamp, query, orderBy,
    onSnapshot, where, limit, getDocs, writeBatch,
    doc, getDoc, setDoc, deleteDoc, onAuthStateChanged,
    GoogleAuthProvider, signInWithPopup, signOut,
    OAuthProvider, signInWithRedirect, getRedirectResult,
    setPersistence, browserLocalPersistence
};