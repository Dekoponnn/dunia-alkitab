/**
 * Titik Masuk Utama Aplikasi — Petualangan Dunia Alkitab 3D
 * Mengoordinasikan seluruh modul independen (Babylon.js, Karakter, Kamera,
 * Dunia, Audio, Save, Firebase, Multipemain, Input, dan UI).
 */

import { TOTAL_BOOKS, TOTAL_CHAPTERS } from "./data/bibleCanon.js";
import { getMissionByLocation } from "./data/missions.js";
import { AtmosphereSystem } from "./engine/atmosphereSystem.js";
import { audioManager } from "./engine/audioManager.js";
import { BabylonEngineHost } from "./engine/babylonEngine.js";
import { CameraController } from "./engine/cameraController.js";
import { createCharacterRig, LocalPlayerController } from "./engine/characterController.js";
import { MultiplayerManager } from "./engine/multiplayerManager.js";
import { saveManager } from "./engine/saveManager.js";
import { WorldBuilder } from "./engine/worldBuilder.js";
import { isFirebaseConfigured } from "./services/firebaseConfig.js";
import { firebaseService } from "./services/firebaseService.js";
import { InputController } from "./ui/controls.js";
import { Minimap } from "./ui/minimap.js";
import { UIManager } from "./ui/uiManager.js";

let gameRunning = false;
let timeSec = 0;
let currentInteractable = null;
let lastCoopLocal = { pad_a: false, pad_b: false };
let lastCoopRemote = { pad_a: false, pad_b: false };

const canvas = document.getElementById("renderCanvas");
const mainMenu = document.getElementById("mainMenu");
const hud = document.getElementById("hud");
const interactHint = document.getElementById("interactHint");
const minimap = new Minimap(document.getElementById("minimapCanvas"));
const menuStatusText = document.getElementById("menuStatusText");

// 1. Inisialisasi Babylon.js Engine
const engineHost = new BabylonEngineHost(canvas);
const scene = engineHost.init(saveManager.data.settings.quality);

// 2. Pembangun Dunia & Pemain Lokal
const worldBuilder = new WorldBuilder(scene, engineHost);
const atmosphere = new AtmosphereSystem(scene, engineHost);
atmosphere.setQuality(saveManager.data.settings.quality);
atmosphere.setDayCycleEnabled(Boolean(saveManager.data.settings.dayCycleEnabled));
const playerRig = createCharacterRig(scene, "local_player", {
  robeColor: "#2c5f8a",
  accentColor: "#e6bf6c",
  labelText: saveManager.data.displayName,
  labelColor: "#fff1c7"
});
playerRig.root.position.set(
  saveManager.data.position.x || 0,
  0,
  saveManager.data.position.z || -6
);

const cameraController = new CameraController(scene, canvas, playerRig.root);
cameraController.setSensitivity(saveManager.data.settings.cameraSensitivity);

const playerController = new LocalPlayerController(playerRig, cameraController, audioManager);
const multiplayer = new MultiplayerManager(scene);

// 3. UI Manager
const ui = new UIManager({
  multiplayer,
  onTravel: (locationId) => travelTo(locationId),
  onChapterOpened: (chapterKey) => {
    const mission = getMissionByLocation(saveManager.data.currentLocation);
    if (mission) {
      for (const obj of mission.objectives) {
        if (obj.type === "read" && obj.target === chapterKey) {
          saveManager.completeObjective(mission.id, obj.id);
          multiplayer.broadcastSharedMission(mission.id, obj.id);
        }
      }
    }
    refreshHud();
  },
  onQualityChange: (q) => { engineHost.setQuality(q); atmosphere.setQuality(q); },
  onDayCycleChange: (en) => atmosphere.setDayCycleEnabled(en),
  onAudioChange: (enabled, vol) => {
    audioManager.setEnabled(enabled);
    audioManager.setVolume(vol);
  }
});

let mpState = { status: "offline", roomCode: null, peerCount: 0 };

multiplayer.setCallbacks({
  onStatusChange: (s) => {
    mpState = s;
    refreshHud();
  },
  onChatMessage: (msg) => ui.pushChatMessage(msg),
  onCoopUpdate: (coop) => {
    lastCoopRemote = coop || { pad_a: false, pad_b: false };
    updateCoopVisuals();
  },
  onSharedMission: (sharedMap) => {
    for (const entry of Object.values(sharedMap)) {
      if (entry?.missionId && entry?.objectiveId) {
        saveManager.completeObjective(entry.missionId, entry.objectiveId);
      }
    }
    refreshHud();
  }
});

