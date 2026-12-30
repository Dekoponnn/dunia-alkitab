/**
 * Pembuat Karakter 3D Bergaya Semi-Realistis & Pengontrol Orang Ketiga
 * Dipakai untuk pemain lokal, pemain multipemain ke-2, dan NPC tokoh Alkitab.
 */

export function createCharacterRig(scene, name, options = {}) {
  const BABYLON = window.BABYLON;
  const robeHex = options.robeColor || "#2f5d80";
  const accentHex = options.accentColor || "#e2be6d";
  const skinHex = options.skinColor || "#d4a67d";
  const isNpc = Boolean(options.isNpc);
  const withStaff = Boolean(options.withStaff);

  const root = new BABYLON.TransformNode(`char_${name}`, scene);

  const robeMat = new BABYLON.StandardMaterial(`robe_${name}`, scene);
  robeMat.diffuseColor = BABYLON.Color3.FromHexString(robeHex);
  robeMat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);

  const accentMat = new BABYLON.StandardMaterial(`accent_${name}`, scene);
  accentMat.diffuseColor = BABYLON.Color3.FromHexString(accentHex);
  accentMat.specularColor = new BABYLON.Color3(0.25, 0.2, 0.1);

  const skinMat = new BABYLON.StandardMaterial(`skin_${name}`, scene);
  skinMat.diffuseColor = BABYLON.Color3.FromHexString(skinHex);
  skinMat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);

  const hairMat = new BABYLON.StandardMaterial(`hair_${name}`, scene);
  hairMat.diffuseColor = BABYLON.Color3.FromHexString("#2f2218");

  // Tubuh / Jubah
  const body = BABYLON.MeshBuilder.CreateCylinder(
    `body_${name}`,
    { diameterTop: 0.62, diameterBottom: 0.92, height: 1.55, tessellation: 14 },
    scene
  );
  body.position.y = 0.92;
  body.material = robeMat;
  body.parent = root;

  // Selempang bahu (ciri historis)
  const sash = BABYLON.MeshBuilder.CreateTorus(
    `sash_${name}`,
    { diameter: 0.72, thickness: 0.12, tessellation: 16 },
    scene
  );
  sash.position.y = 1.25;
  sash.rotation.x = Math.PI / 4;
  sash.material = accentMat;
  sash.parent = root;

  // Kepala
  const head = BABYLON.MeshBuilder.CreateSphere(`head_${name}`, { diameter: 0.56, segments: 12 }, scene);
  head.position.y = 1.98;
  head.material = skinMat;
  head.parent = root;

  // Penutup kepala / rambut
  const headwear = BABYLON.MeshBuilder.CreateCylinder(
    `headwear_${name}`,
    { diameterTop: 0.52, diameterBottom: 0.62, height: 0.26, tessellation: 12 },
    scene
  );
  headwear.position.y = 2.15;
  headwear.material = isNpc ? accentMat : hairMat;
  headwear.parent = root;

  // Lengan kiri & kanan
  const leftArm = BABYLON.MeshBuilder.CreateCapsule(`larm_${name}`, { height: 0.85, radius: 0.11 }, scene);
  leftArm.position.set(-0.46, 1.35, 0);
  leftArm.material = robeMat;
  leftArm.parent = root;

  const rightArm = BABYLON.MeshBuilder.CreateCapsule(`rarm_${name}`, { height: 0.85, radius: 0.11 }, scene);
  rightArm.position.set(0.46, 1.35, 0);
  rightArm.material = robeMat;
  rightArm.parent = root;

  // Kaki
  const leftLeg = BABYLON.MeshBuilder.CreateCylinder(`lleg_${name}`, { diameter: 0.22, height: 0.55 }, scene);
  leftLeg.position.set(-0.18, 0.27, 0);
  leftLeg.material = skinMat;
  leftLeg.parent = root;

  const rightLeg = BABYLON.MeshBuilder.CreateCylinder(`rleg_${name}`, { diameter: 0.22, height: 0.55 }, scene);
  rightLeg.position.set(0.18, 0.27, 0);
  rightLeg.material = skinMat;
  rightLeg.parent = root;

  if (withStaff) {
    const staff = BABYLON.MeshBuilder.CreateCylinder(`staff_${name}`, { diameter: 0.06, height: 2.3 }, scene);
    staff.position.set(0.62, 1.15, 0.2);
    staff.material = hairMat;
    staff.parent = root;
  }

  // Label nama di atas kepala (canvas texture)
  let labelPlane = null;
  if (options.labelText) {
    labelPlane = createNameplate(scene, name, options.labelText, options.labelColor || "#f5e6c4");
    labelPlane.position.y = 2.68;
    labelPlane.parent = root;
  }

  return {
    root,
    body,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    labelPlane,
    animPhase: 0,
    updateAnimation(dt, speed, isGrounded) {
      if (speed > 0.15 && isGrounded) {
        this.animPhase += dt * (5.5 + speed * 0.9);
        const swing = Math.sin(this.animPhase) * 0.45;
        this.leftArm.rotation.x = swing;
        this.rightArm.rotation.x = -swing;
        this.leftLeg.rotation.x = -swing * 0.7;
        this.rightLeg.rotation.x = swing * 0.7;
        this.body.position.y = 0.92 + Math.abs(Math.sin(this.animPhase)) * 0.06;
      } else {
        this.animPhase += dt * 1.8;
        this.leftArm.rotation.x *= 0.85;
        this.rightArm.rotation.x *= 0.85;
        this.leftLeg.rotation.x *= 0.85;
        this.rightLeg.rotation.x *= 0.85;
        this.body.position.y = 0.92 + Math.sin(this.animPhase) * 0.02;
      }
    }
  };
}

