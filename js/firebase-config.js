/**
 * PAWMADE - Firebase Configuration
 * Firebase Authentication yapılandırması
 * 
 * ÖNEMLİ: Bu dosyadaki değerleri Firebase Console'dan aldığınız bilgilerle değiştirin!
 * 
 * Firebase Console Kurulum Adımları:
 * 1. https://console.firebase.google.com/ adresine gidin
 * 2. "Add Project" ile yeni proje oluşturun
 * 3. Authentication > Sign-in method > Google'ı aktifleştirin
 * 4. Project Settings > Your apps > Web app ekleyin
 * 5. Aşağıdaki config değerlerini kopyalayın
 */

// Firebase configuration - BU DEĞERLERİ FIREBASE CONSOLE'DAN ALIN
const firebaseConfig = {
    apiKey: "AIzaSyAqVdr846O1lsa8HSgP40itWJT7hyEqV90",
    authDomain: "pawmade-6b5c1.firebaseapp.com",
    projectId: "pawmade-6b5c1",
    storageBucket: "pawmade-6b5c1.firebasestorage.app",
    messagingSenderId: "308104512478",
    appId: "1:308104512478:web:7eb1a84a5931f56a9cd34f",
    measurementId: "G-XC868SW069"
};

// Firebase'i başlat
firebase.initializeApp(firebaseConfig);

// Auth instance'ını al
const auth = firebase.auth();

// Google Auth Provider
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Popup ayarları
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

console.log('Firebase initialized successfully');