// 4. Input Controller (Android Joystick + Desktop WASD/Space/E)
const input = new InputController({
  joystickBase: document.getElementById("joystickBase"),
  joystickKnob: document.getElementById("joystickKnob"),
  jumpBtn: document.getElementById("btnTouchJump"),
  interactBtn: document.getElementById("btnTouchInteract"),
  onJump: () => {
    if (gameRunning && !ui.isModalOpen()) {
      audioManager.unlock();
      playerController.jump();
    }
  },
  onInteract: () => triggerInteraction(),
  onMenuToggle: () => {
    if (ui.isModalOpen()) {
      ui.closeModal();
    } else if (gameRunning) {
      showMainMenu();
    }
  }
});

interactHint.addEventListener("click", () => triggerInteraction());

// Opsional tap-to-move pada tanah 3D (hanya klik/ketuk singkat tanpa drag kamera)
let _downPt = null;
canvas.addEventListener("pointerdown", (e) => {
  _downPt = { x: e.clientX, y: e.clientY, t: Date.now() };
});
canvas.addEventListener("pointerup", (e) => {
  if (!_downPt || !gameRunning || ui.isModalOpen()) return;
  const dist = Math.hypot(e.clientX - _downPt.x, e.clientY - _downPt.y);
  const elapsed = Date.now() - _downPt.t;
  _downPt = null;
  if (dist < 10 && elapsed < 260) {
    const pick = scene.pick(e.clientX, e.clientY, (m) => m.name.startsWith("ground_") || m.name.startsWith("plaza_"));
    if (pick?.hit && pick.pickedPoint) {
      playerController.setMoveTarget(pick.pickedPoint.x, pick.pickedPoint.z);
    }
  }
});

// 5. Bangun lokasi awal
function travelTo(locationId) {
  const loc = worldBuilder.buildLocation(locationId);
  atmosphere.applyWeatherForLocation(loc);
  playerController.teleport(0, 0, -6);
  const isNew = saveManager.discoverLocation(loc.id);
  audioManager.startAmbientLoop(loc.ambient);
  audioManager.playSfx(isNew ? "discover" : "portal");

  const mission = getMissionByLocation(loc.id);
  if (mission) {
    for (const obj of mission.objectives) {
      if (obj.type === "visit" && obj.target === loc.id) {
        saveManager.completeObjective(mission.id, obj.id);
        multiplayer.broadcastSharedMission(mission.id, obj.id);
      }
    }
  }

  ui.toast(isNew ? `Lokasi baru ditemukan: ${loc.name} (+40 XP)` : `Tiba di ${loc.name}`);
  refreshHud();
}

function triggerInteraction() {
  if (!gameRunning || ui.isModalOpen() || !currentInteractable) return;
  audioManager.unlock();
  const item = currentInteractable;

  if (item.type === "talk") {
    audioManager.playSfx("interact");
    ui.openNpcDialogue(item.payload, (charId) => {
      const mission = getMissionByLocation(saveManager.data.currentLocation);
      if (mission) {
        for (const obj of mission.objectives) {
          if (obj.type === "talk" && obj.target === charId) {
            saveManager.completeObjective(mission.id, obj.id);
            multiplayer.broadcastSharedMission(mission.id, obj.id);
          }
        }
      }
      refreshHud();
    });
  } else if (item.type === "inspect") {
    audioManager.playSfx("discover");
    ui.openArtifactModal(item.payload, () => {
      const mission = getMissionByLocation(saveManager.data.currentLocation);
      if (mission) {
        for (const obj of mission.objectives) {
          if (obj.type === "inspect" && obj.target === item.id) {
            saveManager.completeObjective(mission.id, obj.id);
            multiplayer.broadcastSharedMission(mission.id, obj.id);
          }
        }
      }
      refreshHud();
    });
  } else if (item.type === "scroll") {
    const disc = item.payload;
    const exists = saveManager.data.inventory.some((inv) => inv.id === disc.id);
    if (!exists) {
      saveManager.data.inventory.push({ id: disc.id, name: disc.name, desc: disc.note });
      saveManager.addXp(disc.xpReward);
      audioManager.playSfx("discover");
      ui.toast(`Gulungan ditemukan: ${disc.name} (+${disc.xpReward} XP)`);
      refreshHud();
    } else {
      audioManager.playSfx("interact");
      ui.toast(`${disc.name} sudah ada di inventarismu.`);
    }
  } else if (item.type === "portal") {
    travelTo(item.payload.id);
  }
}

function updateCoopVisuals() {
  const padAActive = Boolean(lastCoopLocal.pad_a || lastCoopRemote.pad_a);
  const padBActive = Boolean(lastCoopLocal.pad_b || lastCoopRemote.pad_b);
  worldBuilder.setCoopPadVisual("pad_a", padAActive);
  worldBuilder.setCoopPadVisual("pad_b", padBActive);

  if (padAActive && padBActive) {
    const mission = getMissionByLocation(saveManager.data.currentLocation);
    if (mission) {
      for (const obj of mission.objectives) {
        if (obj.type === "coop") {
          if (saveManager.completeObjective(mission.id, obj.id)) {
            audioManager.playSfx("discover");
            ui.toast("Segel Batu Kooperatif aktif! Objektif selesai.");
            multiplayer.broadcastSharedMission(mission.id, obj.id);
            refreshHud();
          }
        }
      }
    }
  }
}

