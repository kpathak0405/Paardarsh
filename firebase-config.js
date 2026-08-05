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
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";
import {
  getDatabase,
  ref as rtdbRef,
  push as rtdbPush,
  set as rtdbSet
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-database.js";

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
const db = getFirestore(app);
const rtdb = getDatabase(app);
const googleProvider = new GoogleAuthProvider();

// Global Auth & DB variables
window.currentUser = null;
window.firebaseAuth = auth;
window.firebaseDb = db;
window.firebaseRtdb = rtdb;
window.googleProvider = googleProvider;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.signInWithPopup = signInWithPopup;
window.sendPasswordResetEmail = sendPasswordResetEmail;
window.onAuthStateChanged = onAuthStateChanged;
window.firebaseSignOut = signOut;

/**
 * Global Transaction Logger — stores UI donations and on-chain expense logs in Firebase Database
 * Non-blocking: Will never interrupt Sepolia blockchain or payment UX
 */
window.saveTransactionToFirebase = async function (txData) {
  const payload = {
    ...txData,
    createdAt: new Date().toISOString(),
    userEmail: window.currentUser ? window.currentUser.email : 'anonymous'
  };

  console.log('[Firebase Database] Logging transaction:', payload);

  // 1. LocalStorage fallback backup
  try {
    const history = JSON.parse(localStorage.getItem('paardarsh_transactions') || '[]');
    history.unshift(payload);
    localStorage.setItem('paardarsh_transactions', JSON.stringify(history.slice(0, 100)));
  } catch (e) {
    console.warn('[Firebase] Local persistence warning:', e);
  }

  // 2. Firestore Collection Write
  let firestoreDone = false;
  try {
    const docRef = await addDoc(collection(db, 'transactions'), {
      ...payload,
      timestampField: serverTimestamp()
    });
    console.log('[Firebase Firestore] Transaction saved with ID:', docRef.id);
    firestoreDone = true;
  } catch (err) {
    console.warn('[Firebase Firestore] Note:', err.message);
  }

  // 3. Realtime Database Write
  try {
    const newRef = rtdbPush(rtdbRef(rtdb, 'transactions'));
    await rtdbSet(newRef, payload);
    console.log('[Firebase Realtime DB] Transaction saved to path transactions/');
  } catch (err) {
    if (!firestoreDone) {
      console.warn('[Firebase Realtime DB] Note:', err.message);
    }
  }

  return payload;
};

// Global Navbar Auth State Sync — keeps Login / Logout intact across all pages
function syncNavbarAuthUI(user) {
  window.currentUser = user;
  const loginBtns = document.querySelectorAll('#nav-login, .nav-pill--login');
  const isLoggedIn = user || localStorage.getItem('paardarsh_user_fullname') || localStorage.getItem('paardarsh_user_email');

  loginBtns.forEach(loginBtn => {
    if (isLoggedIn) {
      loginBtn.textContent = 'Logout';
      loginBtn.href = '#';
      loginBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.firebaseAuth && typeof window.firebaseSignOut === 'function') {
          window.firebaseSignOut(window.firebaseAuth).catch(() => {});
        }
        localStorage.removeItem('paardarsh_role');
        localStorage.removeItem('paardarsh_user_fullname');
        localStorage.removeItem('paardarsh_user_email');
        localStorage.removeItem('paardarsh_pending_donation');
        window.currentUser = null;
        window.location.href = 'index.html';
      };
    } else {
      loginBtn.textContent = 'Login';
      loginBtn.href = 'login.html';
      loginBtn.onclick = null;
    }
  });
}

onAuthStateChanged(auth, (user) => {
  syncNavbarAuthUI(user);
});

/**
 * Route-Based Donate Button Visibility
 * Hides header Donate button ONLY when user hits transparency.html,
 * ALWAYS displays it on all other pages.
 */
window.updateDonateButtonRouteVisibility = function () {
  const currentPath = window.location.pathname.toLowerCase();
  const isTransparencyPage = currentPath.endsWith('transparency.html') || window.location.href.toLowerCase().includes('transparency.html');
  const headerDonateBtns = document.querySelectorAll('#nav-cta, #nav .nav-pill:not(.nav-pill--login)');
  
  headerDonateBtns.forEach(btn => {
    if (isTransparencyPage) {
      btn.style.setProperty('display', 'none', 'important');
    } else {
      btn.style.setProperty('display', 'inline-flex', 'important');
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  syncNavbarAuthUI(auth.currentUser);
  window.updateDonateButtonRouteVisibility();
});

/**
 * Global Donate Button Click Interceptor:
 * If user is logged in:
 * - Header donate button (#nav-cta) ONLY on main page (index.html) scrolls down to #close section.
 * - ALL OTHER functional donate buttons across the website redirect straight to transparency.html.
 * If user is NOT logged in:
 * - Requires login before completing donation.
 */
document.addEventListener('click', (e) => {
  const donateBtn = e.target.closest('#nav-cta, .btn-donate-footer, #btn-footer-donate, .page-cta-row .btn-primary, .btn-pay, .ngo-list-item button');
  if (!donateBtn) return;

  const ngoCard = e.target.closest('.ngo-list-item, .ngo-info, .ngo-card');
  if (ngoCard) {
    const ngoNameEl = ngoCard.querySelector('.ngo-card__name, h3');
    if (ngoNameEl) {
      sessionStorage.setItem('paardarsh_card_ngo', ngoNameEl.textContent.trim());
    }
  } else {
    // Clear card NGO selection if donating via general buttons outside cards
    sessionStorage.removeItem('paardarsh_card_ngo');
  }

  const isLoggedIn = window.currentUser || localStorage.getItem('paardarsh_user_fullname') || localStorage.getItem('paardarsh_user_email');
  const currentPath = window.location.pathname.toLowerCase();
  const isMainPage = currentPath.endsWith('index.html') || currentPath === '/' || currentPath.endsWith('/') || currentPath.endsWith('\\index.html');
  const isHeaderNavCta = donateBtn.id === 'nav-cta' || donateBtn.matches('#nav-cta');

  if (isLoggedIn) {
    // Exception: Header donate button (#nav-cta) ON main page (index.html) scrolls down to main bigger donate button (#close)
    if (isHeaderNavCta && isMainPage) {
      e.preventDefault();
      const closeSection = document.getElementById('close');
      if (closeSection) {
        closeSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = 'index.html#close';
      }
      return;
    }

    // Every other functional donate button on the website redirects straight to transparency.html
    if (!currentPath.endsWith('transparency.html') && !window.location.href.toLowerCase().includes('transparency.html')) {
      e.preventDefault();
      window.location.href = 'transparency.html';
    }
  } else {
    // If not logged in, prompt login
    e.preventDefault();
    localStorage.setItem('paardarsh_return_url', window.location.href);
    alert('Please log in first to complete your donation.');
    window.location.href = 'login.html';
  }
});
