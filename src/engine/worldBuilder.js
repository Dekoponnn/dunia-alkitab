/**
 * Pembangun Dunia 3D Babylon.js
 * Membangun lingkungan bioma unik untuk setiap lokasi Alkitab:
 * - garden, oasis, desert, coast, river, hills, city_ancient, city_stone, patmos, heavenly
 * Beserta NPC tokoh Alkitab, gerbang portal antarlokasi, prasasti penemuan,
 * dan pelat batu kooperatif 2 pemain.
 */

import { getCharactersByLocation } from "../data/characters.js";
import { getDiscoveryByLocation } from "../data/discoveries.js";
import { getLocationById } from "../data/locations.js";
import { createCharacterRig } from "./characterController.js";

const BIOME_PALETTES = {
  garden: { ground: "#4c7c45", accent: "#2d5a35", rock: "#7a7568", path: "#c4b087", water: "#3f9cb8" },
  oasis: { ground: "#b99a62", accent: "#3f7a44", rock: "#8f7858", path: "#d9c291", water: "#3b92a8" },
  desert: { ground: "#cfa466", accent: "#a87e48", rock: "#996a42", path: "#e3c58e", water: null },
  coast: { ground: "#c7b180", accent: "#48704b", rock: "#6e7378", path: "#d9ccb0", water: "#2a6e94" },
  river: { ground: "#7b9154", accent: "#3e693b", rock: "#787266", path: "#cbb78b", water: "#3283a8" },
  hills: { ground: "#859158", accent: "#4f6642", rock: "#8c8577", path: "#d1be97", water: null },
  city_ancient: { ground: "#bf9d6b", accent: "#8c5c3e", rock: "#a67e56", path: "#d6bd94", water: null },
  city_stone: { ground: "#a89f8e", accent: "#cfc5b2", rock: "#877f70", path: "#d9d1c3", water: null },
  patmos: { ground: "#8f8577", accent: "#595248", rock: "#5e5750", path: "#bfb4a2", water: "#23557a" },
  heavenly: { ground: "#f0e8d2", accent: "#e8c874", rock: "#d8d1c0", path: "#fff9e8", water: "#73d2f0" }
};

export class WorldBuilder {
  constructor(scene, engineHost) {
    this.scene = scene;
    this.engineHost = engineHost;
    this.root = null;
    this.interactables = []; // { id, type, label, mesh, position, payload }
    this.npcs = []; // { id, char, rig, position }
    this.coopPads = []; // { id, mesh, mat, position, active }
    this.waterMesh = null;
    this.floatingMeshes = [];
    this.currentLocation = null;
  }

  clear() {
    if (this.root) {
      this.root.dispose(false, true);
      this.root = null;
    }
    this.interactables = [];
    this.npcs = [];
    this.coopPads = [];
    this.waterMesh = null;
    this.floatingMeshes = [];
  }

  buildLocation(locationId) {
    const BABYLON = window.BABYLON;
    this.clear();

    const loc = getLocationById(locationId);
    this.currentLocation = loc;
    const palette = BIOME_PALETTES[loc.biome] || BIOME_PALETTES.oasis;

    this.engineHost.applyLightingMood(loc.lighting);
    this.root = new BABYLON.TransformNode(`world_${loc.id}`, this.scene);

    // Tanah utama
    const ground = BABYLON.MeshBuilder.CreateDisc(`ground_${loc.id}`, { radius: 42, tessellation: 48 }, this.scene);
    ground.rotation.x = Math.PI / 2;
    const gMat = new BABYLON.StandardMaterial(`gMat_${loc.id}`, this.scene);
    gMat.diffuseColor = BABYLON.Color3.FromHexString(palette.ground);
    gMat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
    ground.material = gMat;
    ground.receiveShadows = true;
    ground.parent = this.root;

    // Jalan batu / pelataran tengah
    const plaza = BABYLON.MeshBuilder.CreateCylinder(`plaza_${loc.id}`, { diameter: 14, height: 0.08, tessellation: 24 }, this.scene);
    plaza.position.y = 0.02;
    const pMat = new BABYLON.StandardMaterial(`pMat_${loc.id}`, this.scene);
    pMat.diffuseColor = BABYLON.Color3.FromHexString(palette.path);
    plaza.material = pMat;
    plaza.receiveShadows = true;
    plaza.parent = this.root;

    // Perairan jika bioma mendukung
    if (palette.water) {
      const water = BABYLON.MeshBuilder.CreateGround(`water_${loc.id}`, { width: 16, height: 42 }, this.scene);
      water.position.set(loc.biome === "coast" ? 18 : -16, 0.06, 0);
      const wMat = new BABYLON.StandardMaterial(`wMat_${loc.id}`, this.scene);
      wMat.diffuseColor = BABYLON.Color3.FromHexString(palette.water);
      wMat.alpha = 0.84;
      wMat.specularColor = new BABYLON.Color3(0.5, 0.65, 0.8);
      water.material = wMat;
      water.parent = this.root;
      this.waterMesh = water;
    }

    // Landmark unik sesuai bioma
    this._buildBiomeProps(loc, palette);
    this._buildIconicLandmark(loc, palette);

    // Perbukitan di tepi cakrawala
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 36 + (i % 3) * 3;
      const hill = BABYLON.MeshBuilder.CreateCylinder(
        `hill_${i}`,
        { diameterTop: 6 + (i % 4), diameterBottom: 18 + (i % 5) * 2, height: 8 + (i % 4) * 3.5, tessellation: 10 },
        this.scene
      );
      hill.position.set(Math.cos(angle) * dist, 2.8, Math.sin(angle) * dist);
      const hMat = new BABYLON.StandardMaterial(`hMat_${i}`, this.scene);
      hMat.diffuseColor = BABYLON.Color3.FromHexString(palette.rock);
      hill.material = hMat;
      hill.parent = this.root;
    }

