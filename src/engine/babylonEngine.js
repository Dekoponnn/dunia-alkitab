/**
 * Mesin Inti Babylon.js
 * Menangani inisialisasi WebGL, kualitas grafis adaptif (Android & Desktop),
 * pencahayaan siang/malam, serta siklus render yang stabil.
 */

export class BabylonEngineHost {
  constructor(canvas) {
    this.canvas = canvas;
    this.engine = null;
    this.scene = null;
    this.hemiLight = null;
    this.sunLight = null;
    this.shadowGen = null;
    this.quality = "medium";
    this._onResize = () => {
      if (this.engine) this.engine.resize();
    };
  }

  init(initialQuality = "medium") {
    const BABYLON = window.BABYLON;
    if (!BABYLON) {
      throw new Error("Babylon.js gagal dimuat. Periksa koneksi internet untuk memuat CDN Babylon.js.");
    }

    this.engine = new BABYLON.Engine(this.canvas, true, {
      preserveDrawingBuffer: false,
      stencil: true,
      antialias: initialQuality !== "low",
      adaptToDeviceRatio: true
    });

    this.scene = new BABYLON.Scene(this.engine);
    this.scene.clearColor = new BABYLON.Color4(0.55, 0.72, 0.88, 1);
    this.scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
    this.scene.fogDensity = 0.011;
    this.scene.fogColor = new BABYLON.Color3(0.76, 0.82, 0.86);

    // Pencahayaan dasar
    this.hemiLight = new BABYLON.HemisphericLight("hemiLight", new BABYLON.Vector3(0, 1, 0), this.scene);
    this.hemiLight.intensity = 0.82;
    this.hemiLight.groundColor = new BABYLON.Color3(0.32, 0.27, 0.2);

    this.sunLight = new BABYLON.DirectionalLight("sunLight", new BABYLON.Vector3(-0.6, -1, -0.45), this.scene);
    this.sunLight.position = new BABYLON.Vector3(24, 38, 18);
    this.sunLight.intensity = 1.25;

    this.setQuality(initialQuality);

    window.addEventListener("resize", this._onResize);
    return this.scene;
  }

  setQuality(quality = "medium") {
    const BABYLON = window.BABYLON;
    this.quality = quality;
    if (!this.engine || !this.scene) return;

    if (quality === "low") {
      this.engine.setHardwareScalingLevel(1.65);
      this.scene.fogDensity = 0.014;
      if (this.shadowGen) {
        this.shadowGen.dispose();
        this.shadowGen = null;
      }
    } else if (quality === "medium") {
      this.engine.setHardwareScalingLevel(1.15);
      this.scene.fogDensity = 0.011;
      if (this.shadowGen) {
        this.shadowGen.dispose();
        this.shadowGen = null;
      }
      this.shadowGen = new BABYLON.ShadowGenerator(512, this.sunLight);
      this.shadowGen.useBlurExponentialShadowMap = false;
    } else {
      this.engine.setHardwareScalingLevel(1.0);
      this.scene.fogDensity = 0.009;
      if (this.shadowGen) {
        this.shadowGen.dispose();
      }
      this.shadowGen = new BABYLON.ShadowGenerator(1024, this.sunLight);
      this.shadowGen.useBlurExponentialShadowMap = true;
    }
  }

  applyLightingMood(mood = "morning") {
    const BABYLON = window.BABYLON;
    if (!this.scene || !this.hemiLight || !this.sunLight) return;

    const presets = {
      morning: {
        sky: new BABYLON.Color4(0.58, 0.77, 0.94, 1),
        fog: new BABYLON.Color3(0.79, 0.85, 0.9),
        hemi: 0.9,
        sun: 1.2,
        sunColor: new BABYLON.Color3(1, 0.95, 0.85)
      },
      golden: {
        sky: new BABYLON.Color4(0.86, 0.68, 0.45, 1),
        fog: new BABYLON.Color3(0.89, 0.74, 0.56),
        hemi: 0.78,
        sun: 1.35,
        sunColor: new BABYLON.Color3(1, 0.84, 0.62)
      },
      noon: {
        sky: new BABYLON.Color4(0.45, 0.7, 0.95, 1),
        fog: new BABYLON.Color3(0.8, 0.85, 0.88),
        hemi: 0.95,
        sun: 1.45,
        sunColor: new BABYLON.Color3(1, 0.98, 0.92)
      },
      sunset: {
        sky: new BABYLON.Color4(0.78, 0.42, 0.34, 1),
        fog: new BABYLON.Color3(0.8, 0.52, 0.42),
        hemi: 0.62,
        sun: 1.15,
        sunColor: new BABYLON.Color3(1, 0.65, 0.4)
      },
      overcast: {
        sky: new BABYLON.Color4(0.48, 0.54, 0.6, 1),
        fog: new BABYLON.Color3(0.56, 0.6, 0.64),
        hemi: 0.72,
        sun: 0.75,
        sunColor: new BABYLON.Color3(0.88, 0.9, 0.95)
      },
      night: {
        sky: new BABYLON.Color4(0.08, 0.12, 0.24, 1),
        fog: new BABYLON.Color3(0.11, 0.15, 0.26),
        hemi: 0.48,
        sun: 0.65,
        sunColor: new BABYLON.Color3(0.68, 0.78, 1.0)
      },
      radiant: {
        sky: new BABYLON.Color4(0.95, 0.9, 0.76, 1),
        fog: new BABYLON.Color3(0.97, 0.92, 0.8),
        hemi: 1.15,
        sun: 1.5,
        sunColor: new BABYLON.Color3(1, 0.95, 0.78)
      }
    };

    const p = presets[mood] || presets.morning;
    this.scene.clearColor = p.sky;
    this.scene.fogColor = p.fog;
    this.hemiLight.intensity = p.hemi;
    this.sunLight.intensity = p.sun;
    this.sunLight.diffuse = p.sunColor;
  }

  startLoop(onTick) {
    if (!this.engine || !this.scene) return;
    this.engine.runRenderLoop(() => {
      const dt = Math.min(0.05, this.engine.getDeltaTime() / 1000);
      if (onTick) onTick(dt);
      this.scene.render();
    });
  }

  dispose() {
    window.removeEventListener("resize", this._onResize);
    if (this.scene) this.scene.dispose();
    if (this.engine) this.engine.dispose();
  }
}
