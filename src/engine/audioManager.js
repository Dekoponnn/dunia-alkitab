/**
 * Sistem Audio Atmosferik Prosedural (Web Audio API)
 * Ringan untuk perangkat Android, tanpa file audio eksternal besar.
 * Terdiri dari ambience angin/alam, alunan harpa/lyre kuno lembut, langkah kaki, dan efek interaksi.
 */

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.volume = 0.45;
    this.unlocked = false;
    this._ambientInterval = null;
    this._currentMood = "garden";
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      this.startAmbientLoop(this._currentMood);
    } catch {
      // abaikan jika Web Audio diblokir browser
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.08);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  startAmbientLoop(mood = "garden") {
    this._currentMood = mood;
    if (!this.unlocked || !this.ctx) return;
    if (this._ambientInterval) clearInterval(this._ambientInterval);

    // Skala pentatonik hangat ala timur tengah / kuno
    const scales = {
      garden: [293.66, 329.63, 392.0, 440.0, 523.25],
      wind: [220.0, 261.63, 293.66, 329.63, 392.0],
      water: [261.63, 329.63, 392.0, 493.88, 523.25],
      city: [246.94, 293.66, 329.63, 369.99, 440.0],
      heavenly: [329.63, 392.0, 493.88, 587.33, 659.25]
    };
    const notes = scales[mood] || scales.garden;

    this._ambientInterval = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const freq = notes[Math.floor(Math.random() * notes.length)];
      this._playTone(freq, 2.2, 0.045, "sine");
      if (Math.random() > 0.55) {
        setTimeout(() => {
          this._playTone(freq * 1.5, 1.9, 0.03, "triangle");
        }, 420);
      }
    }, 2800);
  }

  _playTone(freq, duration, peakGain, type = "sine") {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playSfx(kind) {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    switch (kind) {
      case "step":
        this._playTone(95 + Math.random() * 28, 0.08, 0.04, "triangle");
        break;
      case "jump":
        this._playTone(190, 0.16, 0.07, "sine");
        break;
      case "interact":
        this._playTone(523.25, 0.25, 0.08, "sine");
        setTimeout(() => this._playTone(659.25, 0.3, 0.08, "sine"), 90);
        break;
      case "discover":
        this._playTone(440, 0.28, 0.09, "triangle");
        setTimeout(() => this._playTone(554.37, 0.28, 0.09, "triangle"), 110);
        setTimeout(() => this._playTone(659.25, 0.5, 0.1, "sine"), 220);
        break;
      case "portal":
        this._playTone(293.66, 0.35, 0.09, "sine");
        setTimeout(() => this._playTone(587.33, 0.45, 0.09, "sine"), 120);
        break;
      case "error":
        this._playTone(185, 0.22, 0.08, "sawtooth");
        break;
      default:
        break;
    }
  }
}

export const audioManager = new AudioManager();
