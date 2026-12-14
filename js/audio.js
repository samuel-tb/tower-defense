/* ==========================================================================
   audio.js — Sintetizador Procedural Web Audio API (Soulsborne Dark Fantasy)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.volume = 0.35;
      this.lastPlay = {};
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
    }

    setVolume(vol) {
      const n = Number(vol);
      if (Number.isFinite(n)) {
        this.volume = Math.max(0, Math.min(1, n));
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    canPlay(key, minGapMs = 45) {
      if (this.muted || this.volume <= 0.001) return false;
      this.init();
      if (!this.ctx) return false;
      const now = performance.now();
      if (this.lastPlay[key] && now - this.lastPlay[key] < minGapMs) return false;
      this.lastPlay[key] = now;
      return true;
    }

    tone(type, freqStart, freqEnd, duration, gainVal = 0.25, delay = 0) {
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal * this.volume, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    noise(duration, filterFreq = 800, gainVal = 0.28, delay = 0) {
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, t0);
      filter.frequency.exponentialRampToValueAtTime(120, t0 + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal * this.volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    }

    play(effect) {
      switch (effect) {
        case 'click':
          if (!this.canPlay('click', 30)) return;
          this.tone('triangle', 520, 340, 0.06, 0.16);
          break;

        case 'build':
          if (!this.canPlay('build', 60)) return;
          this.tone('triangle', 180, 260, 0.11, 0.26);
          this.tone('sine', 392, 587, 0.14, 0.18, 0.06);
          break;

        case 'upgrade':
          if (!this.canPlay('upgrade', 80)) return;
          this.tone('triangle', 330, 440, 0.14, 0.22);
          this.tone('sine', 494, 659, 0.18, 0.22, 0.07);
          this.tone('sine', 659, 880, 0.25, 0.18, 0.14);
          break;

        case 'sell':
          if (!this.canPlay('sell', 60)) return;
          this.tone('sine', 660, 440, 0.12, 0.2);
          this.tone('sine', 880, 740, 0.12, 0.14, 0.06);
          break;

        case 'shoot_crossbow':
          if (!this.canPlay('crossbow', 55)) return;
          this.tone('triangle', 520, 170, 0.07, 0.14);
          break;

        case 'shoot_mortar':
          if (!this.canPlay('mortar', 110)) return;
          this.tone('sine', 160, 52, 0.2, 0.28);
          this.noise(0.18, 520, 0.2);
          break;

        case 'explosion':
          if (!this.canPlay('explosion', 90)) return;
          this.tone('sawtooth', 110, 32, 0.28, 0.25);
          this.noise(0.32, 680, 0.34);
          break;

        case 'shoot_ballista':
          if (!this.canPlay('ballista', 90)) return;
          this.tone('sawtooth', 260, 82, 0.15, 0.22);
          this.tone('triangle', 900, 320, 0.09, 0.14);
          break;

        case 'shoot_frost':
          if (!this.canPlay('frost', 80)) return;
          this.tone('sine', 960, 540, 0.16, 0.16);
          this.tone('triangle', 1280, 780, 0.14, 0.1, 0.03);
          break;

        case 'shoot_arcane':
          if (!this.canPlay('arcane', 70)) return;
          this.tone('sawtooth', 420, 680, 0.11, 0.14);
          this.tone('sine', 780, 340, 0.14, 0.12, 0.03);
          break;

        case 'bleed_proc':
          if (!this.canPlay('bleed', 100)) return;
          this.tone('sawtooth', 220, 95, 0.22, 0.26);
          this.noise(0.16, 1200, 0.22);
          break;

        case 'frost_proc':
          if (!this.canPlay('frost_proc', 100)) return;
          this.tone('sine', 1320, 660, 0.25, 0.22);
          this.tone('triangle', 880, 1480, 0.18, 0.16, 0.04);
          break;

        case 'enemy_die':
          if (!this.canPlay('die', 55)) return;
          this.tone('triangle', 260, 90, 0.11, 0.12);
          break;

        case 'rune_gain':
          if (!this.canPlay('rune', 90)) return;
          this.tone('sine', 740, 987, 0.14, 0.14);
          break;

        case 'leak':
          if (!this.canPlay('leak', 120)) return;
          this.tone('sawtooth', 165, 72, 0.34, 0.34);
          this.tone('sine', 110, 55, 0.36, 0.3, 0.05);
          break;

        case 'ability':
          if (!this.canPlay('ability', 100)) return;
          this.tone('sine', 293, 587, 0.28, 0.26);
          this.tone('triangle', 440, 880, 0.34, 0.22, 0.08);
          this.noise(0.24, 1000, 0.2, 0.04);
          break;

        case 'wave_start':
          if (!this.canPlay('wave', 200)) return;
          this.tone('triangle', 146.8, 146.8, 0.45, 0.26);
          this.tone('sine', 220, 220, 0.48, 0.22, 0.12);
          this.tone('triangle', 293.6, 293.6, 0.55, 0.2, 0.24);
          break;

        case 'boss_spawn':
          if (!this.canPlay('boss', 300)) return;
          this.tone('sawtooth', 73.4, 65.4, 0.9, 0.34);
          this.tone('triangle', 110, 98, 0.85, 0.26, 0.1);
          this.noise(0.6, 380, 0.25, 0.05);
          break;

        case 'boss_felled':
          if (!this.canPlay('felled', 300)) return;
          this.tone('triangle', 220, 220, 0.6, 0.26);
          this.tone('sine', 277.2, 277.2, 0.65, 0.24, 0.18);
          this.tone('sine', 329.6, 329.6, 0.75, 0.26, 0.36);
          this.tone('triangle', 440, 440, 1.1, 0.28, 0.55);
          break;

        case 'defeat':
          if (!this.canPlay('defeat', 300)) return;
          this.tone('sawtooth', 146.8, 110, 0.75, 0.28);
          this.tone('sine', 98, 65.4, 1.1, 0.3, 0.28);
          break;
      }
    }
  }

  TD.audio = new SoundEngine();
})(window);
