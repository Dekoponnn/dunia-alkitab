/**
 * Pengelola Multipemain Online Dua Pemain (Firebase Realtime Database)
 *
 * ATURAN KETAT:
 * - TIDAK PERNAH mensimulasikan pemain kedua.
 * - TIDAK PERNAH memalsukan status online.
 * - Hanya terhubung saat Firebase dikonfigurasi dan kedua pemain memakai
 *   perangkat/akun berbeda melalui internet.
 */

import { firebaseService } from "../services/firebaseService.js";
import { createCharacterRig } from "./characterController.js";

export class MultiplayerManager {
  constructor(scene) {
    this.scene = scene;
    this.roomCode = null;
    this.status = "offline"; // offline | connecting | connected | error
    this.remotePlayers = new Map(); // uid => { data, rig }
    this.lastSendAt = 0;
    this._unsubs = [];
    this._onStatusChange = () => {};
    this._onChatMessage = () => {};
    this._onCoopUpdate = () => {};
    this._onSharedMission = () => {};
  }

  setCallbacks({ onStatusChange, onChatMessage, onCoopUpdate, onSharedMission }) {
    if (onStatusChange) this._onStatusChange = onStatusChange;
    if (onChatMessage) this._onChatMessage = onChatMessage;
    if (onCoopUpdate) this._onCoopUpdate = onCoopUpdate;
    if (onSharedMission) this._onSharedMission = onSharedMission;
  }

  _emitStatus(msg = "") {
    this._onStatusChange({
      status: this.status,
      roomCode: this.roomCode,
      peerCount: this.remotePlayers.size,
      message: msg
    });
  }

  _generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  async _ensureAuth() {
    if (firebaseService.status !== "ready") {
      const ok = await firebaseService.init();
      if (!ok) {
        throw new Error(firebaseService.lastError || "Firebase belum dikonfigurasi.");
      }
    }
    if (!firebaseService.user) {
      await firebaseService.loginAnonymous();
    }
    return firebaseService.user;
  }

