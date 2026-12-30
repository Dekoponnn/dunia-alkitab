/**
 * Layanan Firebase (Auth, Firestore, Realtime Database)
 * Menggunakan Firebase SDK v10 ES modules langsung dari CDN resmi gstatic.
 * Jika Firebase belum dikonfigurasi oleh pengguna, status dilaporkan secara jujur
 * sebagai "Belum Terkonfigurasi" — tidak pernah memalsukan status online.
 */

import { getFirebaseConfig, isFirebaseConfigured } from "./firebaseConfig.js";

const FIREBASE_VERSION = "10.12.5";
const BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

class FirebaseService {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null; // Firestore
    this.rtdb = null; // Realtime Database
    this.modules = null;
    this.user = null;
    this.status = "unconfigured"; // unconfigured | initializing | ready | error
    this.lastError = null;
    this._authListeners = new Set();
  }

  onAuthChange(fn) {
    this._authListeners.add(fn);
    fn(this.user);
    return () => this._authListeners.delete(fn);
  }

  _emitAuth() {
    for (const fn of this._authListeners) fn(this.user);
  }

  async init() {
    const cfg = getFirebaseConfig();
    if (!isFirebaseConfigured(cfg)) {
      this.status = "unconfigured";
      this.lastError = "Konfigurasi Firebase (apiKey, projectId, databaseURL) belum diisi.";
      return false;
    }

    if (this.status === "ready") return true;
    this.status = "initializing";

    try {
      const [appMod, authMod, fsMod, rtdbMod] = await Promise.all([
        import(`${BASE}/firebase-app.js`),
        import(`${BASE}/firebase-auth.js`),
        import(`${BASE}/firebase-firestore.js`),
        import(`${BASE}/firebase-database.js`)
      ]);

      this.modules = { appMod, authMod, fsMod, rtdbMod };
      this.app = appMod.initializeApp(cfg);
      this.auth = authMod.getAuth(this.app);
      this.db = fsMod.getFirestore(this.app);
      this.rtdb = rtdbMod.getDatabase(this.app);

      authMod.onAuthStateChanged(this.auth, (user) => {
        this.user = user || null;
        this._emitAuth();
      });

      this.status = "ready";
      this.lastError = null;
      return true;
    } catch (err) {
      this.status = "error";
      this.lastError = err?.message || String(err);
      console.error("Gagal menginisialisasi Firebase:", err);
      return false;
    }
  }

  ensureReady() {
    if (this.status !== "ready") {
      throw new Error(this.lastError || "Firebase belum siap. Lengkapi konfigurasi Firebase terlebih dahulu.");
    }
  }

  async registerEmail(email, password, displayName) {
    this.ensureReady();
    const { authMod } = this.modules;
    const cred = await authMod.createUserWithEmailAndPassword(this.auth, email, password);
    if (displayName) {
      await authMod.updateProfile(cred.user, { displayName: displayName.trim() });
    }
    this.user = cred.user;
    this._emitAuth();
    return cred.user;
  }

  async loginEmail(email, password) {
    this.ensureReady();
    const { authMod } = this.modules;
    const cred = await authMod.signInWithEmailAndPassword(this.auth, email, password);
    this.user = cred.user;
    this._emitAuth();
    return cred.user;
  }

  async loginAnonymous() {
    this.ensureReady();
    const { authMod } = this.modules;
    const cred = await authMod.signInAnonymously(this.auth);
    this.user = cred.user;
    this._emitAuth();
    return cred.user;
  }

  async logout() {
    if (!this.auth || !this.modules) return;
    await this.modules.authMod.signOut(this.auth);
    this.user = null;
    this._emitAuth();
  }

  async savePlayerProgress(uid, data) {
    this.ensureReady();
    const { fsMod } = this.modules;
    const ref = fsMod.doc(this.db, "players", uid);
    await fsMod.setDoc(
      ref,
      {
        ...data,
        updatedAt: fsMod.serverTimestamp()
      },
      { merge: true }
    );
  }

  async loadPlayerProgress(uid) {
    this.ensureReady();
    const { fsMod } = this.modules;
    const ref = fsMod.doc(this.db, "players", uid);
    const snap = await fsMod.getDoc(ref);
    return snap.exists() ? snap.data() : null;
  }

  async loadBibleMeta() {
    this.ensureReady();
    const { fsMod } = this.modules;
    const snap = await fsMod.getDoc(fsMod.doc(this.db, "bible_meta", "summary"));
    return snap.exists() ? snap.data() : null;
  }

  async loadBibleChapter(bookId, chapterNum) {
    this.ensureReady();
    const { fsMod } = this.modules;
    const ref = fsMod.doc(this.db, "bible_verses", String(bookId).toUpperCase(), "chapters", String(chapterNum));
    const snap = await fsMod.getDoc(ref);
    return snap.exists() ? snap.data() : null;
  }
}

export const firebaseService = new FirebaseService();