    // Objek penemuan historis (interaktif)
    const artifactPos = new BABYLON.Vector3(-4.5, 0, 5.5);
    const pedestal = BABYLON.MeshBuilder.CreateBox("artifact_pedestal", { width: 1.4, height: 1.2, depth: 1.4 }, this.scene);
    pedestal.position.set(artifactPos.x, 0.6, artifactPos.z);
    const stoneMat = new BABYLON.StandardMaterial("stoneMat", this.scene);
    stoneMat.diffuseColor = BABYLON.Color3.FromHexString("#d8ccb2");
    pedestal.material = stoneMat;
    pedestal.parent = this.root;

    const beacon = BABYLON.MeshBuilder.CreatePolyhedron("artifact_beacon", { type: 1, size: 0.52 }, this.scene);
    beacon.position.set(artifactPos.x, 1.95, artifactPos.z);
    const bMat = new BABYLON.StandardMaterial("beaconMat", this.scene);
    bMat.diffuseColor = new BABYLON.Color3(1, 0.84, 0.36);
    bMat.emissiveColor = new BABYLON.Color3(0.85, 0.62, 0.12);
    beacon.material = bMat;
    beacon.parent = this.root;
    this.floatingMeshes.push(beacon);

    this.interactables.push({
      id: "artifact_1",
      type: "inspect",
      label: `Prasasti ${loc.name}`,
      position: artifactPos,
      payload: {
        title: `Penemuan Historis: ${loc.name}`,
        historicalNote: loc.historicalNote,
        description: loc.description,
        scriptureRefs: loc.scriptureRefs
      }
    });


    // Gulungan sejarah tersembunyi (collectible)
    const disc = getDiscoveryByLocation(loc.id);
    if (disc) {
      const sPos = new BABYLON.Vector3(disc.offset.x, 0, disc.offset.z);
      const scrollMesh = BABYLON.MeshBuilder.CreateCylinder(`scroll_${loc.id}`, { diameter: 0.34, height: 1.05, tessellation: 12 }, this.scene);
      scrollMesh.rotation.z = Math.PI / 2;
      scrollMesh.position.set(sPos.x, 1.05, sPos.z);
      const sMat = new BABYLON.StandardMaterial(`scrollMat_${loc.id}`, this.scene);
      sMat.diffuseColor = new BABYLON.Color3(0.96, 0.88, 0.65);
      sMat.emissiveColor = new BABYLON.Color3(0.55, 0.42, 0.14);
      scrollMesh.material = sMat;
      scrollMesh.parent = this.root;
      this.floatingMeshes.push(scrollMesh);

      this.interactables.push({
        id: disc.id,
        type: "scroll",
        label: `Ambil ${disc.name}`,
        position: sPos,
        payload: disc
      });
    }

