/**
 * Sistem Simpan & Progres Pemain
 * Menyimpan secara lokal (instan & offline-safe) dan otomatis menyinkronkan
 * ke Cloud Firestore ketika pemain sudah login Firebase.
 */

import { TOTAL_CHAPTERS } from "../data/bibleCanon.js";
import { firebaseService } from "../services/firebaseService.js";

const STORAGE_KEY = "bwa_player_save_v1";

export function createDefaultSave() {
  return {
    displayName: "Penjelajah",
    xp: 0,
    level: 1,
    currentLocation: "eden",
    position: { x: 0, y: 0.1, z: -6 },
    discoveredLocations: ["eden"],
    completedMissions: [],
    completedObjectives: {}, // missionId: [objectiveId, ...]
    readChapters: [], // ["GEN:1", ...]
    bookmarks: [], // [{ key, label, note, createdAt }]
    readingHistory: [], // [{ key, label, timestamp }]
    achievements: [],
    inventory: [
      { id: "scroll_guide", name: "Gulungan Peta Kronologis", desc: "Panduan 13 era Alkitab dari Kejadian sampai Wahyu." }
    ],
    settings: {
      quality: "medium", // low | medium | high
      audioEnabled: true,
      volume: 0.45,
      cameraSensitivity: 1.0,
      dayTime: 0.38 // 0..1 siklus siang/malam
    },
    updatedAtClient: Date.now()
  };
}

class SaveManager {
  constructor() {
    this.data = this.loadLocal();
    this._syncTimer = null;
    this._listeners = new Set();
  }

  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit() {
    for (const fn of this._listeners) fn(this.data);
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...createDefaultSave(), ...JSON.parse(raw) };
      }
    } catch (err) {
      console.warn("Gagal memuat save lokal:", err);
    }
    return createDefaultSave();
  }

  saveLocal() {
    this.data.updatedAtClient = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (err) {
      console.warn("Gagal menyimpan progres lokal:", err);
    }
    this._emit();
    this.scheduleCloudSync();
  }

  scheduleCloudSync() {
    if (firebaseService.status !== "ready" || !firebaseService.user) return;
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      firebaseService
        .savePlayerProgress(firebaseService.user.uid, this.data)
        .catch((err) => console.warn("Sinkronisasi cloud tertunda:", err?.message || err));
    }, 900);
  }

  async pullFromCloud() {
    if (firebaseService.status !== "ready" || !firebaseService.user) return false;
    try {
      const remote = await firebaseService.loadPlayerProgress(firebaseService.user.uid);
      if (remote && (remote.updatedAtClient || 0) > (this.data.updatedAtClient || 0)) {
        this.data = { ...createDefaultSave(), ...remote };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        this._emit();
        return true;
      }
    } catch (err) {
      console.warn("Gagal mengambil save cloud:", err?.message || err);
    }
    return false;
  }


  exportJson() {
    return JSON.stringify(
      {
        app: "biblical-world-adventure",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: this.data
      },
      null,
      2
    );
  }

  importJson(rawJson) {
    const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
    if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object") {
      throw new Error("Format berkas cadangan progres tidak valid.");
    }
    const merged = { ...createDefaultSave(), ...parsed.data };
    if (!Array.isArray(merged.discoveredLocations)) merged.discoveredLocations = ["eden"];
    if (!Array.isArray(merged.completedMissions)) merged.completedMissions = [];
    if (!Array.isArray(merged.readChapters)) merged.readChapters = [];
    if (!Array.isArray(merged.bookmarks)) merged.bookmarks = [];
    if (!Array.isArray(merged.achievements)) merged.achievements = [];
    this.data = merged;
    this.saveLocal();
    return true;
  }

  reset() {
    this.data = createDefaultSave();
    this.saveLocal();
  }

  addXp(amount) {
    this.data.xp += Math.max(0, Math.round(amount));
    const newLevel = Math.floor(this.data.xp / 250) + 1;
    const leveledUp = newLevel > this.data.level;
    this.data.level = newLevel;
    this.checkAchievements();
    this.saveLocal();
    return { xp: this.data.xp, level: this.data.level, leveledUp };
  }

  discoverLocation(locationId) {
    this.data.currentLocation = locationId;
    if (!this.data.discoveredLocations.includes(locationId)) {
      this.data.discoveredLocations.push(locationId);
      this.addXp(40);
      return true;
    }
    this.saveLocal();
    return false;
  }

  completeObjective(missionId, objectiveId) {
    if (!this.data.completedObjectives[missionId]) {
      this.data.completedObjectives[missionId] = [];
    }
    if (!this.data.completedObjectives[missionId].includes(objectiveId)) {
      this.data.completedObjectives[missionId].push(objectiveId);
      this.addXp(25);
      return true;
    }
    return false;
  }

  completeMission(missionId, xpReward = 150) {
    if (!this.data.completedMissions.includes(missionId)) {
      this.data.completedMissions.push(missionId);
      this.addXp(xpReward);
      return true;
    }
    return false;
  }

  markChapterRead(bookId, chapter, label) {
    const key = `${bookId}:${chapter}`;
    if (!this.data.readChapters.includes(key)) {
      this.data.readChapters.push(key);
      this.addXp(15);
    }
    this.data.readingHistory = [
      { key, label, timestamp: Date.now() },
      ...this.data.readingHistory.filter((h) => h.key !== key)
    ].slice(0, 40);
    this.saveLocal();
  }

  toggleBookmark(bookId, chapter, label) {
    const key = `${bookId}:${chapter}`;
    const idx = this.data.bookmarks.findIndex((b) => b.key === key);
    if (idx >= 0) {
      this.data.bookmarks.splice(idx, 1);
      this.saveLocal();
      return false;
    }
    this.data.bookmarks.unshift({ key, label, createdAt: Date.now() });
    this.saveLocal();
    return true;
  }

  isBookmarked(bookId, chapter) {
    return this.data.bookmarks.some((b) => b.key === `${bookId}:${chapter}`);
  }

  getGlobalBibleProgressPercent() {
    return Math.min(100, (this.data.readChapters.length / TOTAL_CHAPTERS) * 100);
  }

  checkAchievements() {
    const grant = (id, title) => {
      if (!this.data.achievements.some((a) => a.id === id)) {
        this.data.achievements.push({ id, title, unlockedAt: Date.now() });
      }
    };
    if (this.data.discoveredLocations.length >= 1) grant("first_step", "Langkah Pertama di Eden");
    if (this.data.discoveredLocations.length >= 5) grant("explorer_5", "Penjelajah Lintas Zaman");
    if (this.data.discoveredLocations.length >= 15) grant("pilgrim_15", "Peziarah Dua Perjanjian");
    if (this.data.readChapters.length >= 1) grant("reader_1", "Pembaca Pertama");
    if (this.data.completedMissions.length >= 1) grant("quest_1", "Misi Perdana Selesai");
    if (this.data.completedMissions.length >= 13) grant("canon_master", "Penjelajah Kejadian sampai Wahyu");
  }
}

export const saveManager = new SaveManager();