  async createRoom(displayName, initialLocation) {
    this.status = "connecting";
    this._emitStatus("Membuat ruang multipemain...");
    try {
      const user = await this._ensureAuth();
      const { rtdbMod } = firebaseService.modules;
      const code = this._generateRoomCode();
      const roomRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}`);

      await rtdbMod.set(roomRef, {
        createdAt: Date.now(),
        hostUid: user.uid,
        members: { [user.uid]: true },
        coop: { pad_a: false, pad_b: false }
      });

      await this._joinSubscriptions(code, user, displayName, initialLocation);
      return code;
    } catch (err) {
      this.status = "error";
      this._emitStatus(err?.message || "Gagal membuat ruang.");
      throw err;
    }
  }

  async joinRoom(rawCode, displayName, initialLocation) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (code.length !== 6) {
      throw new Error("Kode ruang harus terdiri dari 6 karakter.");
    }
    this.status = "connecting";
    this._emitStatus(`Menghubungkan ke ruang ${code}...`);
    try {
      const user = await this._ensureAuth();
      const { rtdbMod } = firebaseService.modules;
      const snap = await rtdbMod.get(rtdbMod.ref(firebaseService.rtdb, `rooms/${code}`));
      if (!snap.exists()) {
        throw new Error(`Ruang ${code} tidak ditemukan.`);
      }
      const data = snap.val();
      const members = data.members ? Object.keys(data.members) : [];
      if (!members.includes(user.uid) && members.length >= 2) {
        throw new Error(`Ruang ${code} sudah penuh (maksimal 2 pemain).`);
      }

      await rtdbMod.set(rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/members/${user.uid}`), true);
      await this._joinSubscriptions(code, user, displayName, initialLocation);
      return code;
    } catch (err) {
      this.status = "error";
      this._emitStatus(err?.message || "Gagal bergabung ke ruang.");
      throw err;
    }
  }

  async _joinSubscriptions(code, user, displayName, locationId) {
    this.leaveRoom();
    const { rtdbMod } = firebaseService.modules;
    this.roomCode = code;

    const myPlayerRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/players/${user.uid}`);
    const myMemberRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/members/${user.uid}`);

    await rtdbMod.set(myPlayerRef, {
      uid: user.uid,
      name: displayName || user.displayName || "Penjelajah",
      location: locationId,
      x: 0,
      y: 0,
      z: -6,
      rotY: 0,
      speed: 0,
      online: true,
      updatedAt: Date.now()
    });

    // Pembersihan otomatis saat koneksi terputus
    rtdbMod.onDisconnect(myPlayerRef).remove();
    rtdbMod.onDisconnect(myMemberRef).remove();

    // Pantau pemain lain
    const playersRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/players`);
    const unsubPlayers = rtdbMod.onValue(playersRef, (snap) => {
      const all = snap.val() || {};
      const seen = new Set();

      for (const [uid, pData] of Object.entries(all)) {
        if (uid === user.uid) continue;
        seen.add(uid);
        this._upsertRemotePlayer(uid, pData);
      }

      for (const uid of Array.from(this.remotePlayers.keys())) {
        if (!seen.has(uid)) {
          this._removeRemotePlayer(uid);
        }
      }
      this._emitStatus(`Terhubung di ruang ${code}`);
    });
    this._unsubs.push(unsubPlayers);

    // Pantau chat ruang
    const chatRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/chat`);
    const unsubChat = rtdbMod.onChildAdded(chatRef, (snap) => {
      const msg = snap.val();
      if (msg) this._onChatMessage(msg);
    });
    this._unsubs.push(unsubChat);

    // Pantau status pelat kooperatif
    const coopRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/coop`);
    const unsubCoop = rtdbMod.onValue(coopRef, (snap) => {
      this._onCoopUpdate(snap.val() || { pad_a: false, pad_b: false });
    });
    this._unsubs.push(unsubCoop);

    // Pantau misi bersama
    const sharedRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${code}/sharedMissions`);
    const unsubShared = rtdbMod.onValue(sharedRef, (snap) => {
      this._onSharedMission(snap.val() || {});
    });
    this._unsubs.push(unsubShared);

    this.status = "connected";
    this._emitStatus(`Terhubung di ruang ${code}`);
  }

  _upsertRemotePlayer(uid, data) {
    let entry = this.remotePlayers.get(uid);
    if (!entry) {
      const rig = createCharacterRig(this.scene, `remote_${uid.slice(0, 6)}`, {
        robeColor: "#7a3b48",
        accentColor: "#f0d38c",
        labelText: data.name || "Rekan",
        labelColor: "#a8f5c8"
      });
      rig.root.position.set(data.x || 0, data.y || 0, data.z || -6);
      entry = { data, rig };
      this.remotePlayers.set(uid, entry);
    } else {
      entry.data = data;
    }
  }

  _removeRemotePlayer(uid) {
    const entry = this.remotePlayers.get(uid);
    if (entry?.rig?.root) {
      entry.rig.root.dispose(false, true);
    }
    this.remotePlayers.delete(uid);
  }

  updateRemoteVisuals(dt, localLocation) {
    const BABYLON = window.BABYLON;
    for (const entry of this.remotePlayers.values()) {
      const d = entry.data;
      const sameLoc = d.location === localLocation;
      entry.rig.root.setEnabled(sameLoc);
      if (!sameLoc) continue;

      const targetPos = new BABYLON.Vector3(d.x || 0, d.y || 0, d.z || 0);
      entry.rig.root.position = BABYLON.Vector3.Lerp(entry.rig.root.position, targetPos, Math.min(1, dt * 10));
      entry.rig.root.rotation.y = d.rotY || 0;
      entry.rig.updateAnimation(dt, d.speed || 0, (d.y || 0) <= 0.1);
    }
  }

  sendLocalState(position, rotY, speed, locationId, displayName) {
    if (this.status !== "connected" || !this.roomCode || !firebaseService.user) return;
    const now = Date.now();
    if (now - this.lastSendAt < 85) return; // ±12 Hz hemat kuota & baterai Android
    this.lastSendAt = now;

    const { rtdbMod } = firebaseService.modules;
    const myRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/players/${firebaseService.user.uid}`);
    rtdbMod.update(myRef, {
      name: displayName || "Penjelajah",
      location: locationId,
      x: Number(position.x.toFixed(2)),
      y: Number(position.y.toFixed(2)),
      z: Number(position.z.toFixed(2)),
      rotY: Number(rotY.toFixed(2)),
      speed: Number(speed.toFixed(2)),
      updatedAt: now
    }).catch(() => {});
  }

  async sendChat(text, displayName) {
    if (this.status !== "connected" || !this.roomCode || !firebaseService.user) return;
    const clean = String(text || "").trim().slice(0, 220);
    if (!clean) return;
    const { rtdbMod } = firebaseService.modules;
    const chatListRef = rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/chat`);
    await rtdbMod.push(chatListRef, {
      uid: firebaseService.user.uid,
      sender: displayName || "Penjelajah",
      text: clean,
      ts: Date.now()
    });
  }

  async setCoopPadState(padId, active) {
    if (this.status !== "connected" || !this.roomCode) return;
    const { rtdbMod } = firebaseService.modules;
    await rtdbMod.set(rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/coop/${padId}`), Boolean(active));
  }

  async broadcastSharedMission(missionId, objectiveId) {
    if (this.status !== "connected" || !this.roomCode) return;
    const { rtdbMod } = firebaseService.modules;
    await rtdbMod.set(
      rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/sharedMissions/${missionId}_${objectiveId}`),
      { missionId, objectiveId, at: Date.now() }
    );
  }

  leaveRoom() {
    for (const unsub of this._unsubs) {
      if (typeof unsub === "function") unsub();
    }
    this._unsubs = [];

    if (this.roomCode && firebaseService.status === "ready" && firebaseService.user) {
      const { rtdbMod } = firebaseService.modules;
      const uid = firebaseService.user.uid;
      rtdbMod.remove(rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/players/${uid}`)).catch(() => {});
      rtdbMod.remove(rtdbMod.ref(firebaseService.rtdb, `rooms/${this.roomCode}/members/${uid}`)).catch(() => {});
    }

    for (const uid of Array.from(this.remotePlayers.keys())) {
      this._removeRemotePlayer(uid);
    }

    this.roomCode = null;
    this.status = "offline";
    this._emitStatus("Mode Tunggal (Offline)");
  }
}