    // Dua Pelat Batu Kooperatif (berfungsi solo maupun berdua secara real-time via RTDB)
    const padCoords = [
      { id: "pad_a", x: 5.5, z: 3.5, label: "Segel Batu A" },
      { id: "pad_b", x: 8.5, z: 3.5, label: "Segel Batu B" }
    ];
    padCoords.forEach((p) => {
      const pad = BABYLON.MeshBuilder.CreateCylinder(p.id, { diameter: 2.1, height: 0.18, tessellation: 18 }, this.scene);
      pad.position.set(p.x, 0.09, p.z);
      const pm = new BABYLON.StandardMaterial(`pm_${p.id}`, this.scene);
      pm.diffuseColor = new BABYLON.Color3(0.42, 0.45, 0.52);
      pm.emissiveColor = new BABYLON.Color3(0.06, 0.08, 0.12);
      pad.material = pm;
      pad.parent = this.root;
      this.coopPads.push({
        id: p.id,
        label: p.label,
        mesh: pad,
        mat: pm,
        position: new BABYLON.Vector3(p.x, 0, p.z),
        active: false
      });
    });

    // NPC Tokoh Alkitab
    const chars = getCharactersByLocation(loc.npcs);
    chars.forEach((char, idx) => {
      const angle = (idx / Math.max(1, chars.length)) * Math.PI * 1.1 - Math.PI * 0.55;
      const pos = new BABYLON.Vector3(Math.sin(angle) * 5.2, 0, Math.cos(angle) * 4.2 + 2.5);
      const rig = createCharacterRig(this.scene, char.id, {
        robeColor: char.robeColor,
        accentColor: char.accentColor,
        isNpc: true,
        withStaff: ["moses", "abraham", "elijah", "john_baptist", "paul", "joshua"].includes(char.id),
        labelText: char.name,
        labelColor: "#ffe49e"
      });
      rig.root.position.copyFrom(pos);
      rig.root.rotation.y = Math.atan2(-pos.x, -pos.z);
      rig.root.parent = this.root;

      this.npcs.push({ id: char.id, char, rig, position: pos });
      this.interactables.push({
        id: `npc_${char.id}`,
        type: "talk",
        label: `Bicara dengan ${char.name}`,
        position: pos,
        payload: char
      });
    });

    // Gerbang Portal ke lokasi terhubung
    loc.portals.forEach((targetId, idx) => {
      const targetLoc = getLocationById(targetId);
      const angle = ((idx + 1) / (loc.portals.length + 1)) * Math.PI + Math.PI * 0.0;
      const pos = new BABYLON.Vector3(Math.cos(angle) * 19, 0, Math.sin(angle) * -17);
      this._createPortalArch(targetLoc, pos);
    });

