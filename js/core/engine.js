/* ==========================================================================
   engine.js — Motor Principal do Jogo (Loop, Combate, Status, Ondas, Bosses)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});
  const MAX_PARTICLES = 180;
  const MAX_FLOATING_TEXTS = 45;
  const MAX_EFFECTS = 90;

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return { x: ax, y: ay };
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return { x: ax + t * dx, y: ay + t * dy };
  }

  /*
   * Calcula os volumes de bloqueio (em elipses 2.5D) de QUALQUER obstáculo/prop do cenário,
   * impedindo que torres sejam erguidas sobre a base ou no meio do corpo visual 2.5D do prop.
   */
  TD.getPropBlockingZones = function (prop) {
    const r = prop.r || 18;
    const x = prop.x;
    const y = prop.y;
    switch (prop.type) {
      case 'swampPool':
      case 'lavaPool':
        return [{ x, y, rx: r * 1.08 + 16, ry: r * 0.78 + 14 }];
      case 'house':
        return [
          { x, y: y + 2, rx: r + 16, ry: r * 0.85 + 8 },
          { x, y: y - r * 0.72, rx: r + 12, ry: r * 0.92 + 6 }
        ];
      case 'castleTower':
        return [
          { x, y: y + 2, rx: r + 16, ry: r * 0.85 + 8 },
          { x, y: y - r * 0.9, rx: r + 10, ry: r * 1.05 + 6 }
        ];
      case 'erdtree':
        return [
          { x, y: y + 2, rx: r + 16, ry: r * 0.85 + 8 },
          { x, y: y - r * 0.92, rx: r + 16, ry: r * 1.1 + 8 }
        ];
      case 'tree':
        return [
          { x, y: y + 2, rx: r + 13, ry: r * 0.78 + 9 },
          { x, y: y - r * 0.82, rx: r + 11, ry: r * 0.95 + 6 }
        ];
      case 'deadTree':
        return [
          { x, y, rx: r + 13, ry: r * 0.8 + 9 },
          { x, y: y - r * 0.85, rx: r + 9, ry: r * 0.9 + 5 }
        ];
      case 'floatingRock':
        return [{ x, y: y - r * 0.45, rx: r + 15, ry: r + 10 }];
      case 'sarcophagus':
        return [{ x, y: y - 5, rx: r + 16, ry: r * 0.82 + 12 }];
      case 'crystal':
        return [
          { x, y, rx: r + 13, ry: r * 0.82 + 9 },
          { x, y: y - r * 0.65, rx: r + 9, ry: r * 0.85 + 6 }
        ];
      case 'pillar':
        return [
          { x, y, rx: r + 13, ry: r * 0.82 + 9 },
          { x, y: y - r * 0.95, rx: r + 9, ry: r * 0.95 + 6 }
        ];
      case 'ruinStone':
        return [{ x, y: y - 7, rx: r + 14, ry: r * 0.95 + 10 }];
      case 'grave':
        return [{ x, y: y - 6, rx: r + 11, ry: r * 0.9 + 9 }];
      case 'banner':
        return [{ x, y: y - 12, rx: r + 10, ry: r + 12 }];
      case 'lampPost':
        return [{ x, y: y - 13, rx: r + 10, ry: r + 13 }];
      case 'torch':
        return [{ x, y: y - 8, rx: r + 10, ry: r + 10 }];
      default:
        return [{ x, y: y - r * 0.35, rx: r + 14, ry: r + 10 }];
    }
  };

  TD.isPointBlockedByProp = function (x, y, prop) {
    const zones = TD.getPropBlockingZones(prop);
    for (const z of zones) {
      const nx = (x - z.x) / Math.max(1, z.rx);
      const ny = (y - z.y) / Math.max(1, z.ry);
      if (nx * nx + ny * ny < 1) return true;
    }
    return false;
  };

  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.renderer = new TD.GameRenderer(canvas);
      this.cb = callbacks || {};

      this.stage = null;
      this.pathData = [];
      this.running = false;
      this.paused = false;
      this.speed = 1;
      this.rafId = null;
      this.lastFrameTime = 0;
      this.elapsed = 0;

      this.nextId = 1;
      this.mouse = { x: 0, y: 0, inside: false };

      this.resetState();
    }

    resetState() {
      this.runes = 0;
      this.lives = 20;
      this.maxLives = 20;
      this.waveIndex = 0;      // 0 antes da onda 1; 1..5 nas ondas normais; 6+ no Infinito
      this.endlessMode = false;
      this.gameOver = false;
      this.victoryAchieved = false;

      this.kills = 0;
      this.totalRunesEarned = 0;
      this.totalDamageDealt = 0;
      this.damageByTowerType = {
        crossbow: 0,
        mortar: 0,
        ballista: 0,
        frost: 0,
        arcane: 0,
        shrine: 0,
        ability: 0
      };
      this.damageByReaction = {
        shatter: 0,
        thermal_shock: 0,
        corrupt_blood: 0,
        conductivity: 0
      };
      this.reactionCounts = {
        shatter: 0,
        thermal_shock: 0,
        corrupt_blood: 0,
        conductivity: 0
      };
      this.retiredTowers = [];

      this.towers = [];
      this.enemies = [];
      this.projectiles = [];
      this.effects = [];
      this.particles = [];
      this.zones = [];
      this.craters = [];
      this.summons = [];
      this.floatingTexts = [];

      this.dailyTrial = null;

      this.spawnQueue = [];
      this.waveTotalEnemies = 0;
      this.waveActive = false;
      this.intermissionTimer = 0;
      this.autoWave = !!(TD.storage && TD.storage.data && TD.storage.data.autoWave);

      this.selectedTower = null;
      this.selectedEnemy = null;
      this.previewUpgradeRange = null;
      this.placingTowerId = null;
      this.placingTowerPreset = { level: 1, branch: null };
      this.targetingAbilityId = null;
      this.settingRallyTower = null;
      this.touchPreview = null;
      this.upgradedAnyTower = false;

      this.shakeTime = 0;
      this.shakeDuration = 0;
      this.shakeIntensity = 0;

      this.equippedRelicIds = [];
      this.activeOathIds = [];
      this.relicBonuses = TD.computeRelicBonuses ? TD.computeRelicBonuses([]) : {
        startRunes: 0, upgradeDiscount: 0, bossDamageBonus: 0,
        abilityCooldownReduction: 0, killRuneBonus: 0, extraLives: 0, rangeBonusTypes: {}
      };
      this.oathMods = TD.computeOathModifiers ? TD.computeOathModifiers([]) : {
        enemyHpMult: 1, forceMaxLives: 0, disableAbilities: false, count: 0, list: []
      };

      // Habilidades ativas (resetadas a cada fase: precisam ser compradas com Runas!)
      this.abilities = {};
      for (const ab of TD.ABILITIES) {
        this.abilities[ab.id] = {
          unlocked: false,
          cooldown: 0
        };
      }

      this.globalFrostTimer = 0;
      this.goldenVowTimer = 0;
      this.doubleRunesTimer = 0;
    }

    loadStage(stageId, startEndless = false, options = {}) {
      const stage = (stageId === 12 || stageId === 'boss_rush') && TD.BOSS_RUSH_STAGE
        ? TD.BOSS_RUSH_STAGE
        : (TD.STAGES.find((s) => s.id === stageId) || TD.STAGES[0]);
      this.stage = stage;
      this.resetState();
      this.endlessMode = !!startEndless;

      const dailyTrial = options && options.dailyTrial ? options.dailyTrial : null;
      this.dailyTrial = dailyTrial;

      // Carrega Relíquias equipadas e Juramentos ativos (Provação Diária usa Juramentos da seed do dia)
      this.equippedRelicIds = Array.isArray(options.equippedRelicIds)
        ? [...options.equippedRelicIds]
        : (TD.storage ? TD.storage.getEquippedRelics() : []);
      this.activeOathIds = dailyTrial
        ? [...(dailyTrial.oathIds || [])]
        : Array.isArray(options.activeOathIds)
          ? [...options.activeOathIds]
          : ((!stage.isExtraChallenge && !stage.isBossRush) && TD.storage ? TD.storage.getActiveOaths() : []);
      this.relicBonuses = TD.computeRelicBonuses ? TD.computeRelicBonuses(this.equippedRelicIds) : this.relicBonuses;
      this.oathMods = TD.computeOathModifiers ? TD.computeOathModifiers(this.activeOathIds) : this.oathMods;

      const mod = dailyTrial && dailyTrial.modifier ? dailyTrial.modifier : null;
      const startBase = stage.infiniteRunes
        ? stage.startRunes
        : Math.round((stage.startRunes + (this.relicBonuses.startRunes || 0)) * ((mod && mod.startRunesMult) || 1));
      this.runes = startBase;
      const baseLives = stage.lives + (stage.isExtraChallenge ? 0 : (this.relicBonuses.extraLives || 0));
      this.maxLives = this.oathMods.forceMaxLives > 0 ? this.oathMods.forceMaxLives : baseLives;
      this.lives = this.maxLives;
      this.speed = 1;
      this.paused = false;

      // Na Fase Extra com Runas Infinitas, todos os 4 Encantamentos já começam desbloqueados!
      if (stage.infiniteRunes && !this.oathMods.disableAbilities) {
        for (const ab of TD.ABILITIES) {
          this.abilities[ab.id].unlocked = true;
          this.abilities[ab.id].cooldown = 0;
        }
      }

      this.precomputePaths();
      if (TD.art && TD.art.preloadStageAssets) {
        TD.art.preloadStageAssets(stage);
      }
      this.renderer.initStage(stage);

      if (TD.music) {
        TD.music.playStageTheme(stage.id);
        TD.music.setBossIntensity(false);
      }

      if (!this.running) {
        this.running = true;
        this.lastFrameTime = performance.now();
        this.loop(this.lastFrameTime);
      }

      if (!options.fromCheckpoint) {
        this.emitChange();
      }
    }

    loadDailyTrial(trialObj = null) {
      const trial = trialObj || (TD.getDailyTrial ? TD.getDailyTrial() : null);
      if (!trial) return;
      this.loadStage(trial.stageId, false, { dailyTrial: trial });
      this.showBanner('PROVAÇÃO DIÁRIA', `${trial.modifier.name} • ${trial.dateLabel}`, 'gold', 2.8);
    }

    getDailyModifier() {
      return this.dailyTrial && this.dailyTrial.modifier ? this.dailyTrial.modifier : null;
    }

    isTowerAllowed(towerId) {
      const mod = this.getDailyModifier();
      if (mod && Array.isArray(mod.allowedTowers) && mod.allowedTowers.length > 0) {
        return mod.allowedTowers.includes(towerId);
      }
      return true;
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    precomputePaths() {
      this.pathData = this.stage.paths.map((pts) => {
        const segs = [];
        let total = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          segs.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, len, startDist: total });
          total += len;
        }
        return { pts, segs, total };
      });
    }

    samplePath(pathIndex, dist) {
      const p = this.pathData[pathIndex] || this.pathData[0];
      if (dist <= 0) return { x: p.pts[0].x, y: p.pts[0].y, done: false, progress: 0 };
      if (dist >= p.total) {
        const last = p.pts[p.pts.length - 1];
        return { x: last.x, y: last.y, done: true, progress: 1 };
      }
      for (const s of p.segs) {
        if (dist <= s.startDist + s.len) {
          const t = (dist - s.startDist) / Math.max(0.001, s.len);
          return {
            x: s.ax + (s.bx - s.ax) * t,
            y: s.ay + (s.by - s.ay) * t,
            done: false,
            progress: dist / p.total
          };
        }
      }
      const last = p.pts[p.pts.length - 1];
      return { x: last.x, y: last.y, done: true, progress: 1 };
    }

    findNearestPathPoint(x, y) {
      let best = { x, y, dist: Infinity };
      for (const p of this.pathData) {
        for (const s of p.segs) {
          const pt = closestPointOnSegment(x, y, s.ax, s.ay, s.bx, s.by);
          // Ignora bordas fora do mapa
          if (pt.x < 30 || pt.x > 920 || pt.y < 30 || pt.y > 550) continue;
          const d = Math.hypot(x - pt.x, y - pt.y);
          if (d < best.dist) {
            best = { x: pt.x, y: pt.y, dist: d };
          }
        }
      }
      return best;
    }

    loop(now) {
      if (!this.running) return;
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;

      if (!this.paused && !this.gameOver) {
        if (this.shakeTime > 0) {
          this.shakeTime = Math.max(0, this.shakeTime - rawDt);
        }
        const simDt = rawDt * this.speed;
        // Sub-passos para manter física estável em 2x/3x
        const steps = this.speed >= 3 ? 3 : this.speed >= 2 ? 2 : 1;
        const stepDt = simDt / steps;
        for (let i = 0; i < steps; i++) {
          this.update(stepDt);
        }
      }

      this.renderer.render(this, now / 1000);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    /* ==================== CONTROLES E AÇÕES DO JOGADOR ==================== */
    isInfiniteRunes() {
      return !!(this.stage && this.stage.infiniteRunes);
    }

    hasEnoughRunes(cost) {
      return this.isInfiniteRunes() || Math.floor(this.runes) >= Math.round(cost);
    }

    spendRunes(cost) {
      if (!this.isInfiniteRunes()) {
        this.runes = Math.max(0, Math.round(this.runes - Math.round(cost)));
      }
    }

    isPresetAvailable(towerId, level, branch) {
      if (level <= 1) return true;
      if (this.stage && this.stage.unlockAllPresets) return true;
      return TD.storage ? TD.storage.hasBlueprint(towerId, level, branch) : false;
    }

    setSpeed(newSpeed) {
      this.speed = newSpeed;
      this.emitChange();
    }

    cycleSpeed() {
      this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1;
      TD.audio.play('click');
      this.emitChange();
      return this.speed;
    }

    togglePause() {
      if (this.gameOver) return;
      this.paused = !this.paused;
      TD.audio.play('click');
      this.emitChange();
    }

    toggleAutoWave() {
      this.autoWave = !this.autoWave;
      if (TD.storage) TD.storage.setPreference('autoWave', this.autoWave);
      if (this.autoWave && !this.waveActive && this.waveIndex > 0 && this.intermissionTimer > 1.5) {
        this.intermissionTimer = 1.2;
      }
      TD.audio.play('click');
      this.emitChange();
      return this.autoWave;
    }

    setUpgradeRangePreview(range) {
      this.previewUpgradeRange = Number.isFinite(range) && range > 0 ? range : null;
    }

    triggerShake(intensity = 4, duration = 0.2) {
      if (TD.storage && TD.storage.data && TD.storage.data.screenShake === false) return;
      if (intensity >= this.shakeIntensity || this.shakeTime <= 0) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
        this.shakeTime = duration;
      }
    }

    getUpgradeCost(baseCost, tower = null) {
      let disc = (this.relicBonuses && this.relicBonuses.upgradeDiscount) || 0;
      const mod = this.getDailyModifier();
      if (mod && mod.upgradeDiscount) disc += mod.upgradeDiscount;
      const tgtTower = tower || this.selectedTower;
      if (tgtTower && tgtTower.terrainSpot === 'ruined_forge') {
        const sDef = TD.getTerrainSpotDef ? TD.getTerrainSpotDef('ruined_forge') : null;
        disc += (sDef && sDef.upgradeDiscount) || 0.15;
      }
      disc = Math.min(0.45, disc);
      return Math.max(1, Math.round(baseCost * (1 - disc)));
    }

    selectTowerToPlace(towerId, level = null, branch = null) {
      if (!this.isTowerAllowed(towerId)) {
        this.addFloatingText(480, 120, 'Torre selada nesta Provação', '#f87171', true, true);
        return;
      }
      this.targetingAbilityId = null;
      this.settingRallyTower = null;
      this.touchPreview = null;
      this.selectedEnemy = null;
      this.previewUpgradeRange = null;
      const autoLevel = level === null;
      const desiredLevel = autoLevel ? (this.stage && this.stage.unlockAllPresets ? 4 : 1) : level;
      const desiredBranch = autoLevel ? (desiredLevel >= 3 ? 'A' : null) : branch;

      if (this.placingTowerId === towerId && autoLevel) {
        this.placingTowerId = null;
        this.placingTowerPreset = { level: 1, branch: null };
      } else {
        this.placingTowerId = towerId;
        this.selectedTower = null;
        if (this.isPresetAvailable(towerId, desiredLevel, desiredBranch)) {
          this.placingTowerPreset = { level: desiredLevel, branch: desiredBranch };
        } else {
          this.placingTowerPreset = { level: 1, branch: null };
        }
      }
      TD.audio.play('click');
      this.emitChange();
    }

    setPlacingPreset(level, branch = null) {
      if (!this.placingTowerId) return;
      if (!this.isPresetAvailable(this.placingTowerId, level, branch)) return;
      this.placingTowerPreset = { level, branch };
      TD.audio.play('click');
      this.emitChange();
    }

    getPlacingPresetInfo() {
      if (!this.placingTowerId) return null;
      const p = this.placingTowerPreset || { level: 1, branch: null };
      return TD.getTowerPresetInfo(this.placingTowerId, p.level, p.branch);
    }

    cancelSelection() {
      this.placingTowerId = null;
      this.placingTowerPreset = { level: 1, branch: null };
      this.targetingAbilityId = null;
      this.settingRallyTower = null;
      this.touchPreview = null;
      this.selectedTower = null;
      this.selectedEnemy = null;
      this.previewUpgradeRange = null;
      this.emitChange();
    }

    getTerrainSpotAt(x, y, snapRadius = 24, ignoreTower = null) {
      if (!this.stage || !Array.isArray(this.stage.terrainSpots)) return null;
      let best = null;
      let bestD = snapRadius;
      for (const spot of this.stage.terrainSpots) {
        const d = Math.hypot(x - spot.x, y - spot.y);
        if (d <= bestD) {
          const occupied = this.towers.some((t) => t !== ignoreTower && Math.hypot(t.x - spot.x, t.y - spot.y) < 28);
          if (!occupied) {
            best = spot;
            bestD = d;
          }
        }
      }
      return best;
    }

    resolvePlacementCoords(x, y) {
      const spot = this.getTerrainSpotAt(x, y, 24);
      if (spot) return { x: spot.x, y: spot.y, spot };
      return { x, y, spot: null };
    }

    startRallyTargeting(tower = null) {
      const t = tower || this.selectedTower;
      if (!t || t.type !== 'shrine' || this.gameOver) return;
      const st = this.getTowerStats(t);
      if (!st || !(st.summonCount > 0)) return;
      this.placingTowerId = null;
      this.targetingAbilityId = null;
      this.touchPreview = null;
      this.selectedTower = t;
      this.settingRallyTower = this.settingRallyTower === t ? null : t;
      TD.audio.play('click');
      this.emitChange();
    }

    resolveRallyPoint(tower, x, y) {
      if (!tower) return { ok: false, x, y, distFromTower: Infinity };
      const snap = this.findNearestPathPoint(x, y);
      const maxRange = this.getTowerEffectiveRange(tower) + 75;
      const distFromTower = Math.hypot(snap.x - tower.x, snap.y - tower.y);
      const ok = snap.dist <= 85 && distFromTower <= maxRange;
      return { ok, x: snap.x, y: snap.y, distFromTower, maxRange };
    }

    setShrineRallyPoint(tower, x, y) {
      if (!tower || tower.type !== 'shrine') return false;
      const res = this.resolveRallyPoint(tower, x, y);
      if (!res.ok) {
        this.addFloatingText(x, y - 14, 'Fora do alcance ou da estrada', '#f87171', false);
        return false;
      }
      tower.rallyPoint = { x: res.x, y: res.y };
      this.settingRallyTower = null;
      this.touchPreview = null;

      // Move os espíritos existentes para o novo Ponto de Vigília
      const existing = this.summons.filter((u) => u.towerId === tower.id);
      const total = Math.max(1, existing.length);
      existing.forEach((u, idx) => {
        const ang = (idx / total) * Math.PI * 2;
        u.homeX = res.x + Math.cos(ang) * 14;
        u.homeY = res.y + Math.sin(ang) * 14;
      });
      this.syncShrineSummons(tower);

      this.effects.push({
        type: 'ring',
        x: res.x,
        y: res.y,
        startR: 6,
        endR: 38,
        color: '#34d399',
        fill: '#10b981',
        life: 0.45,
        maxLife: 0.45
      });
      this.addFloatingText(res.x, res.y - 22, 'Ponto de Vigília movido', '#6ee7b7', true);
      TD.audio.play('upgrade');
      if (TD.storage) TD.storage.unlockAchievement('tactician_rally');
      this.emitChange();
      return true;
    }

    isInInteractivePlacementMode() {
      return !!(this.placingTowerId || this.targetingAbilityId || this.settingRallyTower);
    }

    setTouchPreview(x, y) {
      if (!this.isInInteractivePlacementMode()) {
        this.touchPreview = null;
        return;
      }
      const mode = this.targetingAbilityId
        ? 'ability'
        : this.settingRallyTower
          ? 'rally'
          : 'tower';
      this.touchPreview = { x, y, mode };
      this.emitChange();
    }

    clearTouchPreview() {
      if (this.touchPreview) {
        this.touchPreview = null;
        this.emitChange();
      }
    }

    confirmTouchPreview() {
      if (!this.touchPreview) return false;
      const { x, y } = this.touchPreview;
      this.touchPreview = null;
      this.handleCanvasClick(x, y);
      return true;
    }

    canPlaceTower(x, y) {
      if (x < 24 || x > 936 || y < 24 || y > 556) return false;
      const stage = this.stage;

      // Não pode construir sobre o caminho
      const minPathDist = stage.pathWidth * 0.5 + 19;
      for (const p of this.pathData) {
        for (const s of p.segs) {
          if (distToSegment(x, y, s.ax, s.ay, s.bx, s.by) < minPathDist) {
            return false;
          }
        }
      }

      // Não pode construir sobre a Fogueira
      if (Math.hypot(x - stage.bonfire.x, y - stage.bonfire.y) < 46) return false;

      // Não pode construir sobre obstáculos / props do cenário (incluindo corpo 2.5D)
      if (this.getBlockingPropAt(x, y)) return false;

      // Não pode sobrepor outra torre
      for (const t of this.towers) {
        if (Math.hypot(x - t.x, y - t.y) < 38) return false;
      }

      // Não pode construir sobre cratera fumegante de torre recém-destruída pelo Boss
      for (const c of this.craters) {
        if (Math.hypot(x - c.x, y - c.y) < 28) return false;
      }

      return true;
    }

    getBlockingPropAt(x, y) {
      if (!this.stage || !this.stage.props) return null;
      for (const prop of this.stage.props) {
        if (TD.isPointBlockedByProp(x, y, prop)) return prop;
      }
      return null;
    }

    handleCanvasClick(x, y) {
      if (this.gameOver || this.paused) return;

      // 0. Modo reposicionar Ponto de Vigília do Santuário
      if (this.settingRallyTower) {
        this.setShrineRallyPoint(this.settingRallyTower, x, y);
        return;
      }

      // 1. Modo mira de habilidade (Meteoros)
      if (this.targetingAbilityId) {
        this.castAbilityAt(this.targetingAbilityId, x, y);
        return;
      }

      // 2. Modo construção de torre (suporta Nv. 1 ou projetos já forjados em fases anteriores!)
      if (this.placingTowerId) {
        if (!this.isTowerAllowed(this.placingTowerId)) {
          this.addFloatingText(x, y - 14, 'Torre selada nesta Provação', '#f87171', false);
          return;
        }
        const def = TD.TOWERS[this.placingTowerId];
        const preset = this.getPlacingPresetInfo() || TD.getTowerPresetInfo(this.placingTowerId, 1, null);
        const resolved = this.resolvePlacementCoords(x, y);
        const px = resolved.x;
        const py = resolved.y;
        const spot = resolved.spot;
        if (!this.canPlaceTower(px, py)) {
          this.addFloatingText(x, y - 14, 'Terreno bloqueado', '#f87171', false);
          return;
        }
        if (!this.hasEnoughRunes(preset.directCost)) {
          this.addFloatingText(px, py - 14, `Requer ${preset.directCost} ◈`, '#f87171', false);
          return;
        }

        this.spendRunes(preset.directCost);
        const tower = {
          id: this.nextId++,
          type: def.id,
          x: px,
          y: py,
          level: preset.level,
          branch: preset.branch,
          invested: this.isInfiniteRunes() ? 0 : preset.directCost,
          targetMode: 'first',
          cooldown: 0,
          runeTimer: 3.0,
          angle: 0,
          recoil: 0,
          muzzleFlash: 0,
          bossTargetAlpha: 0,
          kills: 0,
          totalDamage: 0,
          buffed: false,
          auraDamageBonus: 0,
          auraRateBonus: 0,
          auraRangeBonus: 0,
          terrainSpot: spot ? spot.type : null,
          debuff: null,
          summonRespawn: 0
        };
        this.towers.push(tower);
        // Na Fase Extra (Runas Infinitas), mantém a torre selecionada para reconstrução rápida!
        if (!this.isInfiniteRunes()) {
          this.selectedTower = tower;
          this.placingTowerId = null;
          this.placingTowerPreset = { level: 1, branch: null };
        }

        this.effects.push({
          type: 'ring',
          x: px,
          y: py,
          startR: 6,
          endR: preset.level > 1 ? 48 : 34,
          color: preset.accent || def.color,
          life: preset.level > 1 ? 0.48 : 0.35,
          maxLife: preset.level > 1 ? 0.48 : 0.35
        });

        if (spot) {
          const sDef = TD.getTerrainSpotDef ? TD.getTerrainSpotDef(spot.type) : null;
          if (sDef) {
            const bonusLbl = TD.getTerrainSpotBonusLabel
              ? TD.getTerrainSpotBonusLabel(spot.type, tower.type)
              : sDef.shortLabel;
            this.spawnBurstParticles(px, py - 6, sDef.accent || sDef.color, 10, 52);
            this.addFloatingText(px, py - 34, `${sDef.name} • ${bonusLbl}`, sDef.accent || sDef.color, true);
          }
        } else if (preset.level > 1) {
          this.spawnBurstParticles(px, py - 10, '#f4d88c', 12, 65);
          this.addFloatingText(px, py - 22, `${preset.name} erguida`, '#e4cb8d', true);
        }

        if (tower.type === 'shrine') {
          this.syncShrineSummons(tower);
        }

        TD.audio.play(preset.level > 1 ? 'upgrade' : 'build');
        this.emitChange();
        return;
      }

      // 3. Selecionar torre existente no mapa (inclui o topo 2.5D de torres altas como o Obelisco da Geada)
      const clicked = this.findTowerAt(x, y);
      if (clicked) {
        this.selectedTower = clicked;
        this.selectedEnemy = null;
        this.previewUpgradeRange = null;
        TD.audio.play('click');
        this.emitChange();
        return;
      }

      // 4. Inspecionar inimigo clicado na arena
      const clickedEnemy = this.findEnemyAt(x, y);
      this.selectedTower = null;
      this.previewUpgradeRange = null;
      this.selectedEnemy = clickedEnemy;
      if (clickedEnemy) TD.audio.play('click');
      this.emitChange();
    }

    findEnemyAt(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (e.stealth && !e.revealed) continue;
        const hitR = Math.max(20, (e.radius || 14) + (e.isBoss ? 18 : 10));
        const dBase = Math.hypot(x - e.x, y - e.y);
        const dBody = Math.hypot(x - e.x, y - (e.y - (e.flying ? 26 : 12)));
        const d = Math.min(dBase, dBody);
        if (d <= hitR && d < bestDist) {
          best = e;
          bestDist = d;
        }
      }
      return best;
    }

    findTowerAt(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const t of this.towers) {
        const dBase = Math.hypot(x - t.x, y - t.y);
        const dVisual = Math.hypot(x - t.x, y - (t.y - 12));
        const d = Math.min(dBase, dVisual);
        if (d <= 28 && d < bestDist) {
          best = t;
          bestDist = d;
        }
      }
      return best;
    }

    getTowerStats(tower) {
      const def = TD.TOWERS[tower.type];
      if (tower.level === 1) return def.levels[1];
      if (tower.level === 2) return def.levels[2];
      const br = def.branches[tower.branch];
      if (tower.level === 3) return Object.assign({ name: br.name }, br.stats);
      return Object.assign({ name: br.level4.name }, br.level4.stats);
    }

    getTowerEffectiveRange(tower, overrideStats = null) {
      const st = overrideStats || this.getTowerStats(tower);
      const pen = tower.debuff && tower.debuff.rangePenalty ? tower.debuff.rangePenalty : 0;
      const relicRange = (this.relicBonuses && this.relicBonuses.rangeBonusTypes && this.relicBonuses.rangeBonusTypes[tower.type]) || 0;
      let terrainRange = 0;
      if (tower.terrainSpot === 'high_ground') {
        const sDef = TD.getTerrainSpotDef ? TD.getTerrainSpotDef('high_ground') : null;
        terrainRange = (sDef && sDef.rangeBonus) || 0.15;
      }
      const mult = Math.max(0.35, (1 + (tower.auraRangeBonus || 0) + relicRange + terrainRange) * (1 - pen));
      return Math.round(st.range * mult);
    }

    getUpgradePreviewRange(tower, branchChoice = null) {
      if (!tower) return null;
      const def = TD.TOWERS[tower.type];
      if (!def) return null;
      let nextStats = null;
      if (tower.level === 1) {
        nextStats = def.levels[2];
      } else if (tower.level === 2 && (branchChoice === 'A' || branchChoice === 'B')) {
        nextStats = def.branches[branchChoice].stats;
      } else if (tower.level === 3 && tower.branch) {
        nextStats = def.branches[tower.branch].level4.stats;
      }
      if (!nextStats) return null;
      return this.getTowerEffectiveRange(tower, nextStats);
    }

    getTowerEffectiveDamage(tower) {
      const st = this.getTowerStats(tower);
      const vow = this.goldenVowTimer > 0 ? 0.4 : 0;
      const pen = tower.debuff && tower.debuff.damagePenalty ? tower.debuff.damagePenalty : 0;
      const mod = this.getDailyModifier();
      const dailyDmg = (mod && mod.towerDamageBonus) || 0;
      let terrainDmg = 0;
      if (tower.terrainSpot === 'ancient_altar') {
        const sDef = TD.getTerrainSpotDef ? TD.getTerrainSpotDef('ancient_altar') : null;
        const isMagic = sDef && Array.isArray(sDef.magicTypes) ? sDef.magicTypes.includes(tower.type) : (tower.type === 'arcane' || tower.type === 'frost' || tower.type === 'shrine');
        terrainDmg = isMagic ? ((sDef && sDef.magicDamageBonus) || 0.15) : ((sDef && sDef.otherDamageBonus) || 0.08);
      }
      const mult = Math.max(0.25, (1 + (tower.auraDamageBonus || 0) + vow + terrainDmg + dailyDmg) * (1 - pen));
      return Math.round(st.damage * mult);
    }

    getTowerEffectiveFireRate(tower) {
      const st = this.getTowerStats(tower);
      const vow = this.goldenVowTimer > 0 ? 0.65 : 0;
      const pen = tower.debuff && tower.debuff.ratePenalty ? tower.debuff.ratePenalty : 0;
      const mod = this.getDailyModifier();
      const dailyRate = (mod && mod.towerRateBonus) || 0;
      const mult = Math.max(0.25, (1 + (tower.auraRateBonus || 0) + vow + dailyRate) * (1 - pen));
      return st.fireRate * mult;
    }

    upgradeSelectedTower(branchChoice = null) {
      const t = this.selectedTower;
      if (!t || this.gameOver) return false;
      const def = TD.TOWERS[t.type];

      let cost = 0;
      if (t.level === 1) {
        cost = this.getUpgradeCost(def.levels[2].cost, t);
        if (!this.hasEnoughRunes(cost)) return false;
        this.spendRunes(cost);
        t.invested += this.isInfiniteRunes() ? 0 : cost;
        t.level = 2;
      } else if (t.level === 2 && (branchChoice === 'A' || branchChoice === 'B')) {
        cost = this.getUpgradeCost(def.branches[branchChoice].cost, t);
        if (!this.hasEnoughRunes(cost)) return false;
        this.spendRunes(cost);
        t.invested += this.isInfiniteRunes() ? 0 : cost;
        t.level = 3;
        t.branch = branchChoice;
      } else if (t.level === 3 && t.branch) {
        cost = this.getUpgradeCost(def.branches[t.branch].level4.cost, t);
        if (!this.hasEnoughRunes(cost)) return false;
        this.spendRunes(cost);
        t.invested += this.isInfiniteRunes() ? 0 : cost;
        t.level = 4;
      } else {
        return false;
      }
      this.previewUpgradeRange = null;
      this.upgradedAnyTower = true;

      // Registra o projeto aprimorado na Forja Persistente (somente em fases normais de campanha)
      if (TD.storage && !this.isInfiniteRunes()) {
        const newlyForged = TD.storage.unlockTowerBlueprint(t.type, t.level, t.branch);
        if (newlyForged) {
          this.addFloatingText(t.x, t.y - 28, 'Projeto salvo na Forja', '#e4cb8d', true);
          TD.storage.evaluateAchievements();
        }
      }

      this.effects.push({
        type: 'ring',
        x: t.x,
        y: t.y,
        startR: 10,
        endR: 46,
        color: '#facc15',
        life: 0.45,
        maxLife: 0.45
      });

      if (t.type === 'shrine') {
        this.syncShrineSummons(t);
      }

      TD.audio.play('upgrade');
      this.emitChange();
      return true;
    }

    getBlockingPropAt(x, y) {
      if (!this.stage || !this.stage.props) return null;
      for (const prop of this.stage.props) {
        if (TD.isPointBlockedByProp(x, y, prop)) return prop;
      }
      return null;
    }

    removeTower(t) {
      if (!t) return;
      if (t.totalDamage > 0 || t.kills > 0) {
        const st = this.getTowerStats(t);
        const def = TD.TOWERS[t.type];
        this.retiredTowers.push({
          type: t.type,
          level: t.level,
          branch: t.branch,
          name: (st && st.name) || (def && def.name) || t.type,
          kills: t.kills || 0,
          totalDamage: Math.round(t.totalDamage || 0),
          retired: true
        });
      }
      // Remove espíritos invocados deste santuário e libera qualquer inimigo bloqueado por eles
      const removedSummons = new Set();
      this.summons = this.summons.filter((s) => {
        if (s.towerId === t.id) {
          s.hp = 0;
          s.removed = true;
          removedSummons.add(s);
          return false;
        }
        return true;
      });
      if (removedSummons.size > 0) {
        for (const e of this.enemies) {
          if (e.blockedBy && removedSummons.has(e.blockedBy)) {
            e.blockedBy = null;
          }
        }
      }
      // Cancela qualquer mira de boss sobre esta torre
      for (const e of this.enemies) {
        if (e.smashTarget === t) {
          e.smashTarget = null;
          e.smashCharge = 0;
        }
      }
      this.towers = this.towers.filter((item) => item !== t);
      if (this.selectedTower === t) {
        this.selectedTower = null;
      }
    }

    sellSelectedTower() {
      const t = this.selectedTower;
      if (!t || this.gameOver) return;
      if (!this.isInfiniteRunes()) {
        const refund = Math.floor(t.invested * 0.75);
        this.runes += refund;
        this.addFloatingText(t.x, t.y - 10, `+${refund} ◈`, '#f4d88c', true);
      } else {
        this.addFloatingText(t.x, t.y - 10, 'Demolida', '#cbd5e1', false);
      }

      this.removeTower(t);
      TD.audio.play('sell');
      this.emitChange();
    }

    setTowerTargetMode(mode) {
      if (!this.selectedTower) return;
      this.selectedTower.targetMode = mode;
      TD.audio.play('click');
      this.emitChange();
    }

    /* ==================== HABILIDADES ATIVAS (COMPRÁVEIS NA FASE) ==================== */
    triggerAbility(abilityId) {
      if (this.gameOver || this.paused) return;
      if (this.oathMods && this.oathMods.disableAbilities) {
        this.addFloatingText(480, 510, 'Selado pelo Voto de Silêncio', '#f87171', true, true);
        return;
      }
      const def = TD.ABILITIES.find((a) => a.id === abilityId);
      const st = this.abilities[abilityId];
      if (!def || !st) return;

      // Se ainda não comprada nesta fase: comprar com Runas!
      if (!st.unlocked) {
        if (!this.hasEnoughRunes(def.unlockCost)) {
          this.addFloatingText(480, 520, 'Runas insuficientes para comprar Encantamento', '#f87171', true);
          return;
        }
        this.spendRunes(def.unlockCost);
        st.unlocked = true;
        st.cooldown = 0;
        TD.audio.play('upgrade');
        this.addFloatingText(480, 500, `${def.name} desbloqueado!`, '#f4d88c', true);
        this.emitChange();
        return;
      }

      // Já desbloqueada: checar recarga
      if (st.cooldown > 0) return;

      if (def.requiresTarget) {
        this.placingTowerId = null;
        this.settingRallyTower = null;
        this.touchPreview = null;
        this.selectedTower = null;
        this.targetingAbilityId = this.targetingAbilityId === abilityId ? null : abilityId;
        TD.audio.play('click');
        this.emitChange();
        return;
      }

      // Conjuração imediata
      this.castAbilityAt(abilityId, 480, 290);
    }

    castAbilityAt(abilityId, x, y) {
      const def = TD.ABILITIES.find((a) => a.id === abilityId);
      const st = this.abilities[abilityId];
      if (!def || !st || !st.unlocked || st.cooldown > 0) return;

      const dailyMod = this.getDailyModifier();
      const cdReduction = Math.min(0.65, ((this.relicBonuses && this.relicBonuses.abilityCooldownReduction) || 0) + ((dailyMod && dailyMod.abilityCdReduction) || 0));
      st.cooldown = Math.max(4, Math.round(def.cooldown * (1 - cdReduction) * 10) / 10);
      this.targetingAbilityId = null;
      TD.audio.play('ability');

      if (abilityId === 'meteors') {
        this.triggerShake(7, 0.35);
        const dmgScale = 1 + (this.stage.id - 1) * 0.22;
        const totalDmg = Math.round(def.damage * dmgScale);

        // Vários anéis de impacto
        for (let i = 0; i < 4; i++) {
          const ox = x + (Math.random() - 0.5) * 44;
          const oy = y + (Math.random() - 0.5) * 44;
          this.effects.push({
            type: 'ring',
            x: ox,
            y: oy,
            startR: 8,
            endR: def.radius * (0.7 + i * 0.12),
            color: i % 2 === 0 ? '#f97316' : '#fef08a',
            fill: '#ea580c',
            lineWidth: 4,
            life: 0.55 + i * 0.08,
            maxLife: 0.55 + i * 0.08
          });
        }
        TD.audio.play('explosion');

        for (const e of this.enemies) {
          if (Math.hypot(e.x - x, e.y - y) <= def.radius + e.radius) {
            this.damageEnemy(e, totalDmg, { armorPierce: 0.7, burnDps: 24, stunDur: def.stunDur, sourceTag: 'ability' }, null);
          }
        }
        this.addFloatingText(x, y - 24, 'ESTRELAS NEGRAS', '#e07b42', true);
      } else if (abilityId === 'blizzard') {
        this.globalFrostTimer = def.duration;
        const dmg = Math.round(def.damage * (1 + (this.stage.id - 1) * 0.16));
        for (const e of this.enemies) {
          e.revealed = true;
          e.revealTimer = 6.0;
          this.applySlow(e, def.slowPct, def.duration);
          this.applyFrost(e, 65, null, 'ability');
          this.damageEnemy(e, dmg, { armorPierce: 0.8, sourceTag: 'ability' }, null);
        }
        this.addFloatingText(480, 120, 'INVERNO DE VESPERIA', '#9acbe0', true);
      } else if (abilityId === 'golden_vow') {
        this.goldenVowTimer = def.duration;
        for (const t of this.towers) {
          this.effects.push({
            type: 'ring',
            x: t.x,
            y: t.y,
            startR: 6,
            endR: 38,
            color: '#facc15',
            life: 0.5,
            maxLife: 0.5
          });
        }
        this.addFloatingText(480, 120, 'JURAMENTO DA PIRA', '#e4cb8d', true);
      } else if (abilityId === 'estus_grace') {
        const before = this.lives;
        this.lives = Math.min(this.maxLives, this.lives + def.healLives);
        const healed = this.lives - before;
        this.doubleRunesTimer = def.bonusRunesDuration;
        this.effects.push({
          type: 'ring',
          x: this.stage.bonfire.x,
          y: this.stage.bonfire.y,
          startR: 12,
          endR: 90,
          color: '#34d399',
          fill: '#10b981',
          life: 0.7,
          maxLife: 0.7
        });
        this.addFloatingText(
          this.stage.bonfire.x - 40,
          this.stage.bonfire.y - 30,
          healed > 0 ? `+${healed} Brasas & 2x Runas!` : '2x Runas por 9s!',
          '#34d399',
          true
        );
      }

      this.emitChange();
    }

    /* ==================== GESTÃO DE ONDAS & MODO INFINITO ==================== */
    getNextWaveDefinition() {
      const nextNum = this.waveIndex + 1;
      if (!this.endlessMode && nextNum <= this.stage.waves.length) {
        return this.stage.waves[nextNum - 1];
      }
      return this.generateEndlessWave(nextNum);
    }

    generateEndlessWave(waveNum) {
      const baseWaves = this.stage ? this.stage.waves.length : 5;
      const extra = Math.max(1, waveNum - baseWaves);
      const pathsCount = this.stage.paths.length;
      const groups = [
        { id: 'knight', count: 7 + extra * 2, interval: 0.8, pathIndex: 0 },
        { id: 'gargoyle', count: 8 + extra * 2, interval: 0.65, pathIndex: pathsCount > 1 ? 1 : 0, delay: 1.0 },
        { id: 'assassin', count: 8 + extra, interval: 0.6, pathIndex: 0, delay: 2.2 },
        { id: 'crucible', count: 4 + extra, interval: 1.3, pathIndex: pathsCount > 1 ? 1 : 0, delay: 3.5 },
        { id: 'troll', count: 3 + Math.floor(extra / 2), interval: 1.7, pathIndex: 0, delay: 4.5 }
      ];
      // Boss escalonado ao final de cada onda no Modo Infinito (exclui o Colosso exclusivo da Fase 11)
      const bossIds = Object.keys(TD.BOSSES).filter((id) => id !== 'boss_abyss_titan');
      const bossId = bossIds[(this.stage.id - 1 + extra) % bossIds.length];
      groups.push({ id: bossId, count: 1, interval: 1.0, pathIndex: 0, delay: 4.5, isBoss: true });
      return groups;
    }

    canCallNextWave() {
      if (this.gameOver) return false;
      if (!this.endlessMode && this.waveIndex >= this.stage.waves.length) return false;
      // Permite chamar se nenhuma onda estiver ativa, ou se todos os inimigos da onda atual já terminaram de nascer
      return !this.waveActive || this.spawnQueue.length === 0;
    }

    callNextWave() {
      if (!this.canCallNextWave()) return;

      // Salva checkpoint automático antes de iniciar a onda (preserva construções/upgrades feitos no intervalo)
      if (!this.waveActive) {
        this.saveBattleCheckpoint();
      }

      // Bônus de Runas por chamar antecipadamente
      let earlyBonus = 0;
      if (this.waveActive && this.enemies.length > 0) {
        earlyBonus = 22 + this.stage.id * 3;
      } else if (this.intermissionTimer > 1) {
        earlyBonus = Math.round(this.intermissionTimer * 2.5);
      }

      if (earlyBonus > 0) {
        this.addRunes(earlyBonus, this.stage.bonfire.x - 45, this.stage.bonfire.y - 45);
      }

      this.waveIndex += 1;
      this.waveActive = true;
      this.intermissionTimer = 0;

      const totalWaves = this.stage.waves.length;
      const waveGroups = this.endlessMode && this.waveIndex > totalWaves
        ? this.generateEndlessWave(this.waveIndex)
        : this.stage.waves[this.waveIndex - 1];

      // Monta fila cronológica garantindo que o Boss (isBoss) seja sempre o ÚLTIMO a entrar!
      let cursor = 0.2;
      const nonBoss = waveGroups.filter((g) => !g.isBoss);
      const bosses = waveGroups.filter((g) => g.isBoss);
      const dailyMod = this.getDailyModifier();
      const extraMult = (dailyMod && dailyMod.extraEnemyMult) || 1.0;

      let maxNonBossTime = 0;
      for (const g of nonBoss) {
        const start = cursor + (g.delay || 0);
        const count = Math.max(1, Math.round(g.count * extraMult));
        for (let i = 0; i < count; i++) {
          const spawnTime = start + i * g.interval;
          maxNonBossTime = Math.max(maxNonBossTime, spawnTime);
          this.spawnQueue.push({
            time: spawnTime,
            id: g.id,
            isBoss: false,
            pathIndex: g.pathIndex !== undefined ? g.pathIndex % this.stage.paths.length : (i % this.stage.paths.length)
          });
        }
      }

      for (const b of bosses) {
        const bossTime = maxNonBossTime + (b.delay || 2.8);
        this.spawnQueue.push({
          time: bossTime,
          id: b.id,
          isBoss: true,
          pathIndex: b.pathIndex !== undefined ? b.pathIndex % this.stage.paths.length : 0
        });
      }

      this.spawnQueue.sort((a, b) => a.time - b.time);
      this.waveTotalEnemies = this.spawnQueue.length + this.enemies.length;

      // Converte tempos relativos em delays incrementais a partir de agora
      let prev = 0;
      for (const item of this.spawnQueue) {
        const wait = Math.max(0.05, item.time - prev);
        prev = item.time;
        item.wait = wait;
      }

      // Bônus de Runas por onda dos Santuários da Graça
      if (this.waveIndex > 1) {
        for (const t of this.towers) {
          if (t.type === 'shrine') {
            const st = this.getTowerStats(t);
            if (st.runesPerWave) {
              this.addRunes(st.runesPerWave, t.x, t.y - 22);
            }
          }
        }
      }

      TD.audio.play('wave_start');
      if (!this.endlessMode && bosses.length > 0) {
        const waveBoss = TD.BOSSES[bosses[0].id];
        const isFinalWave = this.waveIndex === totalWaves;
        const bannerTitle = isFinalWave
          ? 'ONDA FINAL — LORDE SE APROXIMA'
          : `ONDA ${this.waveIndex} — GUARDIÃO SE APROXIMA`;
        this.showBanner(bannerTitle, waveBoss ? waveBoss.name.toUpperCase() : '', 'crimson', 2.5);
      }

      this.emitChange();
    }

    spawnEnemy(enemyId, isBoss, pathIndex, startDist = 0) {
      const base = isBoss ? TD.BOSSES[enemyId] : TD.ENEMIES[enemyId];
      if (!base) return null;

      TD.storage.markSeenEnemy(enemyId, isBoss);

      const totalWaves = this.stage ? this.stage.waves.length : 5;
      const endlessExtra = Math.max(0, this.waveIndex - totalWaves);
      const endlessMult = endlessExtra > 0 ? Math.pow(1.26, endlessExtra) : 1.0;
      // Na Fase 10 (10 ondas), ondas 6..10 ganham escalada gradual adicional para manter tensão épica
      const lateStageMult = !isBoss && totalWaves > 5 && this.waveIndex > 5 && endlessExtra === 0
        ? 1 + (this.waveIndex - 5) * 0.08
        : 1.0;
      const dailyMod = this.getDailyModifier();
      const dailyHpMult = (dailyMod && dailyMod.enemyHpMult) || 1.0;
      const dailySpdMult = (dailyMod && dailyMod.enemySpeedMult) || 1.0;
      const hpScale = (isBoss ? 1.0 : this.stage.hpScale * lateStageMult) * endlessMult * ((this.oathMods && this.oathMods.enemyHpMult) || 1.0) * dailyHpMult;
      const maxHp = Math.round(base.hp * hpScale);
      const pos = this.samplePath(pathIndex, startDist);

      const enemy = {
        id: this.nextId++,
        defId: enemyId,
        name: base.name,
        isBoss: !!isBoss,
        trait: base.trait || '',
        phase2: base.phase2 || null,
        phase2Active: false,
        pathIndex,
        dist: startDist,
        progress: pos.progress,
        x: pos.x,
        y: pos.y,
        facing: 1,
        moveAngle: 0,
        walkPhase: Math.random() * Math.PI * 2,
        animPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        hp: maxHp,
        maxHp,
        shield: 0,
        speed: base.speed * (endlessExtra > 0 ? 1 + endlessExtra * 0.03 : 1) * dailySpdMult,
        baseSpeed: base.speed,
        armor: base.armor || 0,
        armorBreak: 0,
        armorBreakTimer: 0,
        reward: base.reward,
        livesCost: base.livesCost,
        radius: base.radius,
        color: base.color,
        accent: base.accent,
        flying: !!base.flying,
        stealth: !!base.stealth,
        revealed: !base.stealth,
        revealTimer: 0,
        canRevive: !!base.canRevive,
        revivedOnce: false,
        regenPerSec: base.regenPerSec || 0,
        slowResist: base.slowResist || 0,
        bleedResist: base.bleedResist || 0,
        bleedImmune: !!base.bleedImmune,
        bleedMaxDmg: base.bleedMaxDmg || 0,
        bossSkill: base.bossSkill || null,
        bossSkillTimer: base.bossSkill ? Math.min(4.2, (base.bossSkill.interval || 7.5) * 0.55) : 0,
        selfBuff: null,
        knockbackResistTimer: 0,
        stunResistTimer: 0,
        towerDestroyer: base.towerDestroyer || null,
        smashCooldown: base.towerDestroyer ? 2.4 : 0,
        smashCharge: 0,
        smashWindup: base.towerDestroyer ? (base.towerDestroyer.windup || 0.85) : 0,
        smashTarget: null,
        healPulse: base.healPulse || null,
        healTimer: base.healPulse ? base.healPulse.interval : 0,
        summonPulse: base.summonPulse || null,
        summonTimer: base.summonPulse ? base.summonPulse.interval : 0,
        // Status
        slowPct: 0,
        slowTimer: 0,
        stunTimer: 0,
        freezeTimer: 0,
        bleedMeter: 0,
        frostMeter: 0,
        frostTimer: 0,
        rotDps: 0,
        rotTimer: 0,
        rotSpreadRadius: 0,
        rotOwner: null,
        burnDps: 0,
        burnTimer: 0,
        burnOwner: null,
        reactionCd: {},
        blockedBy: null,
        attackTimer: 0
      };

      this.enemies.push(enemy);

      if (isBoss) {
        TD.audio.play('boss_spawn');
        this.triggerShake(6, 0.38);
        if (TD.music) TD.music.setBossIntensity(true);
        this.showBanner(base.name.toUpperCase(), base.title, 'crimson', 2.8);
      }

      return enemy;
    }

    /* ==================== ATUALIZAÇÃO PRINCIPAL (SIMULAÇÃO) ==================== */
    update(dt) {
      this.elapsed += dt;

      // Timers de habilidades ativas e buffs globais
      if (this.globalFrostTimer > 0) this.globalFrostTimer = Math.max(0, this.globalFrostTimer - dt);
      if (this.goldenVowTimer > 0) this.goldenVowTimer = Math.max(0, this.goldenVowTimer - dt);
      if (this.doubleRunesTimer > 0) this.doubleRunesTimer = Math.max(0, this.doubleRunesTimer - dt);

      for (const id of Object.keys(this.abilities)) {
        if (this.abilities[id].cooldown > 0) {
          this.abilities[id].cooldown = Math.max(0, this.abilities[id].cooldown - dt);
        }
      }

      // Fila de spawn da onda
      if (this.spawnQueue.length > 0) {
        this.spawnQueue[0].wait -= dt;
        while (this.spawnQueue.length > 0 && this.spawnQueue[0].wait <= 0) {
          const next = this.spawnQueue.shift();
          this.spawnEnemy(next.id, next.isBoss, next.pathIndex, 0);
        }
      }

      // Intermission automática entre ondas 1..4 (ou no modo infinito)
      if (!this.waveActive && this.waveIndex > 0 && this.intermissionTimer > 0) {
        this.intermissionTimer -= dt;
        if (this.intermissionTimer <= 0) {
          this.callNextWave();
        }
      }

      // 1. Recalcular auras de Santuários da Graça
      this.updateShrineAuras(dt);

      // 2. Atualizar Espíritos / Cavaleiros Espectrais
      this.updateSummons(dt);

      // 3. Atualizar Poças de Lava e Crateras de Torres Destruídas
      this.updateZones(dt);
      for (let i = this.craters.length - 1; i >= 0; i--) {
        this.craters[i].life -= dt;
        if (this.craters[i].life <= 0) this.craters.splice(i, 1);
      }
      for (const t of this.towers) {
        if (t.bossTargetAlpha > 0) t.bossTargetAlpha = Math.max(0, t.bossTargetAlpha - dt * 2.5);
      }

      // 4. Atualizar Inimigos
      this.updateEnemies(dt);

      // 5. Atualizar Torres & Disparos
      this.updateTowers(dt);

      // 6. Atualizar Projéteis
      this.updateProjectiles(dt);

      // 7. Atualizar Efeitos Visuais e Textos Flutuantes
      this.updateEffects(dt);

      // 8. Checar fim da onda atual
      if (this.waveActive && this.spawnQueue.length === 0 && this.enemies.length === 0 && !this.gameOver) {
        this.onWaveCleared();
      }
    }

    updateShrineAuras(dt) {
      for (const t of this.towers) {
        t.buffed = false;
        t.auraDamageBonus = 0;
        t.auraRateBonus = 0;
        t.auraRangeBonus = 0;
      }

      for (const s of this.towers) {
        if (s.type !== 'shrine') continue;
        const st = this.getTowerStats(s);
        const range = st.range;

        // Geração periódica de Runas durante onda ativa
        if (this.waveActive && st.runeTick) {
          s.runeTimer -= dt;
          if (s.runeTimer <= 0) {
            s.runeTimer = st.runeInterval || 6.0;
            this.addRunes(st.runeTick, s.x, s.y - 18);
          }
        }

        // Respawn de espíritos caídos
        const aliveSummons = this.summons.filter((u) => u.towerId === s.id);
        if (aliveSummons.length < (st.summonCount || 0)) {
          s.summonRespawn += dt;
          if (s.summonRespawn >= 6.5) {
            s.summonRespawn = 0;
            this.syncShrineSummons(s);
          }
        }

        for (const other of this.towers) {
          if (other === s || other.type === 'shrine') continue;
          if (Math.hypot(other.x - s.x, other.y - s.y) <= range) {
            other.buffed = true;
            other.auraDamageBonus = Math.max(other.auraDamageBonus, st.auraDamage || 0);
            other.auraRateBonus = Math.max(other.auraRateBonus, st.auraRate || 0);
            other.auraRangeBonus = Math.max(other.auraRangeBonus, st.auraRange || 0);
          }
        }
      }
    }

    syncShrineSummons(shrine) {
      const st = this.getTowerStats(shrine);
      const count = st.summonCount || 0;
      const rally = shrine.rallyPoint
        ? { x: shrine.rallyPoint.x, y: shrine.rallyPoint.y, dist: 0 }
        : this.findNearestPathPoint(shrine.x, shrine.y);
      if (!shrine.rallyPoint && rally.dist > st.range + 90) return;
      if (!shrine.rallyPoint) {
        shrine.rallyPoint = { x: rally.x, y: rally.y };
      }

      const altarMult = shrine.terrainSpot === 'ancient_altar' ? 1.15 : 1.0;
      const dailyMod = this.getDailyModifier();
      const dailyMult = 1 + ((dailyMod && dailyMod.towerDamageBonus) || 0);
      const summonDmgEff = Math.round((st.summonDmg || 0) * altarMult * dailyMult);

      const existing = this.summons.filter((u) => u.towerId === shrine.id);
      // Atualiza stats dos existentes
      for (const u of existing) {
        const hpRatio = u.hp / Math.max(1, u.maxHp);
        u.maxHp = st.summonHp;
        u.hp = Math.max(20, Math.round(u.maxHp * hpRatio));
        u.damage = summonDmgEff;
        u.armor = st.summonArmor || 0;
        u.elite = shrine.branch === 'B' && shrine.level >= 3;
      }

      for (let i = existing.length; i < count; i++) {
        const ang = (i / Math.max(1, count)) * Math.PI * 2;
        const ox = Math.cos(ang) * 14;
        const oy = Math.sin(ang) * 14;
        this.summons.push({
          id: this.nextId++,
          towerId: shrine.id,
          homeX: rally.x + ox,
          homeY: rally.y + oy,
          x: rally.x + ox,
          y: rally.y + oy,
          hp: st.summonHp,
          maxHp: st.summonHp,
          damage: summonDmgEff,
          armor: st.summonArmor || 0,
          elite: shrine.branch === 'B' && shrine.level >= 3,
          facing: 1,
          walkPhase: Math.random() * Math.PI * 2,
          isMoving: false,
          attackAnim: 0,
          removed: false,
          attackCd: 0
        });
      }
    }

    updateSummons(dt) {
      for (let i = this.summons.length - 1; i >= 0; i--) {
        const s = this.summons[i];
        const ownerTower = this.towers.find((t) => t.id === s.towerId) || null;
        if (!ownerTower) {
          s.hp = 0;
          s.removed = true;
          for (const e of this.enemies) {
            if (e.blockedBy === s) e.blockedBy = null;
          }
          this.summons.splice(i, 1);
          continue;
        }

        s.attackCd = Math.max(0, s.attackCd - dt);
        if (s.attackAnim > 0) s.attackAnim = Math.max(0, s.attackAnim - dt * 4.5);

        // Procura inimigo terrestre próximo para travar e golpear
        let target = null;
        let bestD = 38;
        for (const e of this.enemies) {
          if (e.flying || e.hp <= 0) continue;
          const d = Math.hypot(e.x - s.homeX, e.y - s.homeY);
          if (d < bestD) {
            bestD = d;
            target = e;
          }
        }

        s.isMoving = false;
        if (target) {
          // Move-se ao encontro do inimigo
          const dx = target.x - s.x;
          const dy = target.y - s.y;
          const d = Math.hypot(dx, dy);
          if (Math.abs(dx) > 0.5) s.facing = dx >= 0 ? 1 : -1;
          if (d > 14) {
            s.x += (dx / d) * 85 * dt;
            s.y += (dy / d) * 85 * dt;
            s.walkPhase = (s.walkPhase || 0) + 14 * dt;
            s.isMoving = true;
          } else {
            // Bloqueia inimigos normais (Bosses sofrem leve lentidão mas continuam avançando)
            if (!target.isBoss) {
              target.blockedBy = s;
            }
            if (s.attackCd <= 0) {
              s.attackCd = 0.85;
              s.attackAnim = 1;
              this.damageEnemy(target, s.damage, { armorPierce: s.elite ? 0.45 : 0.15 }, ownerTower);
              // Inimigo contra-ataca o espírito
              const enemyAtk = target.isBoss ? 48 : target.radius > 13 ? 22 : 12;
              s.hp -= enemyAtk * (1 - (s.armor || 0));
            }
          }
        } else {
          // Volta para o ponto de patrulha e regenera fora de combate
          const dx = s.homeX - s.x;
          const dy = s.homeY - s.y;
          const d = Math.hypot(dx, dy);
          if (d > 2) {
            if (Math.abs(dx) > 0.5) s.facing = dx >= 0 ? 1 : -1;
            s.x += (dx / d) * 70 * dt;
            s.y += (dy / d) * 70 * dt;
            s.walkPhase = (s.walkPhase || 0) + 12 * dt;
            s.isMoving = true;
          }
          s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.1 * dt);
        }

        if (s.hp <= 0) {
          s.removed = true;
          for (const e of this.enemies) {
            if (e.blockedBy === s) e.blockedBy = null;
          }
          this.effects.push({
            type: 'ring',
            x: s.x,
            y: s.y,
            startR: 4,
            endR: 20,
            color: '#bae6fd',
            life: 0.3,
            maxLife: 0.3
          });
          this.summons.splice(i, 1);
        }
      }
    }

    updateZones(dt) {
      for (let i = this.zones.length - 1; i >= 0; i--) {
        const z = this.zones[i];
        z.life -= dt;
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = 0.4;
          for (const e of this.enemies) {
            if (e.flying || e.hp <= 0) continue;
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.radius + e.radius) {
              this.damageEnemy(e, z.dps * 0.4, { armorPierce: 0.5, burnDps: 12 }, z.ownerTower);
            }
          }
        }
        if (z.life <= 0) {
          this.zones.splice(i, 1);
        }
      }
    }

    updateEnemies(dt) {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.hp <= 0) {
          this.enemies.splice(i, 1);
          continue;
        }

        // Decaimento de status
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5.5);
        if (e.slowTimer > 0) {
          e.slowTimer -= dt;
          if (e.slowTimer <= 0) e.slowPct = 0;
        }
        if (e.stunTimer > 0) e.stunTimer -= dt;
        if (e.freezeTimer > 0) e.freezeTimer -= dt;
        if (e.frostTimer > 0) e.frostTimer -= dt;
        if (e.knockbackResistTimer > 0) e.knockbackResistTimer = Math.max(0, e.knockbackResistTimer - dt);
        if (e.stunResistTimer > 0) e.stunResistTimer = Math.max(0, e.stunResistTimer - dt);
        if (e.selfBuff) {
          e.selfBuff.timer -= dt;
          if (e.selfBuff.timer <= 0) e.selfBuff = null;
        }
        if (e.armorBreakTimer > 0) {
          e.armorBreakTimer -= dt;
          if (e.armorBreakTimer <= 0) e.armorBreak = 0;
        }

        // Revelação de furtivos (Faca Negra)
        if (e.stealth) {
          if (e.revealTimer > 0) {
            e.revealTimer -= dt;
            e.revealed = true;
          } else {
            let near = false;
            for (const t of this.towers) {
              if (Math.hypot(e.x - t.x, e.y - t.y) <= (t.type === 'shrine' || t.type === 'frost' ? this.getTowerEffectiveRange(t) : 108)) {
                near = true;
                break;
              }
            }
            e.revealed = near;
          }
        }

        // Dano contínuo: Podridão Escarlate (ignora armadura!)
        if (e.rotTimer > 0) {
          e.rotTimer -= dt;
          this.damageEnemy(e, e.rotDps * dt, { armorPierce: 1.0, silent: true }, e.rotOwner || null);
          if (e.hp <= 0) {
            this.enemies.splice(i, 1);
            continue;
          }
        }

        // Dano contínuo: Queimadura
        if (e.burnTimer > 0) {
          e.burnTimer -= dt;
          this.damageEnemy(e, e.burnDps * dt, { armorPierce: 0.65, silent: true }, e.burnOwner || null);
          if (e.hp <= 0) {
            this.enemies.splice(i, 1);
            continue;
          }
        }

        // Regeneração natural (reduzida em 65% sob Podridão Escarlate!)
        if (e.regenPerSec > 0 && e.hp < e.maxHp) {
          const mult = e.rotTimer > 0 ? 0.35 : 1.0;
          e.hp = Math.min(e.maxHp, e.hp + e.regenPerSec * mult * dt);
        }

        // Habilidade de Clérigo / Boss curandeiro
        if (e.healPulse) {
          e.healTimer -= dt;
          if (e.healTimer <= 0) {
            e.healTimer = e.healPulse.interval;
            const healFactor = e.rotTimer > 0 ? 0.35 : 1.0;
            this.effects.push({
              type: 'ring',
              x: e.x,
              y: e.y,
              startR: 6,
              endR: e.healPulse.radius,
              color: '#facc15',
              life: 0.45,
              maxLife: 0.45
            });
            for (const ally of this.enemies) {
              if (ally.hp > 0 && Math.hypot(ally.x - e.x, ally.y - e.y) <= e.healPulse.radius) {
                const allyMult = ally.rotTimer > 0 ? 0.35 : 1.0;
                ally.hp = Math.min(ally.maxHp, ally.hp + e.healPulse.amount * healFactor * allyMult);
              }
            }
          }
        }

        // Habilidade de Necromante invocador
        if (e.summonPulse) {
          e.summonTimer -= dt;
          if (e.summonTimer <= 0) {
            e.summonTimer = e.summonPulse.interval;
            for (let k = 0; k < e.summonPulse.count; k++) {
              this.spawnEnemy(e.summonPulse.spawnId, false, e.pathIndex, Math.max(0, e.dist - 16 * (k + 1)));
            }
            this.effects.push({
              type: 'ring',
              x: e.x,
              y: e.y,
              startR: 5,
              endR: 34,
              color: '#a855f7',
              life: 0.4,
              maxLife: 0.4
            });
          }
        }

        // Habilidade Especial Única de cada Boss (Buff Próprio ou Debuff nas Torres)
        if (e.bossSkill && e.hp > 0 && e.freezeTimer <= 0 && e.stunTimer <= 0) {
          e.bossSkillTimer -= dt;
          if (e.bossSkillTimer <= 0) {
            const sk = e.bossSkill;
            const casted = this.castBossSkill(e, sk);
            if (casted) {
              const cdBase = sk.interval || 8.0;
              e.bossSkillTimer = e.phase2Active ? cdBase * 0.82 : cdBase;
            } else {
              // Sem torres no alcance para debuff ainda — tenta de novo em breve
              e.bossSkillTimer = 0.75;
            }
          }
        }

        // Habilidade Especial do Boss Destruidor de Torres (Valkor, Colosso do Eclipse!)
        if (e.towerDestroyer && e.hp > 0 && e.freezeTimer <= 0 && e.stunTimer <= 0) {
          const td = e.towerDestroyer;
          const smashRange = e.phase2Active && td.phase2Range ? td.phase2Range : td.range;
          const smashInt = e.phase2Active && td.phase2Interval ? td.phase2Interval : td.interval;
          const smashCnt = e.phase2Active && td.phase2Count ? td.phase2Count : (td.count || 1);

          if (e.smashTarget) {
            const exists = this.towers.includes(e.smashTarget);
            if (!exists || Math.hypot(e.smashTarget.x - e.x, e.smashTarget.y - e.y) > smashRange + 65) {
              e.smashTarget = null;
              e.smashCharge = 0;
            } else {
              e.smashCharge += dt;
              e.smashTarget.bossTargetAlpha = Math.min(1, e.smashCharge / Math.max(0.1, e.smashWindup));
              if (e.smashCharge >= e.smashWindup) {
                // Destrói o alvo principal (e até um 2º alvo próximo na Fase II!)
                const victims = [e.smashTarget];
                if (smashCnt > 1) {
                  let second = null;
                  let bestD = smashRange;
                  for (const cand of this.towers) {
                    if (cand === e.smashTarget) continue;
                    const d = Math.hypot(cand.x - e.x, cand.y - e.y);
                    if (d <= bestD) {
                      bestD = d;
                      second = cand;
                    }
                  }
                  if (second) victims.push(second);
                }

                for (const v of victims) {
                  this.destroyTowerByBoss(e, v, td.craterDur || 1.6);
                }
                e.smashTarget = null;
                e.smashCharge = 0;
                e.smashCooldown = smashInt;
                this.emitChange();
              }
            }
          } else {
            e.smashCooldown -= dt;
            if (e.smashCooldown <= 0 && this.towers.length > 0) {
              let closest = null;
              let bestD = smashRange;
              for (const t of this.towers) {
                const d = Math.hypot(t.x - e.x, t.y - e.y);
                if (d <= bestD) {
                  bestD = d;
                  closest = t;
                }
              }
              if (closest) {
                e.smashTarget = closest;
                e.smashCharge = 0.01;
                e.smashWindup = td.windup || 0.85;
                TD.audio.play('shoot_arcane');
              } else {
                e.smashCooldown = 0.45;
              }
            }
          }
        }

        // Movimentação ao longo do caminho fixo (bloqueável por Espíritos do Santuário)
        const blocked =
          e.blockedBy &&
          !e.blockedBy.removed &&
          e.blockedBy.hp > 0 &&
          this.summons.includes(e.blockedBy) &&
          Math.hypot(e.blockedBy.x - e.x, e.blockedBy.y - e.y) <= 26;
        if (!blocked) e.blockedBy = null;

        if (e.freezeTimer <= 0 && e.stunTimer <= 0) {
          const slowMul = 1 - Math.min(0.72, e.slowPct * (1 - e.slowResist));
          e.animPhase = (e.animPhase || 0) + dt * 5.2 * slowMul;
        }

        if (e.stunTimer <= 0 && e.freezeTimer <= 0 && !blocked) {
          const effectiveSlow = e.slowPct * (1 - e.slowResist);
          const buffSpd = e.selfBuff && e.selfBuff.speedBonus ? (1 + e.selfBuff.speedBonus) : 1;
          const moveSpeed = e.speed * buffSpd * (1 - Math.min(0.78, effectiveSlow));
          const prevX = e.x;
          const prevY = e.y;
          e.dist += moveSpeed * dt;
          const pos = this.samplePath(e.pathIndex, e.dist);
          e.x = pos.x;
          e.y = pos.y;
          e.progress = pos.progress;
          const dx = e.x - prevX;
          const dy = e.y - prevY;
          if (Math.abs(dx) > 0.05) e.facing = dx >= 0 ? 1 : -1;
          if (Math.hypot(dx, dy) > 0.05) {
            e.moveAngle = Math.atan2(dy, dx);
            const prevStep = Math.floor(e.walkPhase / Math.PI);
            e.walkPhase += (moveSpeed * dt) * 0.24;
            // Poeira sutil sincronizada ao impacto do pé no solo (mais intensa para Bosses)
            if (!e.flying && e.defId !== 'necromancer' && this.particles.length < 180) {
              const curStep = Math.floor(e.walkPhase / Math.PI);
              if (curStep !== prevStep && (e.isBoss || Math.random() < 0.45)) {
                const dustCol = (this.stage && this.stage.palette && this.stage.palette.pathEdge) || 'rgba(180,165,145,0.6)';
                const count = e.isBoss ? 3 : 1;
                for (let k = 0; k < count; k++) {
                  this.particles.push({
                    x: e.x - e.facing * (e.isBoss ? 6 : 3) + (Math.random() - 0.5) * 6,
                    y: e.y + 3,
                    vx: -e.facing * (8 + Math.random() * 14) + (Math.random() - 0.5) * 8,
                    vy: -(8 + Math.random() * 14),
                    size: e.isBoss ? (2.2 + Math.random() * 1.8) : (1.3 + Math.random() * 1.0),
                    color: dustCol,
                    life: 0.22 + Math.random() * 0.14,
                    maxLife: 0.36
                  });
                }
              }
            }
          }

          if (pos.done) {
            // Inimigo alcançou a Fogueira da Graça!
            this.lives = Math.max(0, this.lives - e.livesCost);
            TD.audio.play('leak');
            this.triggerShake(4.8, 0.24);
            this.addFloatingText(this.stage.bonfire.x, this.stage.bonfire.y - 28, `-${e.livesCost} BRASAS`, '#d96268', true, true);
            if (this.selectedEnemy === e) this.selectedEnemy = null;
            this.enemies.splice(i, 1);

            if (this.lives <= 0) {
              this.triggerDefeat();
              return;
            }
            this.emitChange();
          }
        }
      }
    }

    updateTowers(dt) {
      for (const t of this.towers) {
        if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5.2);
        if (t.muzzleFlash > 0) t.muzzleFlash = Math.max(0, t.muzzleFlash - dt * 7.5);
        if (t.debuff) {
          t.debuff.timer -= dt;
          if (t.debuff.timer <= 0) t.debuff = null;
        }
        if (t.type === 'shrine') continue; // Santuário atua via aura, runas e espíritos
        if (t.debuff && t.debuff.disabled) continue; // Torre paralisada por habilidade de Boss!

        t.cooldown = Math.max(0, t.cooldown - dt);
        if (t.cooldown > 0) continue;

        const def = TD.TOWERS[t.type];
        const st = this.getTowerStats(t);
        const range = this.getTowerEffectiveRange(t);

        // Obelisco da Geada: pulso radial
        if (st.isPulse) {
          const targets = this.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - t.x, e.y - t.y) <= range);
          if (targets.length === 0) continue;

          t.cooldown = 1 / this.getTowerEffectiveFireRate(t);
          t.recoil = 1;
          t.muzzleFlash = 1;
          const dmg = this.getTowerEffectiveDamage(t);
          TD.audio.play('shoot_frost');

          this.effects.push({
            type: 'ring',
            x: t.x,
            y: t.y,
            startR: 12,
            endR: range,
            color: t.branch === 'B' ? '#818cf8' : '#38bdf8',
            fill: t.branch === 'B' ? '#6366f1' : '#0284c7',
            lineWidth: 2.5,
            life: 0.35,
            maxLife: 0.35
          });

          for (const e of targets) {
            e.revealed = true;
            e.revealTimer = 4.5;
            this.applySlow(e, st.slowPct, st.slowDur);
            if (st.frostBuild) this.applyFrost(e, st.frostBuild, t);
            if (st.freezeChance && !e.isBoss && Math.random() < st.freezeChance) {
              e.freezeTimer = Math.max(e.freezeTimer, st.freezeDur || 1.2);
            }
            if (st.knockbackDist && e.knockbackResistTimer <= 0) {
              const kbScale = e.isBoss ? (e.towerDestroyer ? 0.06 : 0.18) : 1.0;
              const kb = st.knockbackDist * kbScale;
              e.dist = Math.max(12, e.dist - kb);
              e.knockbackResistTimer = e.isBoss ? 3.2 : 1.6;
              const pos = this.samplePath(e.pathIndex, e.dist);
              e.x = pos.x;
              e.y = pos.y;
              e.progress = pos.progress;
            }
            this.damageEnemy(e, dmg, { armorPierce: 0.6, stunDur: st.stunDur || 0 }, t);
          }
          continue;
        }

        // Busca alvo válido conforme prioridade
        const target = this.pickTarget(t, def, range);
        if (!target) continue;

        t.angle = Math.atan2(target.y - t.y, target.x - t.x);
        t.cooldown = 1 / this.getTowerEffectiveFireRate(t);
        t.recoil = 1;
        t.muzzleFlash = 1;
        const dmg = this.getTowerEffectiveDamage(t);

        // Raio em cadeia (Altar Arcano Ramo A)
        if (st.isChain) {
          this.fireChainLightning(t, target, st, dmg);
          continue;
        }

        // Seta perfurante em linha (Balista Ramo B)
        if (st.pierceCount) {
          this.firePiercingBeam(t, target, st, dmg);
          continue;
        }

        // Disparo de projéteis (inclusive rajada dupla/tripla da Besta A)
        const shots = st.multiShot || 1;
        const projColor = t.branch ? def.branches[t.branch].color : def.accent;

        if (t.type === 'crossbow') TD.audio.play('shoot_crossbow');
        else if (t.type === 'mortar') TD.audio.play('shoot_mortar');
        else if (t.type === 'ballista') TD.audio.play('shoot_ballista');
        else if (t.type === 'arcane') TD.audio.play('shoot_arcane');

        for (let s = 0; s < shots; s++) {
          const spread = shots > 1 ? (s - (shots - 1) / 2) * 8 : 0;
          const perp = t.angle + Math.PI / 2;
          this.projectiles.push({
            kind: t.type,
            x: t.x + Math.cos(perp) * spread,
            y: t.y + Math.sin(perp) * spread,
            startX: t.x,
            startY: t.y,
            tx: target.x,
            ty: target.y,
            target,
            speed: st.projSpeed || 500,
            angle: t.angle,
            damage: dmg,
            color: projColor,
            stats: st,
            ownerTower: t,
            traveled: 0,
            totalDist: Math.max(1, Math.hypot(target.x - t.x, target.y - t.y))
          });
        }
      }
    }

    pickTarget(tower, def, range) {
      let best = null;
      let bestScore = -Infinity;

      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (e.flying && !def.canHitAir) continue;
        if (!e.flying && !def.canHitGround) continue;
        if (e.stealth && !e.revealed) continue;

        const d = Math.hypot(e.x - tower.x, e.y - tower.y);
        if (d > range + e.radius) continue;

        let score = 0;
        if (tower.targetMode === 'first') score = e.progress;
        else if (tower.targetMode === 'last') score = -e.progress;
        else if (tower.targetMode === 'strong') score = e.hp + (e.isBoss ? 100000 : 0);
        else if (tower.targetMode === 'close') score = -d;

        if (score > bestScore) {
          bestScore = score;
          best = e;
        }
      }
      return best;
    }

    fireChainLightning(tower, firstTarget, st, dmg) {
      TD.audio.play('shoot_arcane');
      const hitSet = new Set();
      const points = [{ x: tower.x, y: tower.y }];
      let curr = firstTarget;
      let currDmg = dmg;
      let jumps = st.chainCount || 4;
      let conductiveTriggered = false;

      // Reação Elemental: CONDUTIVIDADE (Geada + Raio Arcano em Cadeia)
      if (firstTarget && (firstTarget.frostTimer > 0 || firstTarget.freezeTimer > 0 || firstTarget.frostMeter >= 30)) {
        jumps += 2;
        conductiveTriggered = true;
        this.triggerElementalReaction('conductivity', firstTarget, tower);
      }

      for (let j = 0; j < jumps && curr; j++) {
        hitSet.add(curr);
        points.push({ x: curr.x, y: curr.y });
        const isFrosted = curr.frostTimer > 0 || curr.freezeTimer > 0 || curr.frostMeter >= 30;
        if (isFrosted && !conductiveTriggered) {
          jumps += 2;
          conductiveTriggered = true;
          this.triggerElementalReaction('conductivity', curr, tower);
        }
        const hitDmg = isFrosted ? Math.round(currDmg * 1.25) : currDmg;
        if (isFrosted) {
          this.damageByReaction.conductivity = (this.damageByReaction.conductivity || 0) + Math.max(0, hitDmg - currDmg);
        }
        this.damageEnemy(curr, hitDmg, { armorPierce: st.armorPierce || 0.9, stunDur: st.stunDur || 0 }, tower);
        currDmg = Math.round(currDmg * 0.86);

        // Próximo inimigo mais próximo
        let next = null;
        let bestD = (st.chainRange || 120) + (conductiveTriggered ? 28 : 0);
        for (const cand of this.enemies) {
          if (cand.hp <= 0 || hitSet.has(cand)) continue;
          if (cand.stealth && !cand.revealed) continue;
          const d = Math.hypot(cand.x - curr.x, cand.y - curr.y);
          if (d < bestD) {
            bestD = d;
            next = cand;
          }
        }
        curr = next;
      }

      this.effects.push({
        type: 'lightning',
        points,
        color: conductiveTriggered ? '#7dd3fc' : (tower.level >= 4 ? '#f43f5e' : '#fb7185'),
        life: conductiveTriggered ? 0.30 : 0.24,
        maxLife: conductiveTriggered ? 0.30 : 0.24
      });
    }

    firePiercingBeam(tower, target, st, dmg) {
      TD.audio.play('shoot_ballista');
      const ang = Math.atan2(target.y - tower.y, target.x - tower.x);
      const len = this.getTowerEffectiveRange(tower) + 60;
      const x2 = tower.x + Math.cos(ang) * len;
      const y2 = tower.y + Math.sin(ang) * len;

      this.effects.push({
        type: 'beam',
        x1: tower.x,
        y1: tower.y,
        x2,
        y2,
        color: tower.level >= 4 ? '#a5b4fc' : '#38bdf8',
        life: 0.28,
        maxLife: 0.28
      });

      const candidates = this.enemies
        .filter((e) => e.hp > 0 && distToSegment(e.x, e.y, tower.x, tower.y, x2, y2) <= e.radius + 14)
        .sort((a, b) => Math.hypot(a.x - tower.x, a.y - tower.y) - Math.hypot(b.x - tower.x, b.y - tower.y));

      const maxHits = st.pierceCount || 4;
      for (let i = 0; i < Math.min(maxHits, candidates.length); i++) {
        this.damageEnemy(candidates[i], dmg, { armorPierce: 1.0 }, tower);
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];

        // Se não for morteiro, acompanha alvo vivo
        if (p.kind !== 'mortar' && p.target && p.target.hp > 0) {
          p.tx = p.target.x;
          p.ty = p.target.y;
        }

        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        const dist = Math.hypot(dx, dy);
        const step = p.speed * dt;

        if (dist <= step + 8) {
          this.resolveProjectileHit(p);
          this.projectiles.splice(i, 1);
          continue;
        }

        p.angle = Math.atan2(dy, dx);
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        p.traveled += step;

        if (p.kind === 'mortar') {
          const frac = Math.min(1, p.traveled / p.totalDist);
          p.arcOffset = Math.sin(frac * Math.PI) * 34;
        }
      }
    }

    resolveProjectileHit(p) {
      const st = p.stats;

      if (st.splash) {
        // Explosão em área (Morteiro ou Podridão Nv.4)
        if (p.kind === 'mortar') {
          TD.audio.play('explosion');
          this.triggerShake(2.4, 0.13);
        }
        this.effects.push({
          type: 'ring',
          x: p.tx,
          y: p.ty,
          startR: 6,
          endR: st.splash,
          color: p.color,
          fill: p.color,
          life: 0.36,
          maxLife: 0.36
        });

        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (p.kind === 'mortar' && e.flying) continue;
          if (Math.hypot(e.x - p.tx, e.y - p.ty) <= st.splash + e.radius) {
            this.damageEnemy(e, p.damage, st, p.ownerTower);
          }
        }

        // Poça de lava (Morteiro Ramo A)
        if (st.lavaPool) {
          this.zones.push({
            x: p.tx,
            y: p.ty,
            radius: st.lavaPool.radius,
            dps: st.lavaPool.dps,
            life: st.lavaPool.duration,
            tick: 0.1,
            ownerTower: p.ownerTower
          });
        }

        // Estilhaços Abissais (Morteiro Ramo B)
        if (st.clusterCount) {
          for (let c = 0; c < st.clusterCount; c++) {
            const ang = (c / st.clusterCount) * Math.PI * 2 + Math.random() * 0.5;
            const cx = p.tx + Math.cos(ang) * 44;
            const cy = p.ty + Math.sin(ang) * 44;
            this.effects.push({
              type: 'ring',
              x: cx,
              y: cy,
              startR: 4,
              endR: 32,
              color: '#c084fc',
              fill: '#9333ea',
              life: 0.3,
              maxLife: 0.3
            });
            for (const e of this.enemies) {
              if (e.hp <= 0 || e.flying) continue;
              if (Math.hypot(e.x - cx, e.y - cy) <= 34 + e.radius) {
                this.damageEnemy(e, st.clusterDamage, { armorPierce: 0.5, armorBreak: st.armorBreak }, p.ownerTower);
              }
            }
          }
        }
        return;
      }

      // Acerto em alvo único
      if (p.target && p.target.hp > 0) {
        const hitOpts = p.sourceTag ? Object.assign({}, st, { sourceTag: p.sourceTag }) : st;
        if (st.slowPct) {
          this.applySlow(p.target, st.slowPct, 2.2);
        }
        if (st.frostBuild) {
          this.applyFrost(p.target, st.frostBuild, p.ownerTower, p.sourceTag || null);
        }
        this.damageEnemy(p.target, p.damage, hitOpts, p.ownerTower);
      }
    }

    creditDamage(amount, ownerTower = null, sourceTag = null) {
      if (!amount || amount <= 0) return;
      this.totalDamageDealt += amount;
      if (ownerTower) {
        ownerTower.totalDamage = (ownerTower.totalDamage || 0) + amount;
        if (this.damageByTowerType && ownerTower.type) {
          this.damageByTowerType[ownerTower.type] = (this.damageByTowerType[ownerTower.type] || 0) + amount;
        }
      } else if (sourceTag === 'ability') {
        if (this.damageByTowerType) {
          this.damageByTowerType.ability = (this.damageByTowerType.ability || 0) + amount;
        }
      }
    }

    damageEnemy(e, rawDamage, opts = {}, ownerTower = null) {
      if (!e || e.hp <= 0) return;
      const sourceTag = opts.sourceTag || null;
      const dailyMod = this.getDailyModifier();
      const critBleedMult = 1 + ((dailyMod && dailyMod.critBleedBonus) || 0);

      let dmg = rawDamage;
      let isCrit = false;

      // Bônus contra Bosses e Voadores (Balista Ramo A)
      if (opts.bossAirBonus && (e.isBoss || e.flying)) {
        dmg *= opts.bossAirBonus;
      }

      // Relíquia: Lâmina dos Cinza-Jurados (+dano contra Lordes)
      if (e.isBoss && ownerTower && this.relicBonuses && this.relicBonuses.bossDamageBonus) {
        dmg *= 1 + this.relicBonuses.bossDamageBonus;
      }

      // Crítico
      if (opts.critChance && Math.random() < opts.critChance) {
        dmg *= (opts.critMult || 2.2) * critBleedMult;
        isCrit = true;
      }

      // Bônus de alvo sob Congelamento (+25% dano!)
      if (e.frostTimer > 0) {
        dmg *= 1.25;
      }

      // Reação Elemental: ESTILHAÇAR (Geada/Congelado + Balista ou Morteiro)
      const isHeavyImpact = ownerTower && (ownerTower.type === 'ballista' || ownerTower.type === 'mortar') && !opts.silent;
      if (isHeavyImpact && (e.frostTimer > 0 || e.freezeTimer > 0) && this.canTriggerReaction(e, 'shatter')) {
        const preShatter = dmg;
        dmg *= 1.35;
        this.damageByReaction.shatter = (this.damageByReaction.shatter || 0) + Math.max(0, dmg - preShatter);
        this.triggerElementalReaction('shatter', e, ownerTower, dmg);
      }

      // Quebra de armadura
      if (opts.armorBreak) {
        e.armorBreak = Math.max(e.armorBreak, opts.armorBreak);
        e.armorBreakTimer = 5.0;
      }

      // Mitigação de armadura (+ bônus de buff do Boss)
      const pierce = opts.armorPierce || 0;
      const bonusArmor = e.selfBuff && e.selfBuff.armorBonus ? e.selfBuff.armorBonus : 0;
      const totalArmor = Math.min(0.85, e.armor + bonusArmor);
      const effArmor = Math.max(0, totalArmor * (1 - e.armorBreak) * (1 - pierce));
      dmg = Math.max(1, dmg * (1 - effArmor));

      // Redução de dano de buff de Boss (Barreira Lunar, Ordem Áurea, Chama dos Lordes, Égide do Eclipse)
      if (e.selfBuff && e.selfBuff.dmgReduction) {
        dmg = Math.max(1, dmg * (1 - e.selfBuff.dmgReduction));
      }

      // Absorção por escudo
      const preHitTotal = dmg;
      if (e.shield > 0) {
        const absorbed = Math.min(e.shield, dmg);
        e.shield -= absorbed;
        dmg -= absorbed;
      }

      const actualHpLoss = Math.min(e.hp, dmg);
      e.hp -= dmg;
      const credited = Math.max(0, (preHitTotal - dmg) + actualHpLoss);
      this.creditDamage(credited, ownerTower, sourceTag);
      if (!opts.silent) {
        e.hitFlash = 1;
      }

      if (isCrit && !opts.silent) {
        this.addFloatingText(e.x, e.y - e.radius - 10, `CRIT ${Math.round(dmg)}!`, '#fde047', true);
      }

      // Status adicionais (com imunidade temporária pós-stun para evitar permastun)
      if (opts.stunDur && opts.stunDur > 0 && e.stunResistTimer <= 0) {
        const dur = e.isBoss ? opts.stunDur * (e.towerDestroyer ? 0.12 : 0.30) : opts.stunDur;
        e.stunTimer = Math.max(e.stunTimer, dur);
        e.stunResistTimer = dur + (e.isBoss ? 3.0 : 1.4);
      }

      if (opts.burnDps && opts.burnDps > 0) {
        e.burnDps = Math.max(e.burnDps, opts.burnDps);
        e.burnTimer = 3.2;
        if (ownerTower) e.burnOwner = ownerTower;
        // Reação Elemental: CHOQUE TÉRMICO (Queimadura sobre Geada)
        if ((e.frostTimer > 0 || e.freezeTimer > 0 || e.frostMeter >= 30) && this.canTriggerReaction(e, 'thermal_shock')) {
          this.triggerElementalReaction('thermal_shock', e, ownerTower, 0, sourceTag);
        }
      }

      if (opts.rotDps && opts.rotDps > 0) {
        e.rotDps = Math.max(e.rotDps, opts.rotDps);
        e.rotTimer = Math.max(e.rotTimer, opts.rotDur || 4.0);
        if (ownerTower) e.rotOwner = ownerTower;
        if (opts.rotSpreadRadius) {
          e.rotSpreadRadius = Math.max(e.rotSpreadRadius, opts.rotSpreadRadius);
        }
        // Reação Elemental: SANGUE CORRUPTO (Podridão sobre alvo já sangrando)
        if (!e.bleedImmune && e.bleedMeter >= 25 && this.canTriggerReaction(e, 'corrupt_blood')) {
          e.bleedMeter += 18;
          this.triggerElementalReaction('corrupt_blood', e, ownerTower, 0, sourceTag);
        }
      }

      // Hemorragia (Bleed)
      if (opts.bleedBuild && !e.bleedImmune && e.hp > 0) {
        const isRotted = e.rotTimer > 0;
        const build = opts.bleedBuild * (1 - e.bleedResist) * (isRotted ? 1.45 : 1.0);
        e.bleedMeter += build;
        if (isRotted && this.canTriggerReaction(e, 'corrupt_blood')) {
          this.triggerElementalReaction('corrupt_blood', e, ownerTower, 0, sourceTag);
        }
        if (e.bleedMeter >= 100) {
          e.bleedMeter = 0;
          const pct = opts.bleedPct || 0.18;
          let bleedDmg = Math.round((e.isBoss ? Math.min(e.maxHp * 0.075, e.maxHp * pct) : e.maxHp * pct) * critBleedMult);
          let corruptBonus = 0;
          if (isRotted) {
            corruptBonus = Math.round(bleedDmg * 0.25);
            bleedDmg += corruptBonus;
          }
          if (e.bleedMaxDmg && bleedDmg > e.bleedMaxDmg) {
            bleedDmg = e.bleedMaxDmg;
          }
          const bleedCred = Math.min(e.hp, bleedDmg);
          e.hp -= bleedDmg;
          this.creditDamage(bleedCred, ownerTower, sourceTag);
          if (corruptBonus > 0) {
            this.damageByReaction.corrupt_blood = (this.damageByReaction.corrupt_blood || 0) + Math.min(bleedCred, corruptBonus);
          }
          TD.audio.play('bleed_proc');
          this.addFloatingText(e.x, e.y - e.radius - 14, `HEMORRAGIA -${bleedDmg}`, '#fb7185', true);
          this.effects.push({
            type: 'ring',
            x: e.x,
            y: e.y,
            startR: 6,
            endR: opts.bleedSplash || 34,
            color: '#e11d48',
            fill: '#be123c',
            life: 0.38,
            maxLife: 0.38
          });
          if (opts.bleedSplash) {
            for (const other of this.enemies) {
              if (other !== e && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= opts.bleedSplash) {
                const splashDmg = Math.round(bleedDmg * 0.45);
                const sCred = Math.min(other.hp, splashDmg);
                other.hp -= splashDmg;
                this.creditDamage(sCred, ownerTower, sourceTag);
              }
            }
          }
        }
      }

      // Checa Fase 2 do Boss (abaixo de 50% HP)
      if (e.isBoss && !e.phase2Active && e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
        this.activateBossPhase2(e);
      }

      // Morte do inimigo
      if (e.hp <= 0) {
        this.handleEnemyDeath(e, ownerTower, sourceTag);
      }
    }

    applySlow(e, pct, dur) {
      if (pct >= e.slowPct || e.slowTimer <= 0.2) {
        e.slowPct = Math.max(e.slowPct, pct);
      }
      e.slowTimer = Math.max(e.slowTimer, dur);
    }

    applyFrost(e, build, ownerTower = null, sourceTag = null) {
      if (e.hp <= 0) return;
      // Reação Elemental: CHOQUE TÉRMICO (Geada sobre Queimadura)
      if (e.burnTimer > 0 && this.canTriggerReaction(e, 'thermal_shock')) {
        this.triggerElementalReaction('thermal_shock', e, ownerTower, 0, sourceTag);
      }
      e.frostMeter += build * (1 - e.slowResist * 0.5);
      if (e.frostMeter >= 100) {
        e.frostMeter = 0;
        e.frostTimer = 6.0;
        const burst = Math.round(e.isBoss ? Math.min(260, e.maxHp * 0.07) : e.maxHp * 0.12);
        const fCred = Math.min(e.hp, burst);
        e.hp -= burst;
        this.creditDamage(fCred, ownerTower, sourceTag);
        TD.audio.play('frost_proc');
        this.addFloatingText(e.x, e.y - e.radius - 14, `GEADA -${burst}`, '#7dd3fc', true);
        if (e.hp <= 0) {
          this.handleEnemyDeath(e, ownerTower, sourceTag);
        }
      }
    }

    /* ==================== REAÇÕES / SINERGIAS ELEMENTAIS ==================== */
    canTriggerReaction(e, kind) {
      if (!e || e.hp <= 0) return false;
      if (!e.reactionCd) e.reactionCd = {};
      const last = e.reactionCd[kind] || -99;
      return (this.elapsed - last) >= 2.2;
    }

    triggerElementalReaction(kind, e, ownerTower = null, refDmg = 0, sourceTag = null) {
      if (!e || e.hp <= 0) return;
      if (!e.reactionCd) e.reactionCd = {};
      e.reactionCd[kind] = this.elapsed;

      if (this.reactionCounts) {
        this.reactionCounts[kind] = (this.reactionCounts[kind] || 0) + 1;
      }

      if (TD.storage && TD.storage.recordReaction) {
        TD.storage.recordReaction(kind);
      }

      if (kind === 'shatter') {
        const shardDmg = Math.max(18, Math.round(refDmg * 0.35));
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 6,
          endR: 58,
          color: '#bae6fd',
          fill: '#38bdf8',
          lineWidth: 2.8,
          life: 0.38,
          maxLife: 0.38
        });
        this.spawnBurstParticles(e.x, e.y - 8, '#bae6fd', 10, 88);
        this.addFloatingText(e.x, e.y - e.radius - 20, 'ESTILHAÇAR!', '#bae6fd', true);
        TD.audio.play('frost_proc');
        for (const other of this.enemies) {
          if (other !== e && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= 58 + other.radius) {
            const cred = Math.min(other.hp, shardDmg);
            other.hp -= shardDmg;
            this.creditDamage(cred, ownerTower, sourceTag);
            this.damageByReaction.shatter = (this.damageByReaction.shatter || 0) + cred;
            if (other.hp <= 0) this.handleEnemyDeath(other, ownerTower, sourceTag);
          }
        }
      } else if (kind === 'thermal_shock') {
        e.armorBreak = Math.max(e.armorBreak || 0, 0.35);
        e.armorBreakTimer = Math.max(e.armorBreakTimer || 0, 6.0);
        const burst = Math.max(20, Math.round(Math.min(e.maxHp * 0.06, 220)));
        const cred = Math.min(e.hp, burst);
        e.hp -= burst;
        this.creditDamage(cred, ownerTower, sourceTag);
        this.damageByReaction.thermal_shock = (this.damageByReaction.thermal_shock || 0) + cred;
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 6,
          endR: 46,
          color: '#fb923c',
          fill: '#7dd3fc',
          lineWidth: 2.4,
          life: 0.42,
          maxLife: 0.42
        });
        this.spawnBurstParticles(e.x, e.y - 10, '#fed7aa', 9, 64);
        this.addFloatingText(e.x, e.y - e.radius - 20, 'CHOQUE TÉRMICO!', '#fb923c', true);
        if (e.hp <= 0) this.handleEnemyDeath(e, ownerTower, sourceTag);
      } else if (kind === 'corrupt_blood') {
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 5,
          endR: 42,
          color: '#f43f5e',
          fill: '#9d174d',
          lineWidth: 2.2,
          life: 0.36,
          maxLife: 0.36
        });
        this.spawnBurstParticles(e.x, e.y - 8, '#f43f5e', 8, 66);
        this.addFloatingText(e.x, e.y - e.radius - 20, 'SANGUE CORRUPTO!', '#fb7185', true);
      } else if (kind === 'conductivity') {
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 6,
          endR: 50,
          color: '#a78bfa',
          fill: '#38bdf8',
          lineWidth: 2.4,
          life: 0.34,
          maxLife: 0.34
        });
        this.spawnBurstParticles(e.x, e.y - 10, '#a78bfa', 8, 78);
        this.addFloatingText(e.x, e.y - e.radius - 20, 'CONDUTIVIDADE!', '#c4b5fd', true);
      }
    }

    castBossSkill(boss, sk) {
      const wantsTowerDebuff = sk.kind === 'tower_debuff' || sk.kind === 'hybrid';
      const wantsSelfBuff = sk.kind === 'self_buff' || sk.kind === 'hybrid';

      let targets = [];
      if (wantsTowerDebuff) {
        const range = sk.range || 190;
        const inRange = this.towers
          .filter((t) => Math.hypot(t.x - boss.x, t.y - boss.y) <= range)
          .sort((a, b) => Math.hypot(a.x - boss.x, a.y - boss.y) - Math.hypot(b.x - boss.x, b.y - boss.y));
        targets = sk.maxTargets ? inRange.slice(0, sk.maxTargets) : inRange;
        if (sk.kind === 'tower_debuff' && targets.length === 0) {
          return false;
        }
      }

      if (wantsSelfBuff) {
        const dur = sk.selfDuration || sk.duration || 4.0;
        boss.selfBuff = {
          name: sk.name,
          label: sk.selfLabel || sk.shortLabel || sk.name,
          icon: sk.icon || 'sigil',
          color: sk.color || '#facc15',
          timer: dur,
          maxTimer: dur,
          armorBonus: sk.armorBonus || 0,
          speedBonus: sk.speedBonus || 0,
          dmgReduction: sk.dmgReduction || 0
        };
        if (sk.shieldGain) {
          boss.shield += sk.shieldGain;
        }
        if (sk.healAmount) {
          const healMult = boss.rotTimer > 0 ? 0.35 : 1.0;
          const healed = Math.round(sk.healAmount * healMult);
          boss.hp = Math.min(boss.maxHp, boss.hp + healed);
          this.addFloatingText(boss.x, boss.y - boss.radius - 32, `+${healed.toLocaleString('pt-BR')} HP`, '#86efac', true);
        }
        if (sk.cleanse) {
          boss.slowPct = 0;
          boss.slowTimer = 0;
          boss.armorBreak = 0;
          boss.armorBreakTimer = 0;
        }
      }

      if (targets.length > 0) {
        const dur = sk.duration || 3.8;
        for (const t of targets) {
          t.debuff = {
            name: sk.name,
            label: sk.shortLabel || sk.name,
            icon: sk.icon || 'warning',
            color: sk.color || '#ef4444',
            timer: dur,
            maxTimer: dur,
            ratePenalty: sk.ratePenalty || 0,
            damagePenalty: sk.damagePenalty || 0,
            rangePenalty: sk.rangePenalty || 0,
            disabled: !!sk.disable
          };
          this.effects.push({
            type: sk.disable ? 'lightning' : 'ring',
            points: sk.disable ? [{ x: boss.x, y: boss.y - 18 }, { x: t.x, y: t.y }] : undefined,
            x: t.x,
            y: t.y,
            startR: 6,
            endR: 34,
            color: sk.color || '#ef4444',
            fill: sk.color || '#ef4444',
            lineWidth: 2.5,
            life: sk.disable ? 0.36 : 0.42,
            maxLife: sk.disable ? 0.36 : 0.42
          });
          this.spawnBurstParticles(t.x, t.y - 10, sk.color || '#ef4444', 6, 48);
        }
      }

      this.effects.push({
        type: 'ring',
        x: boss.x,
        y: boss.y,
        startR: 10,
        endR: wantsTowerDebuff ? (sk.range || 180) : 82,
        color: sk.color || '#facc15',
        fill: wantsSelfBuff ? (sk.color || '#facc15') : null,
        lineWidth: 3,
        life: 0.55,
        maxLife: 0.55
      });
      this.spawnBurstParticles(boss.x, boss.y - 18, sk.color || '#facc15', 10, 72);
      this.addFloatingText(boss.x, boss.y - boss.radius - 20, sk.castText || sk.name.toUpperCase(), sk.color || '#fde047', true);
      TD.audio.play(wantsSelfBuff ? 'ability' : 'shoot_arcane');
      this.emitChange();
      return true;
    }

    destroyTowerByBoss(boss, tower, craterDur = 1.6) {
      if (!tower) return;
      const tx = tower.x;
      const ty = tower.y;
      this.effects.push({
        type: 'eclipse_smash',
        x1: boss.x,
        y1: boss.y,
        x2: tx,
        y2: ty,
        life: 0.42,
        maxLife: 0.42
      });
      this.effects.push({
        type: 'ring',
        x: tx,
        y: ty,
        startR: 8,
        endR: 54,
        color: '#ef4444',
        fill: '#991b1b',
        lineWidth: 3.5,
        life: 0.48,
        maxLife: 0.48
      });
      this.spawnBurstParticles(tx, ty - 8, '#f97316', 14, 95);
      this.spawnBurstParticles(tx, ty - 8, '#a8a29e', 10, 72);
      this.addFloatingText(tx, ty - 24, 'TORRE DESTRUÍDA', '#e0969b', true, true);
      this.craters.push({ x: tx, y: ty, life: craterDur, maxLife: craterDur });
      this.removeTower(tower);
      this.triggerShake(9, 0.42);
      TD.audio.play('explosion');
    }

    activateBossPhase2(boss) {
      boss.phase2Active = true;
      const p2 = boss.phase2;
      if (p2.speedMult) boss.speed *= p2.speedMult;
      if (p2.shield) boss.shield += p2.shield;
      if (p2.spawnId && p2.spawnCount) {
        for (let i = 0; i < p2.spawnCount; i++) {
          this.spawnEnemy(p2.spawnId, false, boss.pathIndex, Math.max(10, boss.dist - 22 * (i + 1)));
        }
      }
      if (p2.smashRadius) {
        const nearby = this.towers.filter((t) => Math.hypot(t.x - boss.x, t.y - boss.y) <= p2.smashRadius);
        for (const t of nearby) {
          this.destroyTowerByBoss(boss, t, 1.8);
        }
      }
      this.effects.push({
        type: 'ring',
        x: boss.x,
        y: boss.y,
        startR: 12,
        endR: 110,
        color: '#f97316',
        fill: '#dc2626',
        life: 0.65,
        maxLife: 0.65
      });
      TD.audio.play('boss_spawn');
      this.triggerShake(6.5, 0.36);
      this.showBanner('FASE II DESPERTADA', p2.banner || boss.name, 'crimson', 2.4);
    }

    handleEnemyDeath(e, ownerTower, sourceTag = null) {
      // Esqueleto Reanimado: revive 1x se não estiver sob Podridão ou Queimadura
      if (e.canRevive && !e.revivedOnce && e.rotTimer <= 0 && e.burnTimer <= 0) {
        e.revivedOnce = true;
        e.hp = Math.round(e.maxHp * 0.45);
        this.addFloatingText(e.x, e.y - 16, 'REANIMADO!', '#e2e8f0', true);
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 4,
          endR: 24,
          color: '#e2e8f0',
          life: 0.35,
          maxLife: 0.35
        });
        return;
      }

      // Contágio da Podridão Escarlate (Altar Ramo B)
      if (e.rotTimer > 0 && e.rotSpreadRadius > 0) {
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 5,
          endR: e.rotSpreadRadius,
          color: '#db2777',
          fill: '#be185d',
          life: 0.42,
          maxLife: 0.42
        });
        for (const other of this.enemies) {
          if (other !== e && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= e.rotSpreadRadius) {
            other.rotDps = Math.max(other.rotDps, e.rotDps);
            other.rotTimer = Math.max(other.rotTimer, 4.5);
            other.rotSpreadRadius = Math.max(other.rotSpreadRadius, e.rotSpreadRadius * 0.8);
          }
        }
      }

      const dailyMod = this.getDailyModifier();
      const mult = (this.doubleRunesTimer > 0 ? 2 : 1) * (1 + ((this.relicBonuses && this.relicBonuses.killRuneBonus) || 0) + ((dailyMod && dailyMod.killRuneBonus) || 0));
      const gain = Math.round(e.reward * mult);
      this.addRunes(gain, e.x, e.y - 8);
      this.kills += 1;
      if (ownerTower) ownerTower.kills += 1;
      if (this.selectedEnemy === e) this.selectedEnemy = null;

      if (e.isBoss) {
        TD.audio.play('boss_felled');
        if (TD.music) TD.music.setBossIntensity(false);
        this.spawnBurstParticles(e.x, e.y, '#facc15', 26, 120);
        this.spawnBurstParticles(e.x, e.y, '#f97316', 18, 85);
        this.showBanner('GRANDE INIMIGO ABATIDO', `${e.name} virou cinzas (+${gain} ◈)`, 'gold', 3.0);
        this.effects.push({
          type: 'ring',
          x: e.x,
          y: e.y,
          startR: 12,
          endR: 130,
          color: '#facc15',
          fill: '#f59e0b',
          life: 0.85,
          maxLife: 0.85
        });
      } else {
        TD.audio.play('enemy_die');
        this.spawnBurstParticles(e.x, e.y, e.accent || '#fb923c', 7, 58);
      }

      this.emitChange();
    }

    onWaveCleared() {
      this.waveActive = false;
      const bonus = this.stage.isBossRush
        ? this.stage.waveBonus + this.waveIndex * 30
        : this.stage.waveBonus + this.waveIndex * 8;
      this.addRunes(bonus, 480, 90);
      this.addFloatingText(480, 66, `Onda ${this.waveIndex} limpa! +${bonus} ◈`, '#f4d88c', true);

      if (this.stage.isBossRush) {
        TD.storage.recordBossRushProgress(this.waveIndex, this.waveIndex >= this.stage.waves.length);
      }

      if (this.endlessMode) {
        TD.storage.recordEndlessWave(this.stage.id, this.waveIndex);
        TD.storage.evaluateAchievements();
        this.saveBattleCheckpoint();
        this.intermissionTimer = this.autoWave ? 1.5 : 10.0;
        this.emitChange();
        return;
      }

      if (this.waveIndex >= this.stage.waves.length) {
        // Vitória na fase!
        this.victoryAchieved = true;
        this.gameOver = true;
        const lifeRatio = this.lives / Math.max(1, this.maxLives);
        const stars = lifeRatio >= 0.9 ? 3 : lifeRatio >= 0.5 ? 2 : 1;
        if (!this.stage.isBossRush && !this.dailyTrial) {
          TD.storage.recordStageWin(this.stage.id, stars, this.activeOathIds);
        }
        if (this.dailyTrial && TD.storage.recordDailyResult) {
          TD.storage.recordDailyResult(this.dailyTrial.dateKey, {
            won: true,
            stars,
            wave: this.waveIndex,
            lives: this.lives,
            maxLives: this.maxLives,
            kills: this.kills,
            totalDamage: Math.round(this.totalDamageDealt),
            modifierId: this.dailyTrial.modifier ? this.dailyTrial.modifier.id : null
          });
        }
        if (TD.storage.clearCheckpoint) TD.storage.clearCheckpoint();
        TD.storage.addKills(this.kills);
        TD.storage.evaluateAchievements({
          victory: true,
          stage: this.stage,
          lives: this.lives,
          maxLives: this.maxLives,
          activeOathIds: this.activeOathIds
        });
        if (this.cb.onResult) {
          this.cb.onResult({
            victory: true,
            stars,
            stage: this.stage,
            lives: this.lives,
            maxLives: this.maxLives,
            kills: this.kills,
            wave: this.waveIndex,
            totalDamage: Math.round(this.totalDamageDealt),
            mvpTowers: this.getMvpTowers(3),
            damageReport: this.buildDamageReport(),
            dailyTrial: this.dailyTrial,
            activeOaths: this.oathMods ? this.oathMods.list : []
          });
        }
      } else {
        this.saveBattleCheckpoint();
        this.intermissionTimer = this.autoWave ? 1.5 : 12.0;
      }

      this.emitChange();
    }

    continueEndless() {
      this.endlessMode = true;
      this.gameOver = false;
      this.paused = false;
      this.intermissionTimer = 8.0;
      this.saveBattleCheckpoint();
      this.showBanner('NOVO JOGO+ INFINITO', 'Hordas e Lordes sem fim!', 'gold', 2.4);
      this.emitChange();
    }

    triggerDefeat() {
      this.gameOver = true;
      TD.audio.play('defeat');
      if (TD.music) TD.music.setBossIntensity(false);
      if (TD.storage.clearCheckpoint) TD.storage.clearCheckpoint();
      TD.storage.addKills(this.kills);
      if (this.stage && this.stage.isBossRush) {
        TD.storage.recordBossRushProgress(Math.max(0, this.waveIndex - 1), false);
      }
      if (this.dailyTrial && TD.storage.recordDailyResult) {
        TD.storage.recordDailyResult(this.dailyTrial.dateKey, {
          won: false,
          stars: 0,
          wave: this.waveIndex,
          lives: 0,
          maxLives: this.maxLives,
          kills: this.kills,
          totalDamage: Math.round(this.totalDamageDealt),
          modifierId: this.dailyTrial.modifier ? this.dailyTrial.modifier.id : null
        });
      }
      if (this.endlessMode) {
        TD.storage.recordEndlessWave(this.stage.id, Math.max(this.stage.waves.length, this.waveIndex - 1));
      }
      TD.storage.evaluateAchievements();
      this.showBanner('A CHAMA SE APAGOU', 'VOCÊ MORREU', 'crimson', 2.2);
      if (this.cb.onResult) {
        this.cb.onResult({
          victory: false,
          stars: 0,
          stage: this.stage,
          lives: 0,
          maxLives: this.maxLives,
          kills: this.kills,
          wave: this.waveIndex,
          endless: this.endlessMode,
          totalDamage: Math.round(this.totalDamageDealt),
          mvpTowers: this.getMvpTowers(3),
          damageReport: this.buildDamageReport(),
          dailyTrial: this.dailyTrial,
          activeOaths: this.oathMods ? this.oathMods.list : []
        });
      }
      this.emitChange();
    }

    /* ==================== RELATÓRIO DE DANO PÓS-BATALHA ==================== */
    buildDamageReport() {
      const sourceMeta = {
        crossbow: { name: 'Besta da Vigília', color: '#d4af5a' },
        mortar:   { name: 'Morteiro de Cinzas', color: '#f97316' },
        ballista: { name: 'Balista Caça-Dragões', color: '#60a5fa' },
        frost:    { name: 'Obelisco da Geada', color: '#38bdf8' },
        arcane:   { name: 'Altar Arcano', color: '#a78bfa' },
        shrine:   { name: 'Santuário da Graça', color: '#facc15' },
        ability:  { name: 'Encantamentos', color: '#fb7185' }
      };
      const bySource = Object.keys(this.damageByTowerType || {})
        .map((key) => ({
          id: key,
          name: (sourceMeta[key] && sourceMeta[key].name) || key,
          color: (sourceMeta[key] && sourceMeta[key].color) || '#c8a962',
          damage: Math.round(this.damageByTowerType[key] || 0)
        }))
        .filter((x) => x.damage > 0)
        .sort((a, b) => b.damage - a.damage);

      const byReaction = (TD.REACTIONS || []).map((r) => ({
        id: r.id,
        name: r.name,
        icon: r.icon,
        color: r.color,
        count: (this.reactionCounts && this.reactionCounts[r.id]) || 0,
        damage: Math.round((this.damageByReaction && this.damageByReaction[r.id]) || 0)
      })).filter((x) => x.count > 0 || x.damage > 0)
        .sort((a, b) => b.damage - a.damage || b.count - a.count);

      return { bySource, byReaction };
    }

    /* ==================== CHECKPOINT AUTOMÁTICO ==================== */
    buildCheckpointSnapshot() {
      if (!this.stage || this.gameOver) return null;
      return {
        version: 1,
        savedAt: Date.now(),
        stageId: this.stage.id,
        stageRoman: this.stage.roman,
        stageName: this.stage.name,
        isBossRush: !!this.stage.isBossRush,
        endlessMode: !!this.endlessMode,
        dailyTrial: this.dailyTrial ? {
          dateKey: this.dailyTrial.dateKey,
          dateLabel: this.dailyTrial.dateLabel,
          stageId: this.dailyTrial.stageId,
          modifierId: this.dailyTrial.modifier ? this.dailyTrial.modifier.id : null,
          oathIds: [...(this.dailyTrial.oathIds || [])]
        } : null,
        waveIndex: this.waveIndex,
        totalWaves: this.stage.waves.length,
        runes: Math.round(this.runes),
        lives: this.lives,
        maxLives: this.maxLives,
        kills: this.kills,
        totalRunesEarned: Math.round(this.totalRunesEarned),
        totalDamageDealt: Math.round(this.totalDamageDealt),
        damageByTowerType: Object.assign({}, this.damageByTowerType),
        damageByReaction: Object.assign({}, this.damageByReaction),
        reactionCounts: Object.assign({}, this.reactionCounts),
        retiredTowers: (this.retiredTowers || []).slice(0, 20),
        equippedRelicIds: [...(this.equippedRelicIds || [])],
        activeOathIds: [...(this.activeOathIds || [])],
        abilities: Object.keys(this.abilities || {}).reduce((acc, k) => {
          acc[k] = {
            unlocked: !!this.abilities[k].unlocked,
            cooldown: Math.round(this.abilities[k].cooldown || 0)
          };
          return acc;
        }, {}),
        towers: this.towers.map((t) => ({
          type: t.type,
          x: t.x,
          y: t.y,
          level: t.level,
          branch: t.branch,
          invested: t.invested,
          targetMode: t.targetMode,
          kills: t.kills || 0,
          totalDamage: Math.round(t.totalDamage || 0),
          rallyPoint: t.rallyPoint ? { x: t.rallyPoint.x, y: t.rallyPoint.y } : null,
          terrainSpot: t.terrainSpot || null
        }))
      };
    }

    saveBattleCheckpoint() {
      if (!TD.storage || !TD.storage.saveCheckpoint) return;
      if (!this.stage || this.gameOver) return;
      const snap = this.buildCheckpointSnapshot();
      if (snap) TD.storage.saveCheckpoint(snap);
    }

    loadFromCheckpoint(snap) {
      if (!snap || !snap.stageId) return false;
      let dailyObj = null;
      if (snap.dailyTrial) {
        const mod = (TD.DAILY_MODIFIERS || []).find((m) => m.id === snap.dailyTrial.modifierId) || (TD.DAILY_MODIFIERS && TD.DAILY_MODIFIERS[0]);
        const oaths = (snap.dailyTrial.oathIds || []).map((id) => TD.getOathById && TD.getOathById(id)).filter(Boolean);
        const st = TD.STAGES.find((s) => s.id === snap.dailyTrial.stageId) || TD.STAGES[0];
        dailyObj = {
          dateKey: snap.dailyTrial.dateKey,
          dateLabel: snap.dailyTrial.dateLabel,
          stageId: snap.dailyTrial.stageId,
          stage: st,
          modifier: mod,
          oathIds: snap.dailyTrial.oathIds || [],
          oaths
        };
      }

      this.loadStage(snap.stageId, !!snap.endlessMode, {
        fromCheckpoint: true,
        dailyTrial: dailyObj,
        equippedRelicIds: snap.equippedRelicIds,
        activeOathIds: snap.activeOathIds
      });

      this.waveIndex = Math.max(0, snap.waveIndex || 0);
      this.waveActive = false;
      this.intermissionTimer = 0;
      this.runes = Math.round(snap.runes || 0);
      this.maxLives = Math.max(1, snap.maxLives || this.maxLives);
      this.lives = Math.max(1, Math.min(this.maxLives, snap.lives || this.maxLives));
      this.kills = snap.kills || 0;
      this.totalRunesEarned = snap.totalRunesEarned || 0;
      this.totalDamageDealt = snap.totalDamageDealt || 0;
      if (snap.damageByTowerType) {
        for (const k of Object.keys(this.damageByTowerType)) {
          if (Number.isFinite(snap.damageByTowerType[k])) {
            this.damageByTowerType[k] = snap.damageByTowerType[k];
          }
        }
      }
      if (snap.damageByReaction) Object.assign(this.damageByReaction, snap.damageByReaction);
      if (snap.reactionCounts) Object.assign(this.reactionCounts, snap.reactionCounts);
      this.retiredTowers = Array.isArray(snap.retiredTowers) ? [...snap.retiredTowers] : [];

      if (snap.abilities) {
        for (const ab of TD.ABILITIES) {
          if (snap.abilities[ab.id]) {
            this.abilities[ab.id].unlocked = !!snap.abilities[ab.id].unlocked;
            this.abilities[ab.id].cooldown = snap.abilities[ab.id].cooldown || 0;
          }
        }
      }

      this.towers = [];
      this.summons = [];
      if (Array.isArray(snap.towers)) {
        for (const td of snap.towers) {
          const tower = {
            id: this.nextId++,
            type: td.type,
            x: td.x,
            y: td.y,
            level: td.level || 1,
            branch: td.branch || null,
            invested: td.invested || 0,
            targetMode: td.targetMode || 'first',
            cooldown: 0,
            runeTimer: 3.0,
            angle: 0,
            recoil: 0,
            muzzleFlash: 0,
            bossTargetAlpha: 0,
            kills: td.kills || 0,
            totalDamage: td.totalDamage || 0,
            buffed: false,
            auraDamageBonus: 0,
            auraRateBonus: 0,
            auraRangeBonus: 0,
            rallyPoint: td.rallyPoint ? { x: td.rallyPoint.x, y: td.rallyPoint.y } : null,
            terrainSpot: td.terrainSpot || null,
            debuff: null,
            summonRespawn: 0
          };
          this.towers.push(tower);
          if (tower.type === 'shrine') {
            this.syncShrineSummons(tower);
          }
        }
      }

      this.showBanner('PARTIDA RESTAURADA', `Onda ${this.waveIndex + 1} pronta para invocação`, 'gold', 2.4);
      this.emitChange();
      return true;
    }

    getMvpTowers(limit = 3) {
      const all = [...this.retiredTowers];
      for (const t of this.towers) {
        const st = this.getTowerStats(t);
        const def = TD.TOWERS[t.type];
        all.push({
          type: t.type,
          level: t.level,
          branch: t.branch,
          name: (st && st.name) || (def && def.name) || t.type,
          kills: t.kills || 0,
          totalDamage: Math.round(t.totalDamage || 0),
          retired: false
        });
      }
      return all
        .filter((x) => x.totalDamage > 0 || x.kills > 0)
        .sort((a, b) => b.totalDamage - a.totalDamage || b.kills - a.kills)
        .slice(0, limit);
    }

    /* ==================== UTILITÁRIOS ==================== */
    addRunes(amount, x, y) {
      if (this.isInfiniteRunes()) return;
      const gain = Math.round(Number(amount) || 0);
      if (gain === 0) return;
      this.runes = Math.max(0, Math.round(this.runes + gain));
      this.totalRunesEarned += gain;
      if (x !== undefined && y !== undefined) {
        this.addFloatingText(x, y, `+${gain} ◈`, '#f4d88c', false);
      }
      this.emitChange();
    }

    addFloatingText(x, y, text, color = '#fff', bold = false, important = false) {
      if (!important && TD.storage && TD.storage.data && TD.storage.data.showFloatingText === false) {
        return;
      }
      if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) {
        this.floatingTexts.shift();
      }
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        bold,
        life: 0.95,
        maxLife: 0.95
      });
    }

    spawnBurstParticles(x, y, color, count = 8, speed = 65) {
      const avail = MAX_PARTICLES - this.particles.length;
      if (avail <= 0) return;
      const n = Math.min(count, avail);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.4 + Math.random() * 0.8);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 24,
          size: 1.8 + Math.random() * 2.6,
          color,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7
        });
      }
    }

    updateEffects(dt) {
      if (this.effects.length > MAX_EFFECTS) {
        this.effects.splice(0, this.effects.length - MAX_EFFECTS);
      }
      for (let i = this.effects.length - 1; i >= 0; i--) {
        this.effects[i].life -= dt;
        if (this.effects[i].life <= 0) this.effects.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 28 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    getActiveBoss() {
      return this.enemies.find((e) => e.isBoss && e.hp > 0) || null;
    }

    showBanner(title, subtitle = '', tone = 'gold', duration = 2.4) {
      if (this.cb.onBanner) {
        this.cb.onBanner(title, subtitle, tone, duration);
      }
    }

    emitChange() {
      if (this.cb.onStateChange) {
        this.cb.onStateChange(this);
      }
    }
  }

  TD.GameEngine = GameEngine;
})(window);