function checkLocalCoopPads() {
  const p = playerRig.root.position;
  for (const pad of worldBuilder.coopPads) {
    const inside = Math.hypot(p.x - pad.position.x, p.z - pad.position.z) < 1.35;
    if (inside !== Boolean(lastCoopLocal[pad.id])) {
      lastCoopLocal[pad.id] = inside;
      multiplayer.setCoopPadState(pad.id, inside);
      updateCoopVisuals();
    }
  }
}

function refreshHud() {
  ui.updateHud(saveManager.data.currentLocation, mpState);
}

function startGame() {
  audioManager.unlock();
  audioManager.setEnabled(saveManager.data.settings.audioEnabled);
  audioManager.setVolume(saveManager.data.settings.volume);
  mainMenu.classList.add("hidden");
  hud.classList.remove("hidden");
  gameRunning = true;
  refreshHud();
}

function showMainMenu() {
  gameRunning = false;
  hud.classList.add("hidden");
  mainMenu.classList.remove("hidden");
}

// Binding Menu Utama & HUD
document.getElementById("btnContinueGame").addEventListener("click", startGame);
document.getElementById("btnNewGame").addEventListener("click", () => {
  saveManager.reset();
  travelTo("eden");
  startGame();
});
document.getElementById("btnOpenMultiplayerMenu").addEventListener("click", () => ui.openMultiplayerModal());
document.getElementById("btnOpenBibleMenu").addEventListener("click", () => ui.openBibleLibrary("reader"));
document.getElementById("btnOpenSettingsMenu").addEventListener("click", () => ui.openSettings());
document.getElementById("btnBackToMenu").addEventListener("click", showMainMenu);

document.querySelectorAll("[data-open]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.open;
    if (target === "bible") ui.openBibleLibrary("reader");
    else if (target === "study") ui.openStudyHub("timeline");
    else if (target === "map") ui.openWorldMap();
    else if (target === "quests") ui.openQuests();
    else if (target === "multiplayer") ui.openMultiplayerModal();
    else if (target === "profile") ui.openProfile();
    else if (target === "settings") ui.openSettings();
  });
});

// Inisialisasi awal dunia & Firebase
const startLoc = worldBuilder.buildLocation(saveManager.data.currentLocation);
atmosphere.applyWeatherForLocation(startLoc);
refreshHud();

firebaseService.init().then((ok) => {
  if (ok) {
    menuStatusText.textContent = `Kanon lengkap: ${TOTAL_BOOKS} kitab (${TOTAL_CHAPTERS} pasal) · Firebase siap.`;
  } else {
    menuStatusText.textContent = isFirebaseConfigured()
      ? `Kanon ${TOTAL_BOOKS} kitab siap · Firebase gagal: ${firebaseService.lastError}`
      : `Kanon ${TOTAL_BOOKS} kitab (${TOTAL_CHAPTERS} pasal) · Mode Offline (atur Firebase di Pengaturan untuk 2P online).`;
  }
});

// Render loop Babylon.js
engineHost.startLoop((dt) => {
  timeSec += dt;
  worldBuilder.update(dt, timeSec);
  atmosphere.update(dt);

  if (gameRunning && !ui.isModalOpen()) {
    const moveVec = input.getMoveVector();
    playerController.update(dt, moveVec, input.isRunning());
    cameraController.update(dt);

    // Deteksi interaksi terdekat
    currentInteractable = worldBuilder.getNearestInteractable(playerRig.root.position);
    if (currentInteractable) {
      interactHint.textContent = `E · ${currentInteractable.label}`;
      interactHint.classList.remove("hidden");
    } else {
      interactHint.classList.add("hidden");
    }

    // Deteksi pelat batu kooperatif
    checkLocalCoopPads();

    // Sinkronisasi posisi ke Firebase RTDB (hanya saat terhubung)
    multiplayer.sendLocalState(
      playerRig.root.position,
      playerRig.root.rotation.y,
      playerController.currentSpeed,
      saveManager.data.currentLocation,
      saveManager.data.displayName
    );
  } else {
    interactHint.classList.add("hidden");
  }

  if (gameRunning) {
    minimap.render({
      playerPos: playerRig.root.position,
      playerRotY: playerRig.root.rotation.y,
      worldBuilder,
      remotePlayers: multiplayer.remotePlayers,
      localLocation: saveManager.data.currentLocation
    });
  }

  // Perbarui visual pemain ke-2 jika berada di lokasi yang sama
  multiplayer.updateRemoteVisuals(dt, saveManager.data.currentLocation);
});

// Registrasi Service Worker PWA (aman diabaikan bila bukan HTTPS/localhost)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
