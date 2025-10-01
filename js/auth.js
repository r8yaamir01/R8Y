/* eslint-disable no-console */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithEmailAndPassword
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const errorBox = document.getElementById('error');
const googleBtn = document.getElementById('btn-google');
const facebookBtn = document.getElementById('btn-facebook');
const emailForm = document.getElementById('email-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

function showError(message) {
  if (errorBox) {
    errorBox.textContent = message || '';
  }
}

function redirectToHome() {
  window.location.href = 'index.html';
}

function isValidFirebaseConfig(config) {
  if (!config || typeof config !== 'object') return false;
  const required = ['apiKey', 'authDomain', 'projectId'];
  return required.every((k) => typeof config[k] === 'string' && config[k].length > 0);
}

const hasFirebaseConfig = isValidFirebaseConfig(window.FIREBASE_CONFIG);
let demoMode = !hasFirebaseConfig;

async function setupFirebaseIfAvailable() {
  if (!hasFirebaseConfig) return null;
  const app = getApps().length ? getApps()[0] : initializeApp(window.FIREBASE_CONFIG);
  const auth = getAuth(app);
  onAuthStateChanged(auth, (user) => {
    if (user) redirectToHome();
  });
  return auth;
}

function setupDemoPersistence() {
  const stored = localStorage.getItem('demoUser');
  if (stored) {
    redirectToHome();
  }
}

function bindHandlers(auth) {
  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      showError('');
      if (demoMode) {
        localStorage.setItem('demoUser', JSON.stringify({ provider: 'google', email: 'demo@gmail.com' }));
        redirectToHome();
        return;
      }
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (err) {
        console.error(err);
        showError(err.message || 'Google sign-in failed');
      }
    });
  }

  if (facebookBtn) {
    facebookBtn.addEventListener('click', async () => {
      showError('');
      if (demoMode) {
        localStorage.setItem('demoUser', JSON.stringify({ provider: 'facebook', email: 'demo@facebook.com' }));
        redirectToHome();
        return;
      }
      try {
        const provider = new FacebookAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (err) {
        console.error(err);
        showError(err.message || 'Facebook sign-in failed');
      }
    });
  }

  if (emailForm) {
    emailForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');
      const email = String(emailInput.value || '').trim();
      const password = String(passwordInput.value || '');

      if (demoMode) {
        if (!email || !email.includes('@') || password.length < 1) {
          showError('Enter a valid email and password');
          return;
        }
        localStorage.setItem('demoUser', JSON.stringify({ provider: 'email', email }));
        redirectToHome();
        return;
      }

      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err) {
        console.error(err);
        showError(err.message || 'Email sign-in failed');
      }
    });
  }
}

(async function init() {
  try {
    if (demoMode) {
      setupDemoPersistence();
    }
    const auth = await setupFirebaseIfAvailable();
    if (auth) demoMode = false;
    bindHandlers(auth);
  } catch (err) {
    console.error('Initialization error', err);
    showError('Failed to initialize authentication.');
  }
})();

