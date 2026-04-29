// ========== FIREBASE CONFIG ==========
const firebaseConfig = {
  apiKey: "AIzaSyCDgFRuAP7Mgyl8ztYDVZZGHjENuJKfC-0",
  authDomain: "doandammay.firebaseapp.com",
  projectId: "doandammay",
  storageBucket: "doandammay.firebasestorage.app",
  messagingSenderId: "103842938675",
  appId: "1:103842938675:web:3f3353abb67dd404860846",
  measurementId: "G-ZCDDQKTXLR"
};

// Khởi tạo Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();


const CUSTOM_LOGO = "logo.png";