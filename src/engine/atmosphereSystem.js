/**
 * Sistem Atmosfer, Cuaca & Siklus Siang-Malam Dinamis (Babylon.js)
 * Dioptimalkan untuk GPU Android menengah: jumlah partikel otomatis
 * menyesuaikan pengaturan kualitas (low / medium / high).
 */

export class AtmosphereSystem {
  constructor(scene, engineHost) {
    this.scene = scene;
    this.engineHost = engineHost;
    this.dayCycleEnabled = false;
    this.timeOfDay = 0.36; // 0 = tengah malam, 0.25 = fajar, 0.5 = siang, 0.75 = senja
    this.cycleSpeed = 0.012; // putaran penuh ±83 detik bila aktif
    this.particleSystem = null;
    this.currentWeather = "none";
    this.quality = "medium";
  }

  setQuality(quality) {
    this.quality = quality || "medium";
    if (this.currentWeather !== "none") {
      this.applyWeatherForLocation(this._lastLoc);
    }
  }

  setDayCycleEnabled(enabled) {
    this.dayCycleEnabled = Boolean(enabled);
  }

  disposeWeather() {
    if (this.particleSystem) {
      this.particleSystem.dispose();
      this.particleSystem = null;
    }
    this.currentWeather = "none";
  }

  applyWeatherForLocation(loc) {
    const BABYLON = window.BABYLON;
    this._lastLoc = loc;
    this.disposeWeather();
    if (!loc || this.quality === "low") return;

    let mode = "none";
    if (loc.id === "noah_world" || loc.id === "golgotha") mode = "rain";
    else if (loc.biome === "desert" || loc.id === "babel") mode = "sand";
    else if (loc.id === "eden" || loc.id === "new_jerusalem" || loc.id === "empty_tomb") mode = "motes";

    if (mode === "none") return;
    this.currentWeather = mode;

    const capacity = this.quality === "high" ? 260 : 120;
    const ps = new BABYLON.ParticleSystem(`weather_${mode}`, capacity, this.scene);

    // Tekstur partikel prosedural mini (tanpa download eksternal)
    const dt = new BABYLON.DynamicTexture(`ptex_${mode}`, 32, this.scene, false);
    const ctx = dt.getContext();
    ctx.clearRect(0, 0, 32, 32);
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 14);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    dt.update();
    ps.particleTexture = dt;

    ps.emitter = new BABYLON.Vector3(0, mode === "rain" ? 16 : 3.5, 0);
    ps.minEmitBox = new BABYLON.Vector3(-22, 0, -22);
    ps.maxEmitBox = new BABYLON.Vector3(22, 4, 22);

    if (mode === "rain") {
      ps.color1 = new BABYLON.Color4(0.75, 0.86, 1.0, 0.6);
      ps.color2 = new BABYLON.Color4(0.65, 0.78, 0.96, 0.4);
      ps.minSize = 0.08;
      ps.maxSize = 0.16;
      ps.minLifeTime = 0.8;
      ps.maxLifeTime = 1.4;
      ps.emitRate = capacity * 0.85;
      ps.direction1 = new BABYLON.Vector3(-0.6, -12, 0.4);
      ps.direction2 = new BABYLON.Vector3(0.4, -15, -0.4);
      ps.gravity = new BABYLON.Vector3(0, -9, 0);
    } else if (mode === "sand") {
      ps.color1 = new BABYLON.Color4(0.92, 0.78, 0.52, 0.42);
      ps.color2 = new BABYLON.Color4(0.84, 0.68, 0.42, 0.25);
      ps.minSize = 0.1;
      ps.maxSize = 0.24;
      ps.minLifeTime = 2.2;
      ps.maxLifeTime = 4.2;
      ps.emitRate = capacity * 0.35;
      ps.direction1 = new BABYLON.Vector3(2.2, -0.2, 0.8);
      ps.direction2 = new BABYLON.Vector3(3.8, 0.3, -0.8);
      ps.gravity = new BABYLON.Vector3(0, -0.05, 0);
    } else {
      // motes (cahaya lembut di Taman Eden / Kubur Kosong / Yerusalem Baru)
      ps.color1 = new BABYLON.Color4(1.0, 0.92, 0.62, 0.7);
      ps.color2 = new BABYLON.Color4(0.85, 0.98, 0.78, 0.45);
      ps.minSize = 0.1;
      ps.maxSize = 0.22;
      ps.minLifeTime = 2.8;
      ps.maxLifeTime = 5.0;
      ps.emitRate = capacity * 0.28;
      ps.direction1 = new BABYLON.Vector3(-0.4, 0.45, -0.4);
      ps.direction2 = new BABYLON.Vector3(0.4, 0.85, 0.4);
      ps.gravity = new BABYLON.Vector3(0, 0.02, 0);
    }

    ps.start();
    this.particleSystem = ps;
  }

  update(dt) {
    if (!this.dayCycleEnabled || !this.engineHost?.sunLight || !this.engineHost?.scene) return;
    const BABYLON = window.BABYLON;
    this.timeOfDay = (this.timeOfDay + dt * this.cycleSpeed) % 1;

    // Elevasi matahari sinus: 0.25 fajar -> 0.5 tengah hari -> 0.75 senja
    const sunPhase = (this.timeOfDay - 0.25) * Math.PI * 2;
    const elevation = Math.sin(sunPhase);
    const dayFactor = Math.max(0, Math.min(1, (elevation + 0.18) / 1.18));

    this.engineHost.sunLight.direction = new BABYLON.Vector3(
      -Math.cos(sunPhase) * 0.8,
      -Math.max(0.18, elevation + 0.3),
      -0.45
    );
    this.engineHost.sunLight.intensity = 0.35 + dayFactor * 1.1;
    this.engineHost.hemiLight.intensity = 0.38 + dayFactor * 0.58;

    const skyR = 0.08 + dayFactor * 0.56;
    const skyG = 0.11 + dayFactor * 0.65;
    const skyB = 0.22 + dayFactor * 0.72;
    this.engineHost.scene.clearColor = new BABYLON.Color4(skyR, skyG, skyB, 1);
    this.engineHost.scene.fogColor = new BABYLON.Color3(skyR * 1.05, skyG * 1.05, skyB * 1.02);
  }
}
