/* ==========================================================================
   storage.js — Salvamento automático no localStorage
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});
  const STORAGE_KEY = 'bastiao_das_cinzas_save_v1';
  const CHECKPOINT_KEY = 'bastiao_das_cinzas_checkpoint_v1';

  const BLUEPRINT_ORDER = ['2', '3A', '3B', '4A', '4B'];

  const defaultSave = () => ({
    unlockedStage: 1,
    stars: {},              // { stageId: 1..3 }
    bestEndless: {},        // { stageId: waveNumber }
    seenEnemies: {},        // { enemyId: true }
    seenBosses: {},         // { bossId: true }
    unlockedBlueprints: {}, // { towerId: { '2': true, '3A': true, ... } }
    equippedRelics: [],     // ['wayfarer_seal', ...] (máx. 2)
    activeOaths: [],        // ['eclipse_hp', 'one_ember', 'no_abilities']
    oathClears: {},         // { stageId: { count: 1..3, ids: [...] } }
    achievements: {},       // { achId: timestamp }
    equippedTitle: '',      // título cosmético exibido na tela inicial
    reactionsTriggered: {}, // { shatter, thermal_shock, corrupt_blood, conductivity }
    dailyClears: {},        // { 'YYYY-MM-DD': { won, stars, wave, lives, maxLives, kills, totalDamage } }
    bossRushWins: 0,
    bossRushBestWave: 0,
    tutorialSeen: false,
    totalKills: 0,
    muted: false,
    musicEnabled: true,
    sfxVolume: 0.35,
    musicVolume: 0.28,
    showFloatingText: true,
    screenShake: true,
    autoWave: false
  });

  function sanitizeSave(parsed) {
    const base = defaultSave();
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = Object.assign(base, parsed);
    merged.unlockedStage = Math.max(1, Math.min(11, parseInt(merged.unlockedStage, 10) || 1));
    merged.stars = Object.assign({}, parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {});
    merged.bestEndless = Object.assign({}, parsed.bestEndless && typeof parsed.bestEndless === 'object' ? parsed.bestEndless : {});
    merged.seenEnemies = Object.assign({}, parsed.seenEnemies && typeof parsed.seenEnemies === 'object' ? parsed.seenEnemies : {});
    merged.seenBosses = Object.assign({}, parsed.seenBosses && typeof parsed.seenBosses === 'object' ? parsed.seenBosses : {});
    merged.unlockedBlueprints = Object.assign({}, parsed.unlockedBlueprints && typeof parsed.unlockedBlueprints === 'object' ? parsed.unlockedBlueprints : {});
    merged.oathClears = Object.assign({}, parsed.oathClears && typeof parsed.oathClears === 'object' ? parsed.oathClears : {});
    merged.achievements = Object.assign({}, parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {});
    merged.reactionsTriggered = Object.assign({}, parsed.reactionsTriggered && typeof parsed.reactionsTriggered === 'object' ? parsed.reactionsTriggered : {});
    merged.dailyClears = Object.assign({}, parsed.dailyClears && typeof parsed.dailyClears === 'object' ? parsed.dailyClears : {});
    merged.equippedTitle = typeof parsed.equippedTitle === 'string' ? parsed.equippedTitle.slice(0, 48) : '';
    merged.bossRushWins = Math.max(0, parseInt(parsed.bossRushWins, 10) || 0);
    merged.bossRushBestWave = Math.max(0, parseInt(parsed.bossRushBestWave, 10) || 0);
    merged.tutorialSeen = !!parsed.tutorialSeen;
    merged.equippedRelics = Array.isArray(parsed.equippedRelics)
      ? parsed.equippedRelics.filter((x) => typeof x === 'string').slice(0, TD.MAX_EQUIPPED_RELICS || 2)
      : [];
    merged.activeOaths = Array.isArray(parsed.activeOaths)
      ? parsed.activeOaths.filter((x) => typeof x === 'string')
      : [];
    merged.totalKills = Math.max(0, parseInt(merged.totalKills, 10) || 0);
    merged.muted = !!merged.muted;
    merged.musicEnabled = merged.musicEnabled !== false;
    merged.sfxVolume = Number.isFinite(Number(merged.sfxVolume)) ? Math.max(0, Math.min(1, Number(merged.sfxVolume))) : 0.35;
    merged.musicVolume = Number.isFinite(Number(merged.musicVolume)) ? Math.max(0, Math.min(1, Number(merged.musicVolume))) : 0.28;
    merged.showFloatingText = merged.showFloatingText !== false;
    merged.screenShake = merged.screenShake !== false;
    merged.autoWave = !!merged.autoWave;

    // Se já concluiu a Fase 10 em um save anterior, libera automaticamente a Fase 11 Extra!
    if ((merged.stars[10] || 0) > 0 && merged.unlockedStage < 11) {
      merged.unlockedStage = 11;
    }
    return merged;
  }

  TD.storage = {
    data: defaultSave(),

    applyAudioSettings() {
      if (TD.audio) {
        TD.audio.setMuted(!!this.data.muted);
        TD.audio.setVolume(this.data.sfxVolume);
      }
      if (TD.music) {
        TD.music.enabled = this.data.musicEnabled !== false;
        TD.music.setMuted(!!this.data.muted);
        TD.music.setVolume(this.data.musicVolume);
      }
    },

    load() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          this.data = defaultSave();
        } else {
          const parsed = JSON.parse(raw);
          this.data = sanitizeSave(parsed);
        }
      } catch (e) {
        this.data = defaultSave();
      }
      this.applyAudioSettings();
      return this.data;
    },

    save() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        // Ignora caso localStorage esteja indisponível
      }
    },

    reset() {
      this.data = defaultSave();
      this.save();
      this.clearCheckpoint();
      this.applyAudioSettings();
    },

    exportSaveCode() {
      try {
        const json = JSON.stringify(this.data);
        const bytes = new TextEncoder().encode(json);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return 'VELKAR1:' + btoa(bin);
      } catch (e) {
        return '';
      }
    },

    importSaveCode(rawCode) {
      if (!rawCode || typeof rawCode !== 'string') {
        return { ok: false, error: 'Código vazio.' };
      }
      const trimmed = rawCode.trim();
      let jsonStr = trimmed;
      try {
        if (trimmed.startsWith('VELKAR1:')) {
          const b64 = trimmed.slice('VELKAR1:'.length).replace(/\s+/g, '');
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          jsonStr = new TextDecoder().decode(bytes);
        }
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || (parsed.unlockedStage === undefined && parsed.stars === undefined)) {
          return { ok: false, error: 'Formato de save inválido.' };
        }
        this.data = sanitizeSave(parsed);
        this.save();
        this.applyAudioSettings();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: 'Código corrompido ou inválido.' };
      }
    },

    recordStageWin(stageId, starsEarned, activeOathIds = []) {
      const prev = this.data.stars[stageId] || 0;
      if (starsEarned > prev) {
        this.data.stars[stageId] = starsEarned;
      }
      if (Array.isArray(activeOathIds) && activeOathIds.length > 0) {
        if (!this.data.oathClears) this.data.oathClears = {};
        const prevRec = this.data.oathClears[stageId] || { count: 0, ids: [] };
        const union = Array.from(new Set([...(prevRec.ids || []), ...activeOathIds]));
        this.data.oathClears[stageId] = {
          count: Math.max(prevRec.count || 0, activeOathIds.length),
          ids: union
        };
      }
      const maxStage = (TD.STAGES && TD.STAGES.length) || 11;
      if (stageId >= this.data.unlockedStage && stageId < maxStage) {
        this.data.unlockedStage = stageId + 1;
      }
      this.save();
    },

    getStageOathClear(stageId) {
      if (!this.data.oathClears || !this.data.oathClears[stageId]) return null;
      return this.data.oathClears[stageId];
    },

    getEquippedRelics() {
      const stars = this.getTotalStars();
      const list = Array.isArray(this.data.equippedRelics) ? this.data.equippedRelics : [];
      return list.filter((id) => {
        const r = TD.getRelicById ? TD.getRelicById(id) : null;
        return r && stars >= r.starsRequired;
      });
    },

    toggleRelic(relicId) {
      const r = TD.getRelicById ? TD.getRelicById(relicId) : null;
      if (!r) return { ok: false, reason: 'invalid' };
      if (this.getTotalStars() < r.starsRequired) return { ok: false, reason: 'locked' };
      const max = TD.MAX_EQUIPPED_RELICS || 2;
      const cur = Array.isArray(this.data.equippedRelics) ? [...this.data.equippedRelics] : [];
      const idx = cur.indexOf(relicId);
      if (idx >= 0) {
        cur.splice(idx, 1);
      } else {
        if (cur.length >= max) cur.shift();
        cur.push(relicId);
      }
      this.data.equippedRelics = cur;
      this.save();
      return { ok: true, equipped: cur.includes(relicId) };
    },

    getActiveOaths() {
      return Array.isArray(this.data.activeOaths) ? [...this.data.activeOaths] : [];
    },

    toggleOath(oathId) {
      const o = TD.getOathById ? TD.getOathById(oathId) : null;
      if (!o) return false;
      const cur = Array.isArray(this.data.activeOaths) ? [...this.data.activeOaths] : [];
      const idx = cur.indexOf(oathId);
      if (idx >= 0) cur.splice(idx, 1);
      else cur.push(oathId);
      this.data.activeOaths = cur;
      this.save();
      return cur.includes(oathId);
    },

    setSfxVolume(vol) {
      this.data.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      if (TD.audio) TD.audio.setVolume(this.data.sfxVolume);
      this.save();
    },

    setMusicVolume(vol) {
      this.data.musicVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      if (TD.music) TD.music.setVolume(this.data.musicVolume);
      this.save();
    },

    setPreference(key, val) {
      if (key === 'showFloatingText' || key === 'screenShake' || key === 'autoWave') {
        this.data[key] = !!val;
        this.save();
      }
    },

    recordEndlessWave(stageId, waveNum) {
      const prev = this.data.bestEndless[stageId] || 0;
      if (waveNum > prev) {
        this.data.bestEndless[stageId] = waveNum;
        this.save();
      }
    },

    markSeenEnemy(id, isBoss) {
      const bucket = isBoss ? this.data.seenBosses : this.data.seenEnemies;
      if (!bucket[id]) {
        bucket[id] = true;
        this.save();
      }
    },

    addKills(count) {
      if (count > 0) {
        this.data.totalKills = (this.data.totalKills || 0) + count;
        this.save();
      }
    },

    setMuted(muted) {
      this.data.muted = !!muted;
      if (TD.music) TD.music.setMuted(this.data.muted);
      this.save();
    },

    setMusicEnabled(enabled) {
      this.data.musicEnabled = !!enabled;
      this.save();
    },

    getTotalStars() {
      return Object.values(this.data.stars).reduce((acc, s) => acc + (s || 0), 0);
    },

    getCompletedStagesCount() {
      return Object.keys(this.data.stars).filter((k) => this.data.stars[k] > 0).length;
    },

    getBlueprintKey(level, branch) {
      if (level <= 1) return '1';
      if (level === 2) return '2';
      return `${level}${branch || 'A'}`;
    },

    unlockTowerBlueprint(towerId, level, branch) {
      if (!towerId || level <= 1) return false;
      const key = this.getBlueprintKey(level, branch);
      if (!this.data.unlockedBlueprints) this.data.unlockedBlueprints = {};
      if (!this.data.unlockedBlueprints[towerId]) this.data.unlockedBlueprints[towerId] = {};
      let isNew = false;
      // Garante que níveis pré-requisito também constem como desbloqueados
      if (level >= 2 && !this.data.unlockedBlueprints[towerId]['2']) {
        this.data.unlockedBlueprints[towerId]['2'] = true;
        if (key === '2') isNew = true;
      }
      if (level >= 3 && branch && !this.data.unlockedBlueprints[towerId][`3${branch}`]) {
        this.data.unlockedBlueprints[towerId][`3${branch}`] = true;
        if (key === `3${branch}`) isNew = true;
      }
      if (!this.data.unlockedBlueprints[towerId][key]) {
        this.data.unlockedBlueprints[towerId][key] = true;
        isNew = true;
      }
      if (isNew) this.save();
      return isNew;
    },

    hasBlueprint(towerId, level, branch) {
      if (level <= 1) return true;
      const key = this.getBlueprintKey(level, branch);
      return !!(this.data.unlockedBlueprints && this.data.unlockedBlueprints[towerId] && this.data.unlockedBlueprints[towerId][key]);
    },

    getUnlockedBlueprintsForTower(towerId) {
      const map = (this.data.unlockedBlueprints && this.data.unlockedBlueprints[towerId]) || {};
      const list = [{ key: '1', level: 1, branch: null }];
      for (const k of BLUEPRINT_ORDER) {
        if (map[k]) {
          const level = parseInt(k[0], 10);
          const branch = k.length > 1 ? k[1] : null;
          list.push({ key: k, level, branch });
        }
      }
      return list;
    },

    getTowerBlueprintCount(towerId) {
      const map = (this.data.unlockedBlueprints && this.data.unlockedBlueprints[towerId]) || {};
      return BLUEPRINT_ORDER.filter((k) => !!map[k]).length;
    },

    getTotalBlueprintsCount() {
      if (!this.data.unlockedBlueprints) return 0;
      let total = 0;
      for (const id of Object.keys(this.data.unlockedBlueprints)) {
        total += this.getTowerBlueprintCount(id);
      }
      return total;
    },

    /* ==================== SALÃO DE FEITOS (CONQUISTAS), REAÇÕES, BOSS RUSH & TUTORIAL ==================== */
    hasAchievement(id) {
      return !!(this.data.achievements && this.data.achievements[id]);
    },

    getUnlockedAchievementsCount() {
      if (!this.data.achievements) return 0;
      return Object.keys(this.data.achievements).filter((k) => !!this.data.achievements[k]).length;
    },

    unlockAchievement(id) {
      if (!id) return false;
      if (!this.data.achievements) this.data.achievements = {};
      if (this.data.achievements[id]) return false;
      const ach = TD.getAchievementById ? TD.getAchievementById(id) : null;
      if (!ach) return false;
      this.data.achievements[id] = Date.now();
      if (!this.data.equippedTitle && ach.titleReward) {
        this.data.equippedTitle = ach.titleReward;
      }
      this.save();
      if (typeof TD.onAchievementUnlocked === 'function') {
        try { TD.onAchievementUnlocked(ach); } catch (_) {}
      }
      return true;
    },

    getUnlockedTitles() {
      if (!TD.ACHIEVEMENTS) return [];
      return TD.ACHIEVEMENTS
        .filter((a) => a.titleReward && this.hasAchievement(a.id))
        .map((a) => ({ id: a.id, title: a.titleReward, name: a.name }));
    },

    setEquippedTitle(titleStr) {
      this.data.equippedTitle = typeof titleStr === 'string' ? titleStr.slice(0, 48) : '';
      this.save();
    },

    recordReaction(kind) {
      if (!kind) return;
      if (!this.data.reactionsTriggered) this.data.reactionsTriggered = {};
      if (!this.data.reactionsTriggered[kind]) {
        this.data.reactionsTriggered[kind] = true;
        this.save();
      }
      const all4 = ['shatter', 'thermal_shock', 'corrupt_blood', 'conductivity'].every(
        (k) => !!this.data.reactionsTriggered[k]
      );
      if (all4) {
        this.unlockAchievement('elemental_alchemist');
      }
    },

    recordBossRushProgress(waveNum, won = false) {
      let changed = false;
      if (waveNum > (this.data.bossRushBestWave || 0)) {
        this.data.bossRushBestWave = waveNum;
        changed = true;
      }
      if (won) {
        this.data.bossRushWins = (this.data.bossRushWins || 0) + 1;
        changed = true;
      }
      if (changed) this.save();
      if (won) this.unlockAchievement('boss_rush_clear');
    },

    setTutorialSeen(val = true) {
      this.data.tutorialSeen = !!val;
      this.save();
    },

    /* ==================== PROVAÇÃO DIÁRIA ==================== */
    recordDailyResult(dateKey, info) {
      if (!dateKey || !info) return;
      if (!this.data.dailyClears) this.data.dailyClears = {};
      const prev = this.data.dailyClears[dateKey];
      // Preserva vitória se já venceu hoje, ou atualiza se obteve mais estrelas/dano
      if (prev && prev.won && !info.won) return;
      if (prev && prev.won && info.won && (prev.stars || 0) > (info.stars || 0)) return;
      this.data.dailyClears[dateKey] = Object.assign({}, info, { savedAt: Date.now() });
      this.save();
    },

    getDailyResult(dateKey) {
      if (!this.data.dailyClears || !dateKey) return null;
      return this.data.dailyClears[dateKey] || null;
    },

    getDailyWinsCount() {
      if (!this.data.dailyClears) return 0;
      return Object.values(this.data.dailyClears).filter((r) => r && r.won).length;
    },

    /* ==================== AUTO-CHECKPOINT DE BATALHA ==================== */
    saveCheckpoint(snapshot) {
      if (!snapshot || typeof snapshot !== 'object') return false;
      try {
        global.localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(snapshot));
        return true;
      } catch (e) {
        return false;
      }
    },

    loadCheckpoint() {
      try {
        const raw = global.localStorage.getItem(CHECKPOINT_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !parsed.stageId) return null;
        return parsed;
      } catch (e) {
        return null;
      }
    },

    hasCheckpoint() {
      return !!this.loadCheckpoint();
    },

    clearCheckpoint() {
      try {
        global.localStorage.removeItem(CHECKPOINT_KEY);
      } catch (e) {
        // Ignora
      }
    },

    evaluateAchievements(ctx = {}) {
      const d = this.data;
      const stars = this.getTotalStars();
      const bps = this.getTotalBlueprintsCount();
      if ((d.stars[1] || 0) > 0) this.unlockAchievement('first_vigil');
      if ((d.stars[5] || 0) > 0) this.unlockAchievement('mid_campaign');
      if ((d.stars[10] || 0) > 0) this.unlockAchievement('throne_restored');
      if ((d.stars[11] || 0) > 0) this.unlockAchievement('eclipse_slayer');
      if ((d.bossRushWins || 0) > 0) this.unlockAchievement('boss_rush_clear');
      if (stars >= 20) this.unlockAchievement('star_collector');
      if (stars >= 30) this.unlockAchievement('star_sovereign');
      if (bps >= 10) this.unlockAchievement('forge_apprentice');
      if (bps >= 30) this.unlockAchievement('forge_master');
      if ((d.totalKills || 0) >= 1000) this.unlockAchievement('soul_reaper');

      const maxEndless = Object.values(d.bestEndless || {}).reduce((m, w) => Math.max(m, w || 0), 0);
      if (maxEndless >= 15) this.unlockAchievement('endless_survivor');
      if (maxEndless >= 20) this.unlockAchievement('endless_legend');

      if (ctx.victory && ctx.stage) {
        const flawless = ctx.lives >= ctx.maxLives && ctx.maxLives > 0;
        if (flawless && !ctx.stage.isBossRush) {
          this.unlockAchievement('flawless_realm');
          if (ctx.stage.id === 10) this.unlockAchievement('flawless_throne');
        }
        const oathCount = Array.isArray(ctx.activeOathIds) ? ctx.activeOathIds.length : 0;
        if (oathCount >= 1) this.unlockAchievement('oath_initiate');
        if (oathCount >= 3) this.unlockAchievement('oath_master');
      }

      if (d.oathClears) {
        for (const rec of Object.values(d.oathClears)) {
          if (rec && rec.count >= 1) this.unlockAchievement('oath_initiate');
          if (rec && rec.count >= 3) this.unlockAchievement('oath_master');
        }
      }
    }
  };
})(window);
