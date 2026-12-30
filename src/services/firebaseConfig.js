/**
 * Konfigurasi Firebase (Cloud Firestore, Realtime Database, Authentication)
 *
 * PENTING:
 * Hanya berisi konfigurasi Web App publik dari Firebase Console proyek `dunia-alkitab`.
 * Jangan pernah menaruh kunci privat/admin (service account) di kode frontend.
 */

const OVERRIDE_KEY = "bwa_firebase_config_override_v1";

export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBNlRBjyPFaWWapS0dqXYntVOuqiijf9NY",
  authDomain: "dunia-alkitab.firebaseapp.com",
  databaseURL: "https://dunia-alkitab-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dunia-alkitab",
  storageBucket: "dunia-alkitab.firebasestorage.app",
  messagingSenderId: "940874521768",
  appId: "1:940874521768:web:404beac9e1dc5fa33b369d"
};

export function getFirebaseConfig() {
  try {
    const raw = localStorage.getItem(OVERRIDE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.apiKey && parsed?.projectId && parsed?.databaseURL) {
        return parsed;
      }
    }
  } catch {
    // abaikan error parsing
  }
  return DEFAULT_FIREBASE_CONFIG;
}

export function isFirebaseConfigured(cfg = getFirebaseConfig()) {
  return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.databaseURL);
}

export function saveFirebaseConfigOverride(cfg) {
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify(cfg));
}

export function clearFirebaseConfigOverride() {
  localStorage.removeItem(OVERRIDE_KEY);
}