    return loc;
  }

  _buildBiomeProps(loc, palette) {
    const BABYLON = window.BABYLON;
    const accentMat = new BABYLON.StandardMaterial("accentPropMat", this.scene);
    accentMat.diffuseColor = BABYLON.Color3.FromHexString(palette.accent);

    const stoneMat = new BABYLON.StandardMaterial("stonePropMat", this.scene);
    stoneMat.diffuseColor = BABYLON.Color3.FromHexString(palette.rock);

    const trunkMat = new BABYLON.StandardMaterial("trunkMat", this.scene);
    trunkMat.diffuseColor = BABYLON.Color3.FromHexString("#5e422b");

    if (loc.biome === "garden" || loc.biome === "oasis" || loc.biome === "river" || loc.biome === "hills") {
      // Pohon zaitun / pohon taman
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const r = 13 + (i % 3) * 5.2;
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;
        if (Math.abs(x + 16) < 6 && palette.water) continue;

        const trunk = BABYLON.MeshBuilder.CreateCylinder(`tr_${i}`, { diameter: 0.45, height: 2.6 }, this.scene);
        trunk.position.set(x, 1.3, z);
        trunk.material = trunkMat;
        trunk.parent = this.root;

        const crown = BABYLON.MeshBuilder.CreateSphere(`cr_${i}`, { diameter: 2.8 + (i % 2) * 0.9, segments: 8 }, this.scene);
        crown.position.set(x, 3.3, z);
        crown.material = accentMat;
        crown.parent = this.root;
      }

      if (loc.id === "eden") {
        // Pohon Kehidupan simbolis di tengah utara
        const glowMat = new BABYLON.StandardMaterial("edenGlow", this.scene);
        glowMat.diffuseColor = new BABYLON.Color3(0.45, 0.92, 0.56);
        glowMat.emissiveColor = new BABYLON.Color3(0.18, 0.5, 0.28);
        const mainTrunk = BABYLON.MeshBuilder.CreateCylinder("treeLifeTrunk", { diameterTop: 0.8, diameterBottom: 1.6, height: 5.5 }, this.scene);
        mainTrunk.position.set(0, 2.75, 11);
        mainTrunk.material = trunkMat;
        mainTrunk.parent = this.root;
        const mainCrown = BABYLON.MeshBuilder.CreateSphere("treeLifeCrown", { diameter: 5.6, segments: 12 }, this.scene);
        mainCrown.position.set(0, 6.2, 11);
        mainCrown.material = glowMat;
        mainCrown.parent = this.root;
      }
    } else if (loc.biome === "city_ancient" || loc.biome === "city_stone" || loc.biome === "heavenly") {
      // Pilar & struktur kuno / ziggurat / Bait Suci simbolis
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const x = Math.cos(ang) * 11;
        const z = Math.sin(ang) * 11;
        const col = BABYLON.MeshBuilder.CreateCylinder(`col_${i}`, { diameter: 0.95, height: 5.2, tessellation: 10 }, this.scene);
        col.position.set(x, 2.6, z);
        col.material = stoneMat;
        col.parent = this.root;
      }

      // Bangunan utama berundak
      for (let tier = 0; tier < 3; tier++) {
        const size = 10 - tier * 2.6;
        const block = BABYLON.MeshBuilder.CreateBox(`tier_${tier}`, { width: size, height: 2.4, depth: size * 0.72 }, this.scene);
        block.position.set(0, 1.2 + tier * 2.4, 15);
        const mat = new BABYLON.StandardMaterial(`tierMat_${tier}`, this.scene);
        mat.diffuseColor = BABYLON.Color3.FromHexString(loc.biome === "heavenly" ? "#f5e3b0" : palette.accent);
        if (loc.biome === "heavenly") {
          mat.emissiveColor = new BABYLON.Color3(0.42, 0.34, 0.14);
        }
        block.material = mat;
        block.parent = this.root;
      }
    } else if (loc.biome === "desert") {
      // Gunung Sinai / bukit batu padang gurun
      const peak = BABYLON.MeshBuilder.CreateCylinder("sinaiPeak", { diameterTop: 3.2, diameterBottom: 20, height: 15, tessellation: 9 }, this.scene);
      peak.position.set(0, 7.5, 19);
      peak.material = stoneMat;
      peak.parent = this.root;

      for (let i = 0; i < 10; i++) {
        const rock = BABYLON.MeshBuilder.CreatePolyhedron(`rock_${i}`, { type: 2, size: 0.8 + (i % 3) * 0.5 }, this.scene);
        const a = (i / 10) * Math.PI * 2;
        rock.position.set(Math.cos(a) * 14, 0.6, Math.sin(a) * 13);
        rock.material = stoneMat;
        rock.parent = this.root;
      }
    } else if (loc.biome === "coast" || loc.biome === "patmos") {
      // Dermaga / perahu nelayan kuno
      const boat = BABYLON.MeshBuilder.CreateBox("boat", { width: 2.4, height: 0.9, depth: 5.8 }, this.scene);
      boat.position.set(loc.biome === "coast" ? 13 : -10, 0.55, 6);
      boat.material = trunkMat;
      boat.parent = this.root;
      this.floatingMeshes.push(boat);
    }
  }


  _buildIconicLandmark(loc, palette) {
    const BABYLON = window.BABYLON;
    const stoneMat = new BABYLON.StandardMaterial("lmStone", this.scene);
    stoneMat.diffuseColor = BABYLON.Color3.FromHexString("#d6c5a3");
    const woodMat = new BABYLON.StandardMaterial("lmWood", this.scene);
    woodMat.diffuseColor = BABYLON.Color3.FromHexString("#66432a");
    const goldMat = new BABYLON.StandardMaterial("lmGold", this.scene);
    goldMat.diffuseColor = new BABYLON.Color3(0.95, 0.78, 0.34);
    goldMat.emissiveColor = new BABYLON.Color3(0.32, 0.24, 0.06);

    if (loc.id === "noah_world") {
      // Bahtera Nuh besar di lereng bukit
      const hull = BABYLON.MeshBuilder.CreateBox("noahArk", { width: 6.2, height: 3.4, depth: 16.0 }, this.scene);
      hull.position.set(0, 1.8, 16);
      hull.material = woodMat;
      hull.parent = this.root;
      const roof = BABYLON.MeshBuilder.CreateBox("noahArkRoof", { width: 6.8, height: 0.6, depth: 16.6 }, this.scene);
      roof.position.set(0, 3.7, 16);
      roof.material = woodMat;
      roof.parent = this.root;
    } else if (loc.id === "babel") {
      // Ziggurat Babel bertingkat 5
      for (let t = 0; t < 5; t++) {
        const w = 13 - t * 2.1;
        const b = BABYLON.MeshBuilder.CreateBox(`babelTier_${t}`, { width: w, height: 2.2, depth: w }, this.scene);
        b.position.set(0, 1.1 + t * 2.2, 16);
        const bm = new BABYLON.StandardMaterial(`babelMat_${t}`, this.scene);
        bm.diffuseColor = BABYLON.Color3.FromHexString(t % 2 === 0 ? "#b87a4b" : "#9c5e3a");
        b.material = bm;
        b.parent = this.root;
      }
    } else if (loc.id === "jerusalem") {
      // Dua pilar depan bergaya Bait Suci Salomo (simbolis)
      const p1 = BABYLON.MeshBuilder.CreateCylinder("jPillar1", { diameter: 1.1, height: 7.2, tessellation: 14 }, this.scene);
      p1.position.set(-2.9, 3.6, 11.2);
      p1.material = goldMat;
      p1.parent = this.root;
      const p2 = p1.clone("jPillar2");
      p2.position.x = 2.9;
      p2.parent = this.root;
    } else if (loc.id === "golgotha") {
      // Silang kayu simbolis di atas gundukan batu
      const mound = BABYLON.MeshBuilder.CreateSphere("golMound", { diameterX: 11, diameterY: 3.4, diameterZ: 9, segments: 12 }, this.scene);
      mound.position.set(0, 0.8, 15);
      mound.material = stoneMat;
      mound.parent = this.root;
      const vBar = BABYLON.MeshBuilder.CreateBox("crossV", { width: 0.42, height: 6.2, depth: 0.42 }, this.scene);
      vBar.position.set(0, 5.1, 15);
      vBar.material = woodMat;
      vBar.parent = this.root;
      const hBar = BABYLON.MeshBuilder.CreateBox("crossH", { width: 3.2, height: 0.38, depth: 0.38 }, this.scene);
      hBar.position.set(0, 6.4, 15);
      hBar.material = woodMat;
      hBar.parent = this.root;
    } else if (loc.id === "empty_tomb") {
      // Kubur batu dengan batu penutup bundar yang terguling
      const tomb = BABYLON.MeshBuilder.CreateBox("tombWall", { width: 8.5, height: 4.5, depth: 4.2 }, this.scene);
      tomb.position.set(0, 2.25, 14.5);
      tomb.material = stoneMat;
      tomb.parent = this.root;
      const darkOpening = BABYLON.MeshBuilder.CreateBox("tombDoor", { width: 2.0, height: 2.4, depth: 0.4 }, this.scene);
      darkOpening.position.set(0, 1.2, 12.45);
      const dm = new BABYLON.StandardMaterial("tombDark", this.scene);
      dm.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.1);
      darkOpening.material = dm;
      darkOpening.parent = this.root;
      const stoneWheel = BABYLON.MeshBuilder.CreateCylinder("rolledStone", { diameter: 2.6, height: 0.55, tessellation: 20 }, this.scene);
      stoneWheel.rotation.x = Math.PI / 2;
      stoneWheel.position.set(2.4, 1.3, 12.1);
      stoneWheel.material = stoneMat;
      stoneWheel.parent = this.root;
    } else if (loc.id === "new_jerusalem") {
      // 12 pilar gerbang bercahaya (interpretasi artistik Wahyu 21)
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const gate = BABYLON.MeshBuilder.CreateBox(`njGate_${i}`, { width: 0.85, height: 6.4, depth: 0.85 }, this.scene);
        gate.position.set(Math.cos(ang) * 14.5, 3.2, Math.sin(ang) * 14.5);
        gate.material = goldMat;
        gate.parent = this.root;
      }
    }
  }

  _createPortalArch(targetLoc, position) {
    const BABYLON = window.BABYLON;
    const archGroup = new BABYLON.TransformNode(`portal_${targetLoc.id}`, this.scene);
    archGroup.position.copyFrom(position);
    archGroup.rotation.y = Math.atan2(-position.x, -position.z);
    archGroup.parent = this.root;

    const stoneMat = new BABYLON.StandardMaterial(`archStone_${targetLoc.id}`, this.scene);
    stoneMat.diffuseColor = BABYLON.Color3.FromHexString("#b8aa90");

    const leftP = BABYLON.MeshBuilder.CreateBox("lp", { width: 0.7, height: 4.2, depth: 0.7 }, this.scene);
    leftP.position.set(-1.5, 2.1, 0);
    leftP.material = stoneMat;
    leftP.parent = archGroup;

    const rightP = BABYLON.MeshBuilder.CreateBox("rp", { width: 0.7, height: 4.2, depth: 0.7 }, this.scene);
    rightP.position.set(1.5, 2.1, 0);
    rightP.material = stoneMat;
    rightP.parent = archGroup;

    const topB = BABYLON.MeshBuilder.CreateBox("tb", { width: 3.9, height: 0.7, depth: 0.9 }, this.scene);
    topB.position.set(0, 4.35, 0);
    topB.material = stoneMat;
    topB.parent = archGroup;

    const energy = BABYLON.MeshBuilder.CreatePlane(`en_${targetLoc.id}`, { width: 2.4, height: 3.7 }, this.scene);
    energy.position.set(0, 2.0, 0);
    const eMat = new BABYLON.StandardMaterial(`eMat_${targetLoc.id}`, this.scene);
    eMat.diffuseColor = new BABYLON.Color3(0.32, 0.72, 1.0);
    eMat.emissiveColor = new BABYLON.Color3(0.18, 0.55, 0.95);
    eMat.alpha = 0.52;
    eMat.backFaceCulling = false;
    energy.material = eMat;
    energy.parent = archGroup;

    // Label tujuan portal
    const lbl = BABYLON.MeshBuilder.CreatePlane(`plbl_${targetLoc.id}`, { width: 4.2, height: 0.72 }, this.scene);
    lbl.position.set(0, 5.15, 0);
    lbl.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const dt = new BABYLON.DynamicTexture(`pdt_${targetLoc.id}`, { width: 512, height: 96 }, this.scene, false);
    dt.hasAlpha = true;
    const ctx = dt.getContext();
    ctx.fillStyle = "rgba(14, 24, 42, 0.82)";
    ctx.fillRect(0, 6, 512, 84);
    ctx.font = "bold 32px system-ui, sans-serif";
    ctx.fillStyle = "#9fe3ff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`→ ${targetLoc.name}`, 256, 48);
    dt.update();
    const lMat = new BABYLON.StandardMaterial(`plMat_${targetLoc.id}`, this.scene);
    lMat.diffuseTexture = dt;
    lMat.emissiveTexture = dt;
    lMat.useAlphaFromDiffuseTexture = true;
    lMat.disableLighting = true;
    lbl.material = lMat;
    lbl.parent = archGroup;

    this.interactables.push({
      id: `portal_${targetLoc.id}`,
      type: "portal",
      label: `Menuju ${targetLoc.name}`,
      position: position.clone(),
      payload: targetLoc
    });
  }

  getNearestInteractable(playerPos, maxDist = 4.2) {
    let best = null;
    let bestD = maxDist;
    for (const item of this.interactables) {
      const d = Math.hypot(playerPos.x - item.position.x, playerPos.z - item.position.z);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  setCoopPadVisual(padId, isActive) {
    const pad = this.coopPads.find((p) => p.id === padId);
    if (!pad) return;
    pad.active = isActive;
    if (isActive) {
      pad.mat.diffuseColor.set(0.28, 0.92, 0.56);
      pad.mat.emissiveColor.set(0.12, 0.55, 0.3);
    } else {
      pad.mat.diffuseColor.set(0.42, 0.45, 0.52);
      pad.mat.emissiveColor.set(0.06, 0.08, 0.12);
    }
  }

  update(dt, timeSec) {
    for (const mesh of this.floatingMeshes) {
      if (mesh.name === "artifact_beacon" || mesh.name.startsWith("scroll_")) {
        mesh.rotation.y += dt * 1.4;
        mesh.position.y = 1.95 + Math.sin(timeSec * 2.5) * 0.18;
      } else if (mesh.name === "boat") {
        mesh.position.y = 0.52 + Math.sin(timeSec * 1.4) * 0.08;
        mesh.rotation.z = Math.sin(timeSec * 1.1) * 0.03;
      }
    }
  }
}
