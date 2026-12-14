/* ==========================================================================
   music.js — Trilha Sonora Procedural Medieval / Soulsborne (Web Audio API)
   10 Temas Exclusivos por Fase + Tema do Menu + Camada Dinâmica de Boss
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  // Conversão nota MIDI -> Hz
  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /* ========================================================================
     COMPOSIÇÕES EXCLUSIVAS (Menu + 10 Fases)
     Cada tema define: nome, bpm, compasso (stepsPerBar), progressões de baixo,
     acordes (pad/coro), melodia principal, contra-melodia/arpejo, timbres e percussão.
     ======================================================================== */
  const TRACKS = {
    menu: {
      name: 'Crônicas de Velkar',
      subtitle: 'Tema da Pira',
      bpm: 72,
      stepsPerBar: 8,
      padVoice: 'choir',
      leadVoice: 'flute',
      arpVoice: 'harp',
      drumStyle: 'none',
      bass: [50, null, null, null, 45, null, null, null, 46, null, null, null, 48, null, 45, null],
      chords: [
        [50, 57, 62, 65],
        [45, 52, 57, 60],
        [46, 53, 58, 62],
        [48, 55, 60, 64]
      ],
      arp: [
        62, 65, 69, 74, 69, 65, 62, 57,
        60, 64, 69, 72, 69, 64, 60, 57,
        58, 62, 65, 70, 65, 62, 58, 53,
        60, 64, 67, 72, 69, 64, 60, 55
      ],
      melody: [
        74, null, 72, 74, 77, null, 76, null,
        72, null, null, 69, 72, null, null, null,
        70, null, 69, 70, 74, null, 72, null,
        69, null, 67, null, 69, null, null, null
      ]
    },

    // FASE 1: Vila dos Esquecidos — Medieval sombrio com alaúde, flauta e tambor suave (A Dorian)
    stage_1: {
      name: 'Lamento da Vila Cinzenta',
      subtitle: 'Alaúde & Flauta Medieval',
      bpm: 88,
      stepsPerBar: 8,
      padVoice: 'strings',
      leadVoice: 'flute',
      arpVoice: 'lute',
      drumStyle: 'folk',
      bass: [45, null, null, 45, 43, null, null, 43, 41, null, null, 41, 40, null, 43, null],
      chords: [
        [45, 52, 57, 60],
        [43, 50, 55, 59],
        [41, 48, 53, 57],
        [40, 47, 52, 56]
      ],
      arp: [
        57, 60, 64, 60, 57, 64, 60, 57,
        55, 59, 62, 59, 55, 62, 59, 55,
        53, 57, 60, 57, 53, 60, 57, 53,
        52, 56, 59, 64, 59, 56, 52, 47
      ],
      melody: [
        69, null, 72, null, 71, 69, 67, null,
        64, null, 67, 69, 67, null, null, null,
        65, null, 69, null, 67, 65, 64, null,
        64, 62, 64, null, 59, null, null, null
      ]
    },

    // FASE 2: Floresta dos Sussurros — Harpa mística, flauta etérea e cordas graves (E Dorian)
    stage_2: {
      name: 'Ecos do Bosque Antigo',
      subtitle: 'Harpa Mística & Ventos',
      bpm: 82,
      stepsPerBar: 8,
      padVoice: 'strings',
      leadVoice: 'flute',
      arpVoice: 'harp',
      drumStyle: 'tribal',
      bass: [40, null, null, null, 43, null, null, null, 42, null, null, null, 38, null, 40, null],
      chords: [
        [40, 47, 52, 55],
        [43, 50, 55, 59],
        [42, 49, 54, 57],
        [38, 45, 50, 54]
      ],
      arp: [
        64, 67, 71, 76, 71, 67, 64, 59,
        67, 71, 74, 79, 74, 71, 67, 62,
        66, 69, 73, 78, 73, 69, 66, 61,
        62, 66, 69, 74, 71, 69, 66, 62
      ],
      melody: [
        76, null, 74, 71, 74, null, 71, null,
        67, null, 69, 71, 74, null, null, null,
        73, null, 71, 69, 71, null, 66, null,
        69, null, 66, 64, 64, null, null, null
      ]
    },

    // FASE 3: Pântano da Podridão — Violoncelo denso, coro inquietante e percussão ritual (C# Phrygian)
    stage_3: {
      name: 'Marcha da Podridão Escarlate',
      subtitle: 'Coro Profano & Tambores',
      bpm: 84,
      stepsPerBar: 8,
      padVoice: 'choir',
      leadVoice: 'cello',
      arpVoice: 'lute',
      drumStyle: 'tribal',
      bass: [37, null, 37, null, 38, null, null, 37, 35, null, 35, null, 37, null, 38, null],
      chords: [
        [37, 44, 49, 52],
        [38, 45, 50, 53],
        [35, 42, 47, 50],
        [37, 44, 49, 53]
      ],
      arp: [
        49, 52, 56, 52, 50, 52, 56, 49,
        50, 53, 57, 53, 50, 53, 57, 50,
        47, 50, 54, 50, 47, 50, 54, 47,
        49, 53, 56, 53, 50, 49, 44, 49
      ],
      melody: [
        61, null, 62, null, 61, 59, 56, null,
        62, null, 64, 62, 61, null, null, null,
        59, null, 61, 59, 57, null, 56, null,
        57, 56, 53, null, 49, null, null, null
      ]
    },

    // FASE 4: Catacumbas de Carthus — Órgão gótico, sinos fúnebres e cordas sombrias (D Harmonic Minor)
    stage_4: {
      name: 'Cripta dos Reis Mortos',
      subtitle: 'Órgão Gótico & Sinos',
      bpm: 78,
      stepsPerBar: 8,
      padVoice: 'organ',
      leadVoice: 'bell',
      arpVoice: 'harp',
      drumStyle: 'march',
      bass: [38, null, null, 38, 34, null, null, 34, 33, null, null, 33, 38, null, 37, null],
      chords: [
        [38, 45, 50, 53],
        [34, 41, 46, 50],
        [33, 40, 45, 49],
        [38, 45, 50, 53]
      ],
      arp: [
        50, 53, 57, 61, 62, 57, 53, 50,
        46, 50, 53, 58, 53, 50, 46, 41,
        45, 49, 52, 57, 61, 57, 52, 49,
        50, 53, 57, 62, 61, 57, 53, 50
      ],
      melody: [
        74, null, null, 73, 74, null, 69, null,
        70, null, 69, 65, 69, null, null, null,
        69, null, 67, 65, 64, null, 61, null,
        62, null, null, 69, 62, null, null, null
      ]
    },

    // FASE 5: Muralhas de Stormveil — Trompas medievais épicas, cordas de guerra e marcha (D Minor — estilo Elden Ring!)
    stage_5: {
      name: 'Bastilha da Tempestade',
      subtitle: 'Trompas de Guerra & Cordas',
      bpm: 102,
      stepsPerBar: 8,
      padVoice: 'strings',
      leadVoice: 'brass',
      arpVoice: 'lute',
      drumStyle: 'war',
      bass: [38, null, 38, 41, 45, null, 43, null, 46, null, 46, 45, 43, null, 40, null],
      chords: [
        [38, 45, 50, 53],
        [45, 52, 57, 60],
        [46, 53, 58, 62],
        [40, 45, 52, 55]
      ],
      arp: [
        50, 57, 62, 57, 53, 57, 62, 57,
        57, 60, 64, 60, 57, 60, 64, 60,
        58, 62, 65, 62, 58, 62, 65, 62,
        55, 57, 61, 64, 61, 57, 55, 52
      ],
      melody: [
        62, null, 65, 69, 74, null, 72, null,
        69, null, 67, 69, 72, null, null, null,
        70, null, 69, 65, 67, null, 69, null,
        64, null, 61, null, 62, null, null, null
      ]
    },

    // FASE 6: Ponte de Irithyll — Valsa congelada em 3/4 (6 passos), celesta/harpa e coro (F# Minor — Irithyll/Dancer vibe!)
    stage_6: {
      name: 'Valsa da Lua Gélida',
      subtitle: 'Valsa Gótica & Coro Lunar',
      bpm: 96,
      stepsPerBar: 6,
      padVoice: 'choir',
      leadVoice: 'celesta',
      arpVoice: 'harp',
      drumStyle: 'waltz',
      bass: [42, null, null, 40, null, null, 38, null, null, 37, null, null],
      chords: [
        [42, 49, 54, 57],
        [40, 47, 52, 56],
        [38, 45, 50, 54],
        [37, 44, 49, 53]
      ],
      arp: [
        54, 57, 61, 66, 61, 57,
        52, 56, 59, 64, 59, 56,
        50, 54, 57, 62, 57, 54,
        49, 53, 56, 61, 56, 53
      ],
      melody: [
        73, null, 76, 78, null, 76,
        73, null, 71, 68, null, null,
        69, null, 71, 74, null, 73,
        71, null, 68, 66, null, null
      ]
    },

    // FASE 7: Cidadela de Caelora — Arpejos arcanos cintilantes, coro celeste e celesta (B Minor)
    stage_7: {
      name: 'Nocturno de Vidro-Estelar',
      subtitle: 'Harpa Arcana & Coro Estelar',
      bpm: 92,
      stepsPerBar: 8,
      padVoice: 'choir',
      leadVoice: 'celesta',
      arpVoice: 'harp',
      drumStyle: 'folk',
      bass: [47, null, null, 47, 43, null, null, 43, 45, null, null, 45, 42, null, 46, null],
      chords: [
        [47, 54, 59, 62],
        [43, 50, 55, 59],
        [45, 52, 57, 61],
        [42, 49, 54, 58]
      ],
      arp: [
        59, 62, 66, 71, 74, 71, 66, 62,
        55, 59, 62, 67, 71, 67, 62, 59,
        57, 61, 64, 69, 73, 69, 64, 61,
        54, 58, 61, 66, 70, 66, 61, 58
      ],
      melody: [
        71, null, 74, 78, 76, null, 74, null,
        71, null, 67, 71, 74, null, null, null,
        73, null, 76, 74, 73, null, 69, null,
        70, null, 66, null, 71, null, null, null
      ]
    },

    // FASE 8: Monte Gelmir — Metais pesados vulcânicos, tímpanos de guerra e órgão blasfemo (C Phrygian Dominant)
    stage_8: {
      name: 'Forja da Blasfêmia',
      subtitle: 'Tímpanos Vulcânicos & Metais',
      bpm: 108,
      stepsPerBar: 8,
      padVoice: 'organ',
      leadVoice: 'brass',
      arpVoice: 'cello',
      drumStyle: 'war',
      bass: [36, 36, null, 37, 36, null, 34, null, 37, 37, null, 36, 34, null, 31, null],
      chords: [
        [36, 43, 48, 52],
        [37, 44, 49, 53],
        [34, 41, 46, 49],
        [36, 43, 48, 52]
      ],
      arp: [
        48, 52, 55, 52, 49, 52, 55, 48,
        49, 53, 56, 53, 49, 53, 56, 49,
        46, 49, 53, 49, 46, 49, 53, 46,
        48, 52, 55, 56, 55, 52, 49, 48
      ],
      melody: [
        60, null, 61, 64, 67, null, 68, null,
        64, null, 61, 60, 61, null, null, null,
        65, null, 64, 61, 60, null, 58, null,
        61, null, 60, 55, 60, null, null, null
      ]
    },

    // FASE 9: Ruínas de Farum Azula — Tempestade dracônica! Cordas agitadas, metais e sinos (G Minor)
    stage_9: {
      name: 'Trono do Ciclone Eterno',
      subtitle: 'Sinfonia Dracônica & Trovões',
      bpm: 114,
      stepsPerBar: 8,
      padVoice: 'choir',
      leadVoice: 'brass',
      arpVoice: 'strings_staccato',
      drumStyle: 'war',
      bass: [43, null, 43, 43, 39, null, 39, 39, 41, null, 41, 41, 38, null, 42, null],
      chords: [
        [43, 50, 55, 58],
        [39, 46, 51, 55],
        [41, 48, 53, 57],
        [38, 45, 50, 54]
      ],
      arp: [
        55, 58, 62, 67, 62, 58, 55, 62,
        51, 55, 58, 63, 58, 55, 51, 58,
        53, 57, 60, 65, 60, 57, 53, 60,
        54, 57, 62, 66, 62, 57, 54, 50
      ],
      melody: [
        67, null, 70, 74, 79, null, 77, null,
        75, null, 74, 70, 72, null, null, null,
        74, null, 72, 69, 70, null, 67, null,
        66, null, 69, 74, 67, null, null, null
      ]
    },

    // FASE 10: Trono da Árvore-Pira — Épico final
    stage_10: {
      name: 'Hino da Árvore-Pira',
      subtitle: 'Orquestra do Trono',
      bpm: 106,
      stepsPerBar: 8,
      padVoice: 'choir',
      leadVoice: 'brass',
      arpVoice: 'harp',
      drumStyle: 'epic',
      bass: [40, null, 40, 43, 47, null, 45, null, 48, null, 48, 47, 45, null, 47, null],
      chords: [
        [40, 47, 52, 55],
        [47, 54, 59, 62],
        [48, 55, 60, 64],
        [45, 52, 57, 60]
      ],
      arp: [
        64, 67, 71, 76, 71, 67, 64, 59,
        66, 71, 74, 78, 74, 71, 66, 59,
        64, 67, 72, 76, 72, 67, 64, 60,
        64, 69, 72, 76, 71, 69, 66, 64
      ],
      melody: [
        76, null, 74, 71, 76, null, 79, null,
        78, null, 74, null, 71, null, null, null,
        72, null, 76, 74, 72, null, 69, null,
        71, null, 66, null, 64, null, null, null
      ],
      // Motivo melancólico estilo "Plin Plin Plon" de piano/sino nos compassos pares!
      cinderMotif: [
        76, null, 71, null, 64, null, null, null,
        74, null, 71, null, 67, null, null, null,
        72, null, 67, null, 64, null, null, null,
        71, null, 66, null, 64, null, null, null
      ]
    },

    // FASE 11 (EXTRA): O Eclipse Primordial — Réquiem Apocalíptico do Colosso
    stage_11: {
      name: 'Réquiem do Eclipse',
      subtitle: 'Hino Abissal do Colosso',
      bpm: 112,
      stepsPerBar: 8,
      padVoice: 'organ',
      leadVoice: 'brass',
      arpVoice: 'choir',
      drumStyle: 'epic',
      bass: [38, null, 38, 39, 41, null, 38, null, 36, null, 36, 38, 33, null, 37, null],
      chords: [
        [38, 45, 50, 53],
        [39, 46, 51, 55],
        [36, 43, 48, 51],
        [33, 40, 45, 49]
      ],
      arp: [
        62, 65, 69, 74, 70, 69, 65, 62,
        63, 67, 70, 75, 70, 67, 63, 58,
        60, 63, 67, 72, 67, 63, 60, 55,
        61, 64, 69, 73, 69, 64, 61, 57
      ],
      melody: [
        74, null, 75, 74, 70, null, 69, null,
        75, null, 74, 70, 67, null, null, null,
        72, null, 70, 67, 69, null, 65, null,
        64, null, 69, 73, 74, null, null, null
      ]
    },

    // MODO EXTRA: Corte dos Senhores (Boss Rush) — Fanfarra sombria em Mi Menor
    stage_12: {
      name: 'Corte dos Senhores',
      subtitle: 'Marcha dos Lordes Caídos',
      bpm: 118,
      stepsPerBar: 8,
      padVoice: 'strings',
      leadVoice: 'brass',
      arpVoice: 'harp',
      drumStyle: 'epic',
      bass: [40, null, 40, 43, 45, null, 43, 40, 38, null, 38, 40, 35, null, 39, null],
      chords: [
        [40, 47, 52, 55],
        [43, 50, 55, 59],
        [45, 52, 57, 60],
        [47, 54, 59, 63]
      ],
      arp: [
        64, 67, 71, 76, 71, 67, 64, 59,
        67, 71, 74, 79, 74, 71, 67, 62,
        69, 72, 76, 81, 76, 72, 69, 64,
        71, 75, 78, 83, 78, 75, 71, 66
      ],
      melody: [
        76, null, 79, 78, 76, null, 71, null,
        74, null, 76, 79, 78, null, null, null,
        81, null, 79, 76, 74, null, 71, null,
        75, null, 78, 75, 76, null, null, null
      ]
    }
  };

  class MusicEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.dryGain = null;
      this.wetGain = null;

      this.enabled = true;
      this.muted = false;
      this.volume = 0.28;

      this.currentTrackId = null;
      this.bossIntensity = false;
      this.stepIndex = 0;
      this.nextNoteTime = 0;
      this.schedulerTimer = null;
      this.isPlaying = false;
    }

    ensureContext() {
      if (TD.audio && TD.audio.ctx) {
        this.ctx = TD.audio.ctx;
      } else if (!this.ctx) {
        if (TD.audio) {
          TD.audio.init();
          this.ctx = TD.audio.ctx;
        } else {
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
      }
      if (!this.ctx) return false;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (!this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.getTargetGain();

        // Reverb de catedral gerado proceduralmente
        this.reverbNode = this.createReverb(2.4, 2.6);
        this.dryGain = this.ctx.createGain();
        this.wetGain = this.ctx.createGain();
        this.dryGain.gain.value = 0.72;
        this.wetGain.gain.value = 0.42;

        this.dryGain.connect(this.masterGain);
        this.wetGain.connect(this.reverbNode);
        this.reverbNode.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }

      return true;
    }

    createReverb(duration, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.55;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    getTargetGain() {
      return this.enabled && !this.muted ? this.volume : 0.0001;
    }

    syncGain() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.getTargetGain(), now, 0.12);
    }

    setMuted(muted) {
      this.muted = !!muted;
      this.syncGain();
    }

    setVolume(vol) {
      const n = Number(vol);
      if (Number.isFinite(n)) {
        this.volume = Math.max(0, Math.min(1, n));
        this.syncGain();
      }
    }

    toggleMusic() {
      this.enabled = !this.enabled;
      this.syncGain();
      if (this.enabled && this.currentTrackId && !this.isPlaying) {
        this.startScheduler();
      }
      return this.enabled;
    }

    getTrackInfo(trackId) {
      const t = TRACKS[trackId || this.currentTrackId] || TRACKS.menu;
      return { id: trackId || this.currentTrackId || 'menu', name: t.name, subtitle: t.subtitle };
    }

    playTrack(trackId) {
      if (!TRACKS[trackId]) trackId = 'menu';
      const changed = this.currentTrackId !== trackId;
      this.currentTrackId = trackId;
      if (changed) {
        this.bossIntensity = false;
        this.stepIndex = 0;
      }

      if (!this.ensureContext()) return;
      this.syncGain();

      if (!this.isPlaying) {
        this.nextNoteTime = this.ctx.currentTime + 0.08;
        this.startScheduler();
      }
    }

    playStageTheme(stageId) {
      this.playTrack(`stage_${stageId}`);
    }

    setBossIntensity(active) {
      this.bossIntensity = !!active;
    }

    stop() {
      this.isPlaying = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    startScheduler() {
      this.stop();
      this.isPlaying = true;
      this.schedulerTimer = setInterval(() => this.schedule(), 45);
    }

    schedule() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      if (!this.enabled || this.muted) {
        this.nextNoteTime = this.ctx.currentTime + 0.1;
        return;
      }

      const track = TRACKS[this.currentTrackId] || TRACKS.menu;
      const effBpm = this.bossIntensity ? track.bpm * 1.12 : track.bpm;
      const stepDur = 60 / effBpm / 2; // colcheia

      // Evita acúmulo se aba ficou em background
      if (this.nextNoteTime < this.ctx.currentTime - 0.3) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextNoteTime < this.ctx.currentTime + 0.22) {
        this.playStep(track, this.stepIndex, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.stepIndex++;
      }
    }

    playStep(track, step, time, stepDur) {
      const barLen = track.stepsPerBar || 8;
      const totalPattern = barLen * 4;
      const localStep = step % totalPattern;
      const barIdx = Math.floor(localStep / barLen) % track.chords.length;
      const stepInBar = localStep % barLen;
      const cycle = Math.floor(step / totalPattern);

      // 1. Pad / Acorde sustentado no início de cada compasso
      if (stepInBar === 0) {
        const chord = track.chords[barIdx];
        const chordDur = stepDur * barLen * 1.05;
        this.playChordPad(chord, time, chordDur, track.padVoice, this.bossIntensity ? 0.22 : 0.16);

        // No Boss, reforça com coro dramático na oitava acima!
        if (this.bossIntensity && track.padVoice !== 'choir') {
          this.playChordPad(chord.map((n) => n + 12), time, chordDur, 'choir', 0.1);
        }
      }

      // 2. Linha de baixo
      const bassNote = track.bass[localStep % track.bass.length];
      if (bassNote) {
        this.playBass(bassNote, time, stepDur * 2.2, this.bossIntensity ? 0.34 : 0.26);
      }

      // 3. Arpejo / Ostinato medieval (alaúde, harpa, violoncelo staccato)
      if (track.arp && track.arp.length > 0) {
        const arpNote = track.arp[localStep % track.arp.length];
        if (arpNote) {
          this.playArp(arpNote, time, stepDur * 1.6, track.arpVoice, 0.16);
        }
      }

      // 4. Melodia principal (alterna suavemente entre ciclos para não cansar)
      if (track.melody && track.melody.length > 0) {
        const useCinder = track.cinderMotif && cycle % 2 === 1 && !this.bossIntensity;
        const melArr = useCinder ? track.cinderMotif : track.melody;
        const melNote = melArr[localStep % melArr.length];
        if (melNote) {
          const voice = useCinder ? 'celesta' : (this.bossIntensity && track.leadVoice === 'flute' ? 'brass' : track.leadVoice);
          this.playLead(melNote, time, stepDur * 2.6, voice, this.bossIntensity ? 0.26 : 0.2);
        }
      }

      // 5. Percussão medieval / guerra / boss
      this.playPercussion(track.drumStyle, stepInBar, barLen, time, this.bossIntensity);
    }

    /* ==================== SÍNTESE DE INSTRUMENTOS ==================== */
    connectOut(node, wetLevel = 1.0) {
      node.connect(this.dryGain);
      if (wetLevel > 0) {
        node.connect(this.wetGain);
      }
    }

    playChordPad(notes, time, dur, voice, vol) {
      const ctx = this.ctx;
      for (const midi of notes) {
        const freq = midiToFreq(midi);
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        if (voice === 'choir') {
          osc1.type = 'sawtooth';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(freq, time);
          osc2.frequency.setValueAtTime(freq * 1.004, time);
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(Math.min(1100, freq * 2.2), time);
          filter.Q.value = 1.8;
        } else if (voice === 'organ') {
          osc1.type = 'sawtooth';
          osc2.type = 'square';
          osc1.frequency.setValueAtTime(freq, time);
          osc2.frequency.setValueAtTime(freq * 2, time);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(950, time);
        } else {
          // strings ensemble
          osc1.type = 'sawtooth';
          osc2.type = 'sawtooth';
          osc1.frequency.setValueAtTime(freq * 0.997, time);
          osc2.frequency.setValueAtTime(freq * 1.003, time);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1250, time);
        }

        const perVoice = vol / notes.length;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(perVoice, time + Math.min(0.45, dur * 0.25));
        gain.gain.setValueAtTime(perVoice * 0.9, time + dur * 0.72);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        this.connectOut(gain, 1.0);

        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + dur + 0.05);
        osc2.stop(time + dur + 0.05);
      }
    }

    playBass(midi, time, dur, vol) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      sub.frequency.setValueAtTime(freq * 0.5, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, time);
      filter.frequency.exponentialRampToValueAtTime(140, time + dur);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      this.connectOut(gain, 0.5);

      osc.start(time);
      sub.start(time);
      osc.stop(time + dur + 0.04);
      sub.stop(time + dur + 0.04);
    }

    playArp(midi, time, dur, voice, vol) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      if (voice === 'lute') {
        osc.type = 'triangle';
        osc2.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, time);
        filter.frequency.exponentialRampToValueAtTime(420, time + dur * 0.8);
      } else if (voice === 'strings_staccato' || voice === 'cello') {
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 1.003, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, time);
        dur = dur * 0.65;
      } else {
        // harp
        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, time);
        filter.frequency.exponentialRampToValueAtTime(650, time + dur);
      }

      const g2 = ctx.createGain();
      g2.gain.value = 0.25;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
      this.connectOut(gain, 1.0);

      osc.start(time);
      osc2.start(time);
      osc.stop(time + dur + 0.05);
      osc2.stop(time + dur + 0.05);
    }

    playLead(midi, time, dur, voice, vol) {
      const ctx = this.ctx;
      const freq = midiToFreq(midi);

      if (voice === 'bell' || voice === 'celesta') {
        // Sinos góticos / celesta cristalina
        const ratios = voice === 'bell' ? [1, 2, 2.76] : [1, 2, 3];
        const amps = voice === 'bell' ? [1, 0.4, 0.22] : [1, 0.32, 0.12];
        ratios.forEach((r, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq * r, time);
          const v = vol * amps[idx] * 0.7;
          g.gain.setValueAtTime(0.0001, time);
          g.gain.linearRampToValueAtTime(v, time + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, time + dur * (idx === 0 ? 1.25 : 0.7));
          o.connect(g);
          this.connectOut(g, 1.0);
          o.start(time);
          o.stop(time + dur * 1.3);
        });
        return;
      }

      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      // Vibrato suave
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = voice === 'flute' ? 5.2 : 4.2;
      lfoGain.gain.value = freq * 0.006;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      if (voice === 'brass') {
        osc.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 1.005, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(360, time);
        filter.frequency.linearRampToValueAtTime(1650, time + 0.14);
        filter.frequency.exponentialRampToValueAtTime(750, time + dur);
      } else if (voice === 'cello') {
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 0.996, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, time);
      } else {
        // flauta medieval
        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, time);
      }

      const g2 = ctx.createGain();
      g2.gain.value = voice === 'flute' ? 0.14 : 0.45;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + (voice === 'brass' ? 0.09 : 0.06));
      gain.gain.setValueAtTime(vol * 0.85, time + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
      this.connectOut(gain, 1.0);

      lfo.start(time);
      osc.start(time);
      osc2.start(time);
      lfo.stop(time + dur + 0.05);
      osc.stop(time + dur + 0.05);
      osc2.stop(time + dur + 0.05);
    }

    playPercussion(style, stepInBar, barLen, time, boss) {
      if (style === 'none' && !boss) return;

      const hitTimpani = (pitch, vol) => {
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch * 1.45, time);
        osc.frequency.exponentialRampToValueAtTime(pitch, time + 0.14);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.36);
        osc.connect(gain);
        this.connectOut(gain, 0.6);
        osc.start(time);
        osc.stop(time + 0.4);
      };

      const hitRim = (vol) => {
        const ctx = this.ctx;
        const len = Math.floor(ctx.sampleRate * 0.07);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 1100;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
        src.connect(filt);
        filt.connect(gain);
        this.connectOut(gain, 0.3);
        src.start(time);
      };

      if (style === 'waltz') {
        if (stepInBar === 0) hitTimpani(72, boss ? 0.38 : 0.22);
        else if (stepInBar === 2 || stepInBar === 4) hitRim(boss ? 0.15 : 0.08);
        return;
      }

      if (style === 'folk') {
        if (stepInBar === 0) hitTimpani(78, boss ? 0.38 : 0.2);
        if (stepInBar === 4) hitTimpani(66, boss ? 0.32 : 0.14);
        if (stepInBar === 2 || stepInBar === 6) hitRim(boss ? 0.14 : 0.07);
      } else if (style === 'tribal' || style === 'march') {
        if (stepInBar === 0 || stepInBar === 3) hitTimpani(68, boss ? 0.42 : 0.25);
        if (stepInBar === 4) hitTimpani(58, boss ? 0.38 : 0.22);
        if (stepInBar === 6) hitRim(boss ? 0.16 : 0.1);
      } else if (style === 'war' || style === 'epic') {
        if (stepInBar === 0 || stepInBar === 4) hitTimpani(62, boss ? 0.48 : 0.34);
        if (stepInBar === 2 || stepInBar === 6 || (boss && stepInBar === 7)) hitRim(boss ? 0.2 : 0.12);
        if (boss && (stepInBar === 3 || stepInBar === 5)) hitTimpani(82, 0.28);
      }
    }
  }

  TD.music = new MusicEngine();
})(window);