function createNameplate(scene, id, text, color) {
  const BABYLON = window.BABYLON;
  const plane = BABYLON.MeshBuilder.CreatePlane(`lbl_${id}`, { width: 3.1, height: 0.62 }, scene);
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;

  const dt = new BABYLON.DynamicTexture(`dt_${id}`, { width: 512, height: 102 }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();
  ctx.clearRect(0, 0, 512, 102);

  // Pill background
  ctx.fillStyle = "rgba(18, 22, 32, 0.74)";
  roundRect(ctx, 18, 12, 476, 78, 36);
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 198, 122, 0.72)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.slice(0, 22), 256, 52);
  dt.update();

  const mat = new BABYLON.StandardMaterial(`lblMat_${id}`, scene);
  mat.diffuseTexture = dt;
  mat.emissiveTexture = dt;
  mat.useAlphaFromDiffuseTexture = true;
  mat.disableLighting = true;
  plane.material = mat;
  return plane;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class LocalPlayerController {
  constructor(rig, cameraController, audioManager) {
    this.rig = rig;
    this.cameraController = cameraController;
    this.audioManager = audioManager;
    this.walkSpeed = 6.2;
    this.runSpeed = 10.5;
    this.jumpVelocity = 8.4;
    this.gravity = 22.0;
    this.velY = 0;
    this.isGrounded = true;
    this.worldRadius = 33.5;
    this.currentSpeed = 0;
    this._stepAccum = 0;
    this.tapTarget = null;
  }

  setMoveTarget(x, z) {
    this.tapTarget = { x, z };
  }

  clearMoveTarget() {
    this.tapTarget = null;
  }

  teleport(x, y, z) {
    this.rig.root.position.set(x, y, z);
    this.velY = 0;
    this.isGrounded = true;
  }

  jump() {
    if (this.isGrounded) {
      this.velY = this.jumpVelocity;
      this.isGrounded = false;
      this.audioManager?.playSfx("jump");
    }
  }

  update(dt, moveInput, running = false) {
    const BABYLON = window.BABYLON;
    const forward = this.cameraController.getForwardFlat();
    const right = new BABYLON.Vector3(forward.z, 0, -forward.x).normalize();

    let dir = forward.scale(moveInput.y).add(right.scale(moveInput.x));
    let mag = Math.min(1, dir.length());

    if (mag > 0.05) {
      this.tapTarget = null;
    } else if (this.tapTarget) {
      const dx = this.tapTarget.x - this.rig.root.position.x;
      const dz = this.tapTarget.z - this.rig.root.position.z;
      const distToTarget = Math.hypot(dx, dz);
      if (distToTarget > 0.65) {
        dir = new BABYLON.Vector3(dx, 0, dz).normalize();
        mag = 0.85;
      } else {
        this.tapTarget = null;
      }
    }

    if (mag > 0.05) {
      dir.normalize();
      const targetSpeed = running ? this.runSpeed : this.walkSpeed;
      this.currentSpeed = targetSpeed * mag;
      const moveVec = dir.scale(this.currentSpeed * dt);
      this.rig.root.position.addInPlace(moveVec);

      // Putar karakter ke arah gerak
      const targetAngle = Math.atan2(dir.x, dir.z);
      this.rig.root.rotation.y = lerpAngle(this.rig.root.rotation.y, targetAngle, Math.min(1, dt * 12));

      if (this.isGrounded) {
        this._stepAccum += dt * this.currentSpeed;
        if (this._stepAccum > 2.35) {
          this._stepAccum = 0;
          this.audioManager?.playSfx("step");
        }
      }
    } else {
      this.currentSpeed = 0;
    }

    // Batas eksplorasi agar pemain tidak jatuh keluar peta
    const dist = Math.hypot(this.rig.root.position.x, this.rig.root.position.z);
    if (dist > this.worldRadius) {
      const scale = this.worldRadius / dist;
      this.rig.root.position.x *= scale;
      this.rig.root.position.z *= scale;
    }

    // Gravitasi & lompat
    if (!this.isGrounded || this.rig.root.position.y > 0) {
      this.velY -= this.gravity * dt;
      this.rig.root.position.y += this.velY * dt;
      if (this.rig.root.position.y <= 0) {
        this.rig.root.position.y = 0;
        this.velY = 0;
        this.isGrounded = true;
      }
    }

    this.rig.updateAnimation(dt, this.currentSpeed, this.isGrounded);
  }
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
