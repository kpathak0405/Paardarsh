/**
 * Firebase Client Configuration — Paardarsh
 *
 * Initializes Firebase App + Auth, manages global Navbar auth state,
 * and handles login-gated donation redirects.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXhhnbBRfmKpIh1q5Y-qBnbxSVn3ySNRE",
  authDomain: "paardarsh.firebaseapp.com",
  projectId: "paardarsh",
  storageBucket: "paardarsh.firebasestorage.app",
  messagingSenderId: "14577328560",
  appId: "1:14577328560:web:94c63874301101d4c77675"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Global Auth state variable
window.currentUser = null;

// Expose functions to global scope
window.firebaseAuth = auth;
window.googleProvider = googleProvider;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.signInWithPopup = signInWithPopup;
window.sendPasswordResetEmail = sendPasswordResetEmail;
window.onAuthStateChanged = onAuthStateChanged;
window.firebaseSignOut = signOut;

// Global Navbar Auth State Sync
onAuthStateChanged(auth, (user) => {
  window.currentUser = user;
  const loginBtn = document.getElementById('nav-login');
  if (loginBtn) {
    if (user) {
      loginBtn.textContent = 'Logout';
      loginBtn.href = '#';
      loginBtn.onclick = (e) => {
        e.preventDefault();
        signOut(auth).then(() => {
          localStorage.removeItem('paardarsh_role');
          localStorage.removeItem('paardarsh_pending_donation');
          window.location.href = 'index.html';
        });
      };
    } else {
      loginBtn.textContent = 'Login';
      loginBtn.href = 'login.html';
      loginBtn.onclick = null;
    }
  }
});

/**
 * Global helper to enforce authentication before donation
 */
window.requireAuthAndDonate = function (ngoNameOrCause) {
  if (!window.currentUser) {
    if (ngoNameOrCause) {
      localStorage.setItem('paardarsh_pending_donation', ngoNameOrCause);
      localStorage.setItem('paardarsh_return_url', window.location.href);
    }
    alert('Please log in first to complete your donation.');
    window.location.href = 'login.html';
    return false;
  }
  return true;
};

// Global click interceptor for header/page "Donate" buttons
document.addEventListener('click', (e) => {
  const ctaBtn = e.target.closest('#nav-cta, .page-cta-row .btn-primary');
  if (ctaBtn) {
    if (!window.currentUser) {
      e.preventDefault();
      localStorage.setItem('paardarsh_return_url', window.location.href);
      alert('Please log in first to complete your donation.');
      window.location.href = 'login.html';
    }
  }
});
