/**
 * Pengontrol Kamera Orang Ketiga (Babylon.js ArcRotateCamera)
 * Mendukung mouse drag (desktop), sentuh orbit (Android), dan zoom adaptif.
 */

export class CameraController {
  constructor(scene, canvas, targetMesh) {
    const BABYLON = window.BABYLON;
    this.scene = scene;
    this.canvas = canvas;
    this.sensitivity = 1.0;

    this.camera = new BABYLON.ArcRotateCamera(
      "thirdPersonCam",
      -Math.PI / 2,
      Math.PI / 2.75,
      11.5,
      targetMesh.position.add(new BABYLON.Vector3(0, 1.5, 0)),
      scene
    );
    this.camera.lowerRadiusLimit = 5.5;
    this.camera.upperRadiusLimit = 22;
    this.camera.lowerBetaLimit = 0.35;
    this.camera.upperBetaLimit = Math.PI / 2.08;
    this.camera.wheelPrecision = 36;
    this.camera.panningSensibility = 0; // nonaktifkan pan agar fokus tetap di karakter
    this.camera.inertia = 0.78;
    this.camera.attachControl(canvas, true);

    this.targetMesh = targetMesh;
  }

  setSensitivity(value) {
    this.sensitivity = Math.max(0.4, Math.min(2.2, Number(value) || 1));
    this.camera.angularSensibilityX = 950 / this.sensitivity;
    this.camera.angularSensibilityY = 950 / this.sensitivity;
  }

  rotateBy(deltaAlpha, deltaBeta = 0) {
    this.camera.alpha -= deltaAlpha * 0.008 * this.sensitivity;
    this.camera.beta = Math.max(
      this.camera.lowerBetaLimit,
      Math.min(this.camera.upperBetaLimit, this.camera.beta - deltaBeta * 0.006 * this.sensitivity)
    );
  }

  update(dt) {
    const BABYLON = window.BABYLON;
    if (!this.targetMesh) return;
    const desired = new BABYLON.Vector3(
      this.targetMesh.position.x,
      this.targetMesh.position.y + 1.55,
      this.targetMesh.position.z
    );
    this.camera.target = BABYLON.Vector3.Lerp(this.camera.target, desired, Math.min(1, dt * 8.5));
  }

  getForwardFlat() {
    const BABYLON = window.BABYLON;
    const fwd = this.camera.target.subtract(this.camera.position);
    fwd.y = 0;
    if (fwd.lengthSquared() < 0.0001) return new BABYLON.Vector3(0, 0, 1);
    return fwd.normalize();
  }
}
