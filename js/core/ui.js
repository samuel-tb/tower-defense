/* ==========================================================================
   ui.js — Controlador de Interface, Mapa dos Reinos, Inspetor e Grimório
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  document.addEventListener('DOMContentLoaded', () => {
    TD.storage.load();

    const $ = (id) => document.getElementById(id);
    const ico = (name, cls) => (TD.icons ? TD.icons.svg(name, cls) : '');
    const starsHtml = (n, total) => (TD.icons ? TD.icons.stars(n, total) : '');

    const screens = {
      title: $('screen-title'),
      stages: $('screen-stages'),
      game: $('screen-game')
    };

    const canvas = $('game-canvas');
    let bannerTimeout = null;
    let hudInterval = null;
    let activeCodexTab = 'towers';
    let activeLoreTab = 'chronicles';
    const MOBILE_TABS = ['arsenal', 'abilities', 'inspector'];
    let activeMobileTab = 'arsenal';
    let mobileDockCollapsed = false;
    let lastSelectedTowerId = null;
    let lastPlacingTowerId = null;
    let lastInspectedEnemyId = null;
    let lastInspectorUpgradeKey = null;
    let lastDailyResultForShare = null;
    let pendingConfirmCallback = null;
    let confirmWasPaused = false;
    let wavePopoverOpen = false;
    let touchDraggingPreview = false;
    let lastTouchPointerTime = 0;
    const achievementToastQueue = [];
    let achievementToastActive = false;

    const fmtNum = (n) => Math.round(n || 0).toLocaleString('pt-BR');
    const fmtDmg = (n) => {
      const v = Math.round(n || 0);
      if (v >= 1000000) return `${(v / 1000000).toFixed(2).replace('.', ',')}M`;
      if (v >= 10000) return `${(v / 1000).toFixed(1).replace('.', ',')}k`;
      return v.toLocaleString('pt-BR');
    };

    const isAnyModalOpen = () => {
      const ids = ['modal-codex', 'modal-help', 'modal-lore', 'modal-reset-save', 'modal-altar', 'modal-settings', 'modal-confirm-action', 'modal-achievements', 'modal-daily'];
      return ids.some((id) => $(id) && !$(id).classList.contains('hidden'));
    };

    // Avalia conquistas retroativas silenciosamente no load antes de registrar o toast
    if (TD.storage && TD.storage.evaluateAchievements) {
      TD.storage.evaluateAchievements();
    }

    function showNextAchievementToast() {
      if (achievementToastActive || achievementToastQueue.length === 0) return;
      const ach = achievementToastQueue.shift();
      const toast = $('achievement-toast');
      if (!toast || !ach) return;
      achievementToastActive = true;
      $('achievement-toast-icon').innerHTML = ico(ach.icon || 'medal', 'ico-lg');
      $('achievement-toast-name').textContent = ach.name;
      $('achievement-toast-sub').textContent = ach.titleReward
        ? `Título desbloqueado: "${ach.titleReward}"`
        : ach.desc;
      toast.classList.remove('hidden');
      requestAnimationFrame(() => toast.classList.add('show'));
      if (TD.audio) TD.audio.play('upgrade');
      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
          toast.classList.add('hidden');
          achievementToastActive = false;
          showNextAchievementToast();
        }, 320);
      }, 3600);
    }

    TD.onAchievementUnlocked = function (ach) {
      achievementToastQueue.push(ach);
      showNextAchievementToast();
      renderTitleSummary();
      const badge = $('stages-ach-badge');
      if (badge && TD.ACHIEVEMENTS) {
        badge.textContent = `${TD.storage.getUnlockedAchievementsCount()}/${TD.ACHIEVEMENTS.length}`;
      }
    };

    function isMobileBattleMode() {
      return window.innerWidth <= 960 || window.innerHeight <= 540;
    }

    function isMobileLandscapeMode() {
      return window.innerHeight <= 540;
    }

    function syncCameraButtonUI() {
      const btn = $('btn-camera-mode');
      if (!btn || !engine || !engine.renderer) return;
      const mode = engine.renderer.getCameraMode();
      const isZoomed = mode === 'zoom' || mode === 'custom';
      btn.innerHTML = isZoomed ? ico('compress') : ico('expand');
      btn.classList.toggle('active-toggle', isZoomed);
      btn.title = isZoomed
        ? 'Voltar ao Mapa Completo (1× preenchendo a tela)'
        : 'Aproximar Zoom (1.6× para precisão)';
    }

    function syncCameraHudInsets() {
      if (!engine || !engine.renderer) return;
      if (!isMobileBattleMode()) {
        engine.renderer.setCameraHudInsets(0, 0, 0, 0);
        syncCameraButtonUI();
        return;
      }
      const landscape = isMobileLandscapeMode();
      const vh = window.innerHeight || document.documentElement.clientHeight || 844;
      const hudEl = document.querySelector('#screen-game .battle-hud');
      const stripEl = $('mobile-status-strip');
      const hudRect = hudEl ? hudEl.getBoundingClientRect() : null;
      const hudH = hudRect && hudRect.height > 8 ? hudRect.height : (landscape ? 34 : 40);
      const stripH = stripEl ? stripEl.getBoundingClientRect().height : (landscape ? 18 : 20);
      const hudBarTop = Math.round(hudRect && hudRect.bottom > 8 ? hudRect.bottom : hudH);
      const topInset = Math.round(hudBarTop + stripH + 2);

      let bottomInset = 18;
      let dockBarBottom = 0;
      if (!mobileDockCollapsed) {
        const dockEl = $('mobile-dock-bar');
        const abEl = !landscape ? document.querySelector('#screen-game .abilities-bar') : null;
        let topEdge = vh - (landscape ? 66 : 126);
        dockBarBottom = landscape ? 64 : 72;
        if (dockEl) {
          const r = dockEl.getBoundingClientRect();
          if (r.height > 8) {
            topEdge = Math.min(topEdge, r.top);
            dockBarBottom = Math.max(0, Math.round(vh - r.top));
          }
        }
        if (abEl) {
          const r = abEl.getBoundingClientRect();
          if (r.height > 8 && r.top > vh * 0.4) topEdge = Math.min(topEdge, r.top);
        }
        bottomInset = Math.max(24, Math.min(Math.round(vh * 0.42), Math.round(vh - topEdge + 4)));
      }
      engine.renderer.setCameraHudInsets(topInset, bottomInset, hudBarTop, dockBarBottom);
      syncCameraButtonUI();
    }

    function setMobileTab(tab, expand = true) {
      if (!MOBILE_TABS.includes(tab)) return;
      activeMobileTab = tab;
      screens.game.dataset.mobileTab = tab;
      if (expand) {
        mobileDockCollapsed = false;
        screens.game.classList.remove('mobile-dock-collapsed');
        const toggleBtn = $('btn-mobile-dock-toggle');
        if (toggleBtn) toggleBtn.innerHTML = ico('chevDown');
      }
      document.querySelectorAll('.mobile-tab-btn').forEach((b) => {
        const isAct = b.dataset.mobileTabBtn === tab;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      syncCameraHudInsets();
    }

    function toggleMobileDockCollapse() {
      mobileDockCollapsed = !mobileDockCollapsed;
      screens.game.classList.toggle('mobile-dock-collapsed', mobileDockCollapsed);
      const toggleBtn = $('btn-mobile-dock-toggle');
      if (toggleBtn) toggleBtn.innerHTML = mobileDockCollapsed ? ico('chevUp') : ico('chevDown');
      syncCameraHudInsets();
      TD.audio.play('click');
    }

    const engine = new TD.GameEngine(canvas, {
      onStateChange: () => renderBattleUI(),
      onBanner: (title, sub, tone, dur) => showSoulsBanner(title, sub, tone, dur),
      onResult: (res) => showResultModal(res)
    });

    /* ==================== ATMOSFERA DE BRASAS NA TELA INICIAL ==================== */
    const titleCanvas = $('title-atmosphere');
    let titleRaf = null;
    let titleParticles = [];

    function initTitleParticles(w, h) {
      titleParticles = [];
      for (let i = 0; i < 42; i++) {
        const isEmber = i < 24;
        titleParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: isEmber ? 0.9 + Math.random() * 1.9 : 0.8 + Math.random() * 1.4,
          vy: -(isEmber ? 14 + Math.random() * 24 : 6 + Math.random() * 11),
          vx: (Math.random() - 0.5) * 10,
          phase: Math.random() * Math.PI * 2,
          alpha: isEmber ? 0.35 + Math.random() * 0.55 : 0.14 + Math.random() * 0.22,
          isEmber
        });
      }
    }

    function startTitleAtmosphere() {
      if (!titleCanvas) return;
      stopTitleAtmosphere();
      const tctx = titleCanvas.getContext('2d');
      const resize = () => {
        const prevW = titleCanvas.width || window.innerWidth;
        const prevH = titleCanvas.height || window.innerHeight;
        const nextW = Math.max(1, screens.title.clientWidth || window.innerWidth);
        const nextH = Math.max(1, screens.title.clientHeight || window.innerHeight);
        titleCanvas.width = nextW;
        titleCanvas.height = nextH;
        if (titleParticles.length === 0) {
          initTitleParticles(nextW, nextH);
        } else if (prevW !== nextW || prevH !== nextH) {
          const sx = nextW / prevW;
          const sy = nextH / prevH;
          for (const p of titleParticles) {
            p.x *= sx;
            p.y *= sy;
          }
        }
      };
      resize();
      let last = performance.now();

      const tick = (now) => {
        if (!screens.title.classList.contains('active')) {
          titleRaf = null;
          return;
        }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const curW = Math.max(1, screens.title.clientWidth || window.innerWidth);
        const curH = Math.max(1, screens.title.clientHeight || window.innerHeight);
        if (titleCanvas.width !== curW || titleCanvas.height !== curH) resize();
        const w = titleCanvas.width;
        const h = titleCanvas.height;

        tctx.clearRect(0, 0, w, h);
        const sec = now * 0.001;
        for (const p of titleParticles) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(sec * 1.1 + p.phase) * 12) * dt;
          if (p.y < -12) {
            p.y = h + 10;
            p.x = Math.random() * w;
          }
          if (p.x < -12) p.x = w + 10;
          if (p.x > w + 12) p.x = -10;

          const flicker = p.isEmber ? 0.65 + 0.35 * Math.sin(sec * 5 + p.phase) : 1;
          const fadeTop = Math.min(1, p.y / (h * 0.28));
          const a = p.alpha * flicker * fadeTop;
          tctx.fillStyle = p.isEmber
            ? `rgba(224, 134, 62, ${a.toFixed(3)})`
            : `rgba(186, 178, 165, ${a.toFixed(3)})`;
          tctx.beginPath();
          tctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          tctx.fill();
        }
        titleRaf = requestAnimationFrame(tick);
      };
      titleRaf = requestAnimationFrame(tick);
    }

    function stopTitleAtmosphere() {
      if (titleRaf) {
        cancelAnimationFrame(titleRaf);
        titleRaf = null;
      }
    }

    /* ==================== MÚSICA & ÁUDIO ==================== */
    function syncMusicButtons() {
      const enabled = TD.music ? TD.music.enabled : false;
      const btn = $('btn-music');
      if (btn) {
        btn.classList.toggle('active-toggle', enabled);
        btn.style.opacity = enabled ? '1' : '0.45';
        btn.innerHTML = ico('music');
      }
      const stBtn = $('btn-stages-music');
      if (stBtn) {
        stBtn.innerHTML = `${ico('music')} ${enabled ? 'Música: Ligada' : 'Música: Desligada'}`;
      }
    }

    function syncAudioControls() {
      const muteBtn = $('btn-mute');
      if (muteBtn) {
        muteBtn.innerHTML = TD.audio.muted ? ico('mute') : ico('volume');
      }
      const pauseBtn = $('btn-pause');
      if (pauseBtn) {
        pauseBtn.innerHTML = engine.paused ? ico('play') : ico('pause');
      }
    }

    function toggleMusicPlayback() {
      if (!TD.music) return;
      const enabled = TD.music.toggleMusic();
      TD.storage.setMusicEnabled(enabled);
      syncMusicButtons();
    }

    // Desbloqueia Web Audio na primeira interação do usuário para tocar o tema do menu
    const unlockAudioOnce = () => {
      if (TD.audio) TD.audio.init();
      if (TD.music && !TD.music.isPlaying) {
        if (screens.game.classList.contains('active') && engine.stage) {
          TD.music.playStageTheme(engine.stage.id);
        } else {
          TD.music.playTrack('menu');
        }
      }
      document.removeEventListener('pointerdown', unlockAudioOnce);
      document.removeEventListener('keydown', unlockAudioOnce);
    };
    document.addEventListener('pointerdown', unlockAudioOnce);
    document.addEventListener('keydown', unlockAudioOnce);

    /* ==================== NAVEGAÇÃO ENTRE TELAS ==================== */
    function showScreen(name) {
      Object.keys(screens).forEach((k) => {
        screens[k].classList.toggle('active', k === name);
      });
      if (name === 'title') {
        engine.stop();
        stopHudTimer();
        renderTitleSummary();
        startTitleAtmosphere();
        if (TD.music && TD.audio && TD.audio.ctx) TD.music.playTrack('menu');
      } else if (name === 'stages') {
        engine.stop();
        stopHudTimer();
        stopTitleAtmosphere();
        renderStagesGrid();
        syncMusicButtons();
        if (TD.music) TD.music.playTrack('menu');
      } else if (name === 'game') {
        stopTitleAtmosphere();
        startHudTimer();
      }
    }

    function startHudTimer() {
      stopHudTimer();
      hudInterval = setInterval(() => {
        if (screens.game.classList.contains('active')) {
          updateLiveHudElements();
        }
      }, 120);
    }

    function stopHudTimer() {
      if (hudInterval) {
        clearInterval(hudInterval);
        hudInterval = null;
      }
    }

    /* ==================== TELA INICIAL ==================== */
    function renderTitleSummary() {
      const stars = TD.storage.getTotalStars();
      const cleared = TD.storage.getCompletedStagesCount();
      const kills = TD.storage.data.totalKills || 0;
      const forged = TD.storage.getTotalBlueprintsCount();
      const achCount = TD.storage.getUnlockedAchievementsCount();
      const totalAch = (TD.ACHIEVEMENTS && TD.ACHIEVEMENTS.length) || 18;
      const totalStages = TD.STAGES.length;
      const maxStars = totalStages * 3;

      const crest = $('title-equipped-crest');
      if (crest) {
        const eqTitle = TD.storage.data.equippedTitle || '';
        if (eqTitle) {
          crest.innerHTML = `${ico('medal', 'ico-xs ico-accent')} <span>${eqTitle}</span>`;
          crest.classList.remove('hidden');
        } else {
          crest.classList.add('hidden');
        }
      }

      $('title-progress-summary').innerHTML = `
        <span>Reinos <strong>${cleared} / ${totalStages}</strong></span>
        <span>Vigília <strong>${stars} / ${maxStars}</strong></span>
        <span>Forja <strong>${forged} / 30</strong></span>
        <span>Feitos <strong>${achCount} / ${totalAch}</strong></span>
        <span>Almas <strong>${kills.toLocaleString('pt-BR')}</strong></span>
      `;
      renderResumeControls();
    }

    function renderResumeControls() {
      const snap = TD.storage && TD.storage.loadCheckpoint ? TD.storage.loadCheckpoint() : null;
      const titleBtn = $('btn-title-resume');
      const titleLbl = $('btn-title-resume-label');
      const banner = $('stages-resume-banner');

      if (!snap) {
        if (titleBtn) titleBtn.classList.add('hidden');
        if (banner) {
          banner.classList.add('hidden');
          banner.innerHTML = '';
        }
        return;
      }

      const modeTag = snap.dailyTrial
        ? `Provação Diária (${snap.dailyTrial.dateLabel})`
        : snap.isBossRush
          ? 'Corte dos Senhores'
          : snap.endlessMode
            ? `NG+ Infinito • Reino ${snap.stageRoman || snap.stageId}`
            : `Reino ${snap.stageRoman || snap.stageId}`;
      const waveStr = snap.endlessMode
        ? `Onda ${snap.waveIndex + 1} (NG+)`
        : `Onda ${Math.min(snap.waveIndex + 1, snap.totalWaves || 5)} / ${snap.totalWaves || 5}`;

      if (titleBtn && titleLbl) {
        titleLbl.textContent = `Continuar Partida (${snap.stageName} • ${waveStr})`;
        titleBtn.classList.remove('hidden');
      }

      if (banner) {
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <div class="resume-banner-info">
            <span class="resume-banner-eyebrow">${ico('resume', 'ico-xs ico-accent')} CHECKPOINT AUTOMÁTICO SALVO</span>
            <strong>${snap.stageName}</strong>
            <span class="resume-banner-meta">${modeTag} • ${waveStr} • ${snap.lives}/${snap.maxLives} Brasas • ${snap.runes} ◈</span>
          </div>
          <div class="resume-banner-actions">
            <button id="btn-stages-resume" class="btn btn-gold btn-sm">${ico('play', 'ico-xs')} Continuar Partida</button>
            <button id="btn-stages-discard-cp" class="btn btn-danger-ghost btn-xs" title="Descartar checkpoint salvo">Descartar</button>
          </div>
        `;
        const resBtn = $('btn-stages-resume');
        if (resBtn) {
          resBtn.addEventListener('click', () => {
            TD.audio.play('click');
            resumeSavedBattle();
          });
        }
        const discBtn = $('btn-stages-discard-cp');
        if (discBtn) {
          discBtn.addEventListener('click', () => {
            TD.audio.play('click');
            TD.storage.clearCheckpoint();
            renderResumeControls();
          });
        }
      }
    }

    /* ==================== MAPA DOS REINOS (+ FASE EXTRA XI) ==================== */
    function renderStagesLoadoutStrip() {
      const strip = $('stages-loadout-strip');
      const badge = $('stages-altar-badge');
      const eqIds = TD.storage.getEquippedRelics();
      const oathIds = TD.storage.getActiveOaths();
      const maxR = TD.MAX_EQUIPPED_RELICS || 2;

      if (badge) {
        badge.textContent = oathIds.length > 0 ? `${eqIds.length}/${maxR} • ${oathIds.length}J` : `${eqIds.length}/${maxR}`;
      }
      if (!strip) return;

      const relicChips = eqIds.map((id) => {
        const r = TD.getRelicById(id);
        return r ? `<span class="loadout-chip loadout-chip-relic">${ico(r.icon, 'ico-xs')} ${r.name} <em>(${r.shortEffect})</em></span>` : '';
      }).join('');

      const oathChips = oathIds.map((id) => {
        const o = TD.getOathById(id);
        return o ? `<span class="loadout-chip loadout-chip-oath">${ico(o.icon, 'ico-xs')} ${o.name}</span>` : '';
      }).join('');

      strip.innerHTML = `
        <div class="loadout-strip-items">
          <span class="loadout-strip-label">${ico('altar', 'ico-xs ico-accent')} ALTAR:</span>
          ${relicChips || '<span class="loadout-empty-note">Sem relíquias</span>'}
          ${oathChips}
        </div>
        <button class="btn btn-outline btn-xs" id="btn-strip-altar">Configurar</button>
      `;

      // Atualiza badge da Provação Diária
      const dailyBadge = $('stages-daily-badge');
      if (dailyBadge && TD.getDailyTrial) {
        const today = TD.getDailyTrial();
        const dailyRes = TD.storage.getDailyResult ? TD.storage.getDailyResult(today.dateKey) : null;
        dailyBadge.textContent = dailyRes && dailyRes.won ? '✓ Feita' : 'Hoje';
      }
      const btn = $('btn-strip-altar');
      if (btn) {
        btn.addEventListener('click', () => {
          TD.audio.play('click');
          openAltarModal();
        });
      }
    }

    function renderStagesGrid() {
      const grid = $('stages-grid');
      const save = TD.storage.data;
      const maxStars = TD.STAGES.length * 3;
      $('stages-total-stars').textContent = `${TD.storage.getTotalStars()} / ${maxStars}`;
      const achBadge = $('stages-ach-badge');
      if (achBadge && TD.ACHIEVEMENTS) {
        achBadge.textContent = `${TD.storage.getUnlockedAchievementsCount()}/${TD.ACHIEVEMENTS.length}`;
      }
      renderStagesLoadoutStrip();
      renderResumeControls();

      grid.innerHTML = '';
      for (const stage of TD.STAGES) {
        const unlocked = stage.id <= save.unlockedStage;
        const stars = save.stars[stage.id] || 0;
        const bestEndless = save.bestEndless[stage.id] || 0;
        const oathClear = TD.storage.getStageOathClear(stage.id);
        const boss = TD.BOSSES[stage.bossId];
        const midBoss = stage.midBossId ? TD.BOSSES[stage.midBossId] : null;
        const totalWaves = stage.waves.length;

        const statusMark = unlocked ? starsHtml(stars, 3) : ico('lock');
        const wingMark = ` ${ico('wings', 'ico-xs ico-air')}`;
        const oathSealHtml = oathClear && oathClear.count > 0
          ? `<span class="stage-oath-seal" title="Concluído com ${oathClear.count} Juramento(s) de Desafio">${ico('eclipse', 'ico-xs')} Juram. ×${oathClear.count}</span>`
          : '';

        const trackInfo = TD.music ? TD.music.getTrackInfo(`stage_${stage.id}`) : { name: '' };
        const bossHtml = stage.isExtraChallenge
          ? `<strong>Colosso (Runas ∞):</strong> ${boss ? boss.name : 'Desconhecido'}<br/><span style="color:#dfa3a7;font-size:0.72rem">1.100.000 HP • Destrói Torres • Nv. 4 Liberado</span>`
          : midBoss
            ? `<strong>Onda ${stage.midBossWave}:</strong> ${midBoss.name}<br/><strong>Onda ${totalWaves}:</strong> ${boss ? boss.name : 'Desconhecido'}${boss && boss.flying ? wingMark : ''}`
            : `<strong>Lorde (Onda ${totalWaves}):</strong> ${boss ? boss.name : 'Desconhecido'}${boss && boss.flying ? wingMark : ''}`;

        const bannerLabel = stage.isExtraChallenge
          ? `DESAFIO ${stage.roman} • RUNAS ∞`
          : `REINO ${stage.roman} • ${totalWaves} ONDAS`;

        const actionLabel = unlocked
          ? (stars > 0 ? `${ico('swords', 'ico-sm')} Rejogar` : (stage.isExtraChallenge ? `${ico('skull', 'ico-sm')} Desafiar` : `${ico('swords', 'ico-sm')} Entrar`))
          : (stage.isExtraChallenge ? `${ico('lock', 'ico-sm')} Vença o Reino X` : `${ico('lock', 'ico-sm')} Selado`);

        const card = document.createElement('article');
        card.className = `stage-card${unlocked ? '' : ' locked'}${totalWaves >= 10 ? ' stage-card-epic' : ''}${stage.isExtraChallenge ? ' stage-card-eclipse' : ''}`;
        card.innerHTML = `
          <div class="stage-banner">
            <canvas class="stage-thumb-canvas" width="320" height="118"></canvas>
            <div class="stage-banner-overlay">
              <div class="stage-banner-top">
                <span>${bannerLabel}</span>
                <span class="stage-card-stars">${statusMark}</span>
              </div>
              <h3 class="stage-card-title">${stage.name}</h3>
            </div>
          </div>
          <div class="stage-card-body">
            <div class="stage-meta-row">
              <span class="stage-biome-tag">${stage.biome}${stage.paths.length > 1 ? ' • 2 Rotas' : ''}</span>
              ${oathSealHtml}
              <span class="stage-music-tag" title="Tema musical">${ico('music', 'ico-xs')} ${trackInfo.name}</span>
            </div>
            <p class="stage-card-desc">${stage.desc}</p>
            <div class="stage-boss-line">
              <canvas class="stage-boss-thumb" width="40" height="40"></canvas>
              <div>${bossHtml}</div>
            </div>
            <div class="stage-card-actions">
              <button class="btn ${unlocked ? (stage.isExtraChallenge ? 'btn-ember' : 'btn-gold') : 'btn-ghost'} btn-sm btn-start-stage" ${unlocked ? '' : 'disabled'}>
                ${actionLabel}
              </button>
              ${stars > 0 && !stage.isExtraChallenge ? `<button class="btn btn-ember btn-sm btn-start-endless" title="Iniciar Modo Infinito neste reino">NG+${bestEndless > totalWaves ? ` (${bestEndless})` : ''}</button>` : ''}
            </div>
          </div>
        `;

        if (TD.art) {
          TD.art.renderStageThumbnail(card.querySelector('.stage-thumb-canvas'), stage);
          if (boss) {
            TD.art.renderMonsterPortrait(card.querySelector('.stage-boss-thumb'), stage.bossId, true);
          }
        }

        if (unlocked) {
          card.querySelector('.btn-start-stage').addEventListener('click', () => {
            TD.audio.play('click');
            startStage(stage.id, false);
          });
          const endlessBtn = card.querySelector('.btn-start-endless');
          if (endlessBtn) {
            endlessBtn.addEventListener('click', () => {
              TD.audio.play('click');
              startStage(stage.id, true);
            });
          }
        }

        grid.appendChild(card);
      }

      // Card especial do Modo Arena: Corte dos Senhores (Boss Rush)
      if (TD.BOSS_RUSH_STAGE) {
        const br = TD.BOSS_RUSH_STAGE;
        const brBest = save.bossRushBestWave || 0;
        const brWins = save.bossRushWins || 0;
        const brTrack = TD.music ? TD.music.getTrackInfo('stage_12') : { name: 'Corte dos Senhores' };
        const brCard = document.createElement('article');
        brCard.className = 'stage-card stage-card-bossrush';
        brCard.innerHTML = `
          <div class="stage-banner">
            <canvas class="stage-thumb-canvas" width="320" height="118"></canvas>
            <div class="stage-banner-overlay">
              <div class="stage-banner-top">
                <span>MODO ARENA • BOSS RUSH</span>
                <span class="stage-card-stars">${brWins > 0 ? `${ico('crown', 'ico-sm ico-accent')} ×${brWins}` : `${brBest}/10`}</span>
              </div>
              <h3 class="stage-card-title">${br.name}</h3>
            </div>
          </div>
          <div class="stage-card-body">
            <div class="stage-meta-row">
              <span class="stage-biome-tag">10 Lordes em Sequência • 2 Rotas</span>
              ${brBest > 0 ? `<span class="stage-oath-seal">Recorde: Onda ${brBest}/10</span>` : ''}
              <span class="stage-music-tag" title="Tema musical">${ico('music', 'ico-xs')} ${brTrack.name}</span>
            </div>
            <p class="stage-card-desc">${br.desc}</p>
            <div class="stage-boss-line">
              <canvas class="stage-boss-thumb" width="40" height="40"></canvas>
              <div>
                <strong>Sequência Completa:</strong> Do Carrasco ao Soberano<br/>
                <span style="color:#e6c278;font-size:0.72rem">680 Runas iniciais • Economia acelerada entre Lordes</span>
              </div>
            </div>
            <div class="stage-card-actions">
              <button class="btn btn-ember btn-sm btn-start-stage">${ico('swords', 'ico-sm')} Entrar na Corte</button>
            </div>
          </div>
        `;
        if (TD.art) {
          TD.art.renderStageThumbnail(brCard.querySelector('.stage-thumb-canvas'), br);
          TD.art.renderMonsterPortrait(brCard.querySelector('.stage-boss-thumb'), br.bossId, true);
        }
        brCard.querySelector('.btn-start-stage').addEventListener('click', () => {
          TD.audio.play('click');
          startStage(12, false);
        });
        grid.appendChild(brCard);
      }
    }

    function initBattleScreenCommon() {
      $('modal-result').classList.add('hidden');
      if ($('modal-daily')) $('modal-daily').classList.add('hidden');
      showScreen('game');
      lastSelectedTowerId = null;
      lastPlacingTowerId = null;
      lastInspectedEnemyId = null;
      lastInspectorUpgradeKey = null;
      wavePopoverOpen = false;
      if ($('wave-preview-popover')) $('wave-preview-popover').classList.add('hidden');
      setMobileTab('arsenal', true);
    }

    function finalizeBattleScreenCommon() {
      requestAnimationFrame(() => {
        syncCameraHudInsets();
        engine.renderer.resetCamera();
        syncCameraButtonUI();
      });
      $('hud-stage-num').textContent = engine.dailyTrial
        ? 'PROVAÇÃO'
        : engine.stage.isBossRush
          ? 'BOSS RUSH'
          : `REINO ${engine.stage.roman}`;
      $('hud-stage-name').textContent = engine.stage.name;
      const dailyTag = $('hud-daily-tag');
      if (dailyTag) {
        if (engine.dailyTrial && engine.dailyTrial.modifier) {
          dailyTag.classList.remove('hidden');
          dailyTag.textContent = engine.dailyTrial.modifier.name;
          dailyTag.title = `${engine.dailyTrial.modifier.name}: ${engine.dailyTrial.modifier.desc}`;
        } else {
          dailyTag.classList.add('hidden');
        }
      }
      if (TD.music) {
        const track = TD.music.getTrackInfo(`stage_${engine.stage.id}`);
        $('hud-music-name').textContent = track.name;
      }
      $('inspector-stage-tip').textContent = engine.dailyTrial && engine.dailyTrial.modifier
        ? `${engine.dailyTrial.modifier.name}: ${engine.dailyTrial.modifier.desc}`
        : engine.stage.tip;
      const abSub = $('abilities-label-sub');
      if (abSub) {
        abSub.textContent = engine.oathMods && engine.oathMods.disableAbilities
          ? 'Voto de Silêncio ativo'
          : engine.isInfiniteRunes()
            ? 'Liberados pelo Eclipse'
            : 'Selados até compra';
      }
      syncMusicButtons();
      syncAudioControls();
      renderTowerShop();
      renderBattleUI();
    }

    function startStage(stageId, endlessMode) {
      if (TD.storage && TD.storage.clearCheckpoint) TD.storage.clearCheckpoint();
      initBattleScreenCommon();
      engine.loadStage(stageId, endlessMode);
      finalizeBattleScreenCommon();
    }

    function startDailyTrial(trialObj = null) {
      if (TD.storage && TD.storage.clearCheckpoint) TD.storage.clearCheckpoint();
      initBattleScreenCommon();
      engine.loadDailyTrial(trialObj);
      finalizeBattleScreenCommon();
    }

    function resumeSavedBattle() {
      const snap = TD.storage && TD.storage.loadCheckpoint ? TD.storage.loadCheckpoint() : null;
      if (!snap) return;
      initBattleScreenCommon();
      engine.loadFromCheckpoint(snap);
      finalizeBattleScreenCommon();
    }

    /* ==================== LOJA DE TORRES ==================== */
    function renderTowerShop() {
      const grid = $('tower-shop-grid');
      grid.innerHTML = '';

      for (const id of TD.TOWER_ORDER) {
        const def = TD.TOWERS[id];
        const isInf = engine.isInfiniteRunes();
        const allMax = !!(engine.stage && engine.stage.unlockAllPresets);
        const forgedCount = allMax ? 5 : (TD.storage ? TD.storage.getTowerBlueprintCount(id) : 0);
        const btn = document.createElement('button');
        btn.className = 'tower-card';
        btn.dataset.towerId = id;
        btn.title = `${def.name} (${def.category})\n${def.lore}${allMax ? '\nTodos os níveis Nv. 4 liberados' : forgedCount > 0 ? `\n${forgedCount} projeto(s) na Forja` : ''}`;
        btn.innerHTML = `
          <div class="tower-card-top">
            <canvas class="tower-card-preview" width="44" height="44"></canvas>
            <div class="tower-card-badges">
              ${def.canHitAir ? `<span class="badge-air" title="Atinge inimigos alados">${ico('wings', 'ico-xs')}</span>` : ''}
              <span class="badge-key">${def.hotkey}</span>
            </div>
          </div>
          <div class="tower-card-name">${def.shortName}</div>
          <div class="tower-card-role">${def.category.split(' ')[0]} ${def.category.split(' ')[1] || ''}</div>
          <div class="tower-card-cost-row">
            <span class="tower-card-cost">${ico('rune', 'ico-xs')} ${isInf ? '∞' : def.cost}</span>
            <span class="tower-card-forge${forgedCount > 0 ? ' has-forge' : ''}" title="${allMax ? 'Nv. 4 liberado para compra direta' : 'Projetos forjados para construção direta'}">${allMax ? `${ico('crown', 'ico-xs')} Nv.4` : `${ico('anvil', 'ico-xs')} ${forgedCount}/5`}</span>
          </div>
        `;
        if (TD.art) {
          TD.art.renderTowerPortrait(btn.querySelector('.tower-card-preview'), id, allMax ? 4 : 1, allMax ? 'A' : null);
        }
        btn.addEventListener('click', () => engine.selectTowerToPlace(id));
        grid.appendChild(btn);
      }
    }

    /* ==================== HUD & BATALHA ==================== */
    function renderBattleUI() {
      if (!engine.stage) return;

      const isInf = engine.isInfiniteRunes();
      const allMax = !!(engine.stage && engine.stage.unlockAllPresets);
      $('hud-runes').textContent = isInf ? '∞' : engine.runes;
      $('hud-lives').textContent = `${engine.lives} / ${engine.maxLives}`;
      $('hud-wave').textContent = engine.endlessMode ? `${engine.waveIndex} / ∞` : `${engine.waveIndex} / ${engine.stage.waves.length}`;
      $('hud-kills').textContent = engine.kills;
      $('hud-endless-tag').classList.toggle('hidden', !engine.endlessMode && !isInf && !engine.stage.isBossRush);
      $('hud-endless-tag').textContent = engine.stage.isBossRush ? 'CORTE' : isInf ? 'ECLIPSE' : 'NG+';

      const oathTag = $('hud-oaths-tag');
      if (oathTag) {
        const oc = engine.oathMods ? engine.oathMods.count : 0;
        oathTag.classList.toggle('hidden', oc <= 0);
        if (oc > 0) {
          oathTag.textContent = `JURAM. ×${oc}`;
          oathTag.title = engine.oathMods.list.map((o) => `${o.name}: ${o.tag}`).join('\n');
        }
      }

      const autoBtn = $('btn-auto-wave');
      if (autoBtn) {
        autoBtn.classList.toggle('active-toggle', !!engine.autoWave);
      }

      // Sincroniza aba móvel automaticamente ao selecionar torre ou escolher projeto na Forja
      const curTowerId = engine.selectedTower ? engine.selectedTower.id : null;
      const curPlaceId = engine.placingTowerId || null;
      const inspTabLbl = $('mobile-inspector-tab-label');
      const inspDot = $('mobile-inspector-dot');
      if (inspTabLbl) {
        inspTabLbl.textContent = curTowerId ? 'UPG.' : curPlaceId ? 'FORJA' : 'INSP.';
      }
      if (inspDot) {
        const hasForge = curPlaceId && (allMax || (TD.storage && TD.storage.getTowerBlueprintCount(curPlaceId) > 0));
        inspDot.classList.toggle('hidden', !curTowerId && !hasForge);
      }
      if (isMobileBattleMode()) {
        if (curTowerId && curTowerId !== lastSelectedTowerId) {
          setMobileTab('inspector', true);
        } else if (!curTowerId && !curPlaceId && (lastSelectedTowerId || lastPlacingTowerId) && activeMobileTab === 'inspector') {
          setMobileTab('arsenal', true);
        }
      }
      lastSelectedTowerId = curTowerId;
      lastPlacingTowerId = curPlaceId;

      const speedBtn = $('btn-speed');
      speedBtn.textContent = `${engine.speed}x`;
      speedBtn.classList.toggle('active-toggle', engine.speed > 1);

      const pauseBtn = $('btn-pause');
      pauseBtn.innerHTML = engine.paused ? ico('play') : ico('pause');
      pauseBtn.classList.toggle('active-toggle', engine.paused);
      $('pause-overlay').classList.toggle('hidden', !engine.paused);

      $('btn-mute').innerHTML = TD.audio.muted ? ico('mute') : ico('volume');

      document.querySelectorAll('.tower-card').forEach((card) => {
        const id = card.dataset.towerId;
        const def = TD.TOWERS[id];
        const allowed = engine.isTowerAllowed ? engine.isTowerAllowed(id) : true;
        const forgedCount = allMax ? 5 : (TD.storage ? TD.storage.getTowerBlueprintCount(id) : 0);
        card.classList.toggle('selected', engine.placingTowerId === id);
        card.classList.toggle('daily-locked', !allowed);
        card.classList.toggle('cant-afford', !allowed || (!isInf && !engine.hasEnoughRunes(def.cost)));
        card.disabled = !allowed;
        const forgeBadge = card.querySelector('.tower-card-forge');
        if (forgeBadge) {
          forgeBadge.innerHTML = !allowed
            ? `${ico('lock', 'ico-xs')} Selada`
            : allMax
              ? `${ico('crown', 'ico-xs')} Nv.4`
              : `${ico('anvil', 'ico-xs')} ${forgedCount}/5`;
          forgeBadge.classList.toggle('has-forge', allowed && forgedCount > 0);
        }
      });

      const hintEl = $('targeting-hint');
      if (engine.settingRallyTower) {
        $('targeting-hint-text').textContent = 'Clique ou toque em um ponto da estrada dentro do alcance para mover os Cavaleiros Espectrais';
        hintEl.classList.remove('hidden');
      } else if (engine.targetingAbilityId) {
        const ab = TD.ABILITIES.find((a) => a.id === engine.targetingAbilityId);
        $('targeting-hint-text').textContent = `Selecione o ponto no campo para conjurar ${ab.name}`;
        hintEl.classList.remove('hidden');
      } else {
        hintEl.classList.add('hidden');
      }

      renderTouchConfirmBar();
      renderTutorialTip();
      renderInspector();
      renderWavePreview();
      renderAbilitiesBar();
      updateLiveHudElements();
    }

    function renderTouchConfirmBar() {
      const bar = $('touch-confirm-bar');
      if (!bar) return;
      const tp = engine.touchPreview;
      if (!tp || !engine.isInInteractivePlacementMode()) {
        bar.classList.add('hidden');
        return;
      }

      const titleEl = $('touch-confirm-title');
      const subEl = $('touch-confirm-sub');
      const okBtn = $('btn-touch-confirm');
      let canConfirm = true;

      if (engine.settingRallyTower) {
        const res = engine.resolveRallyPoint(engine.settingRallyTower, tp.x, tp.y);
        canConfirm = res.ok;
        titleEl.textContent = 'Fixar Ponto de Vigília';
        subEl.textContent = res.ok ? 'Posição válida na estrada' : 'Arraste para a estrada dentro do alcance';
        okBtn.textContent = 'Fixar';
      } else if (engine.targetingAbilityId) {
        const ab = TD.ABILITIES.find((a) => a.id === engine.targetingAbilityId);
        titleEl.textContent = ab ? ab.name : 'Conjurar';
        subEl.textContent = 'Arraste para ajustar o alvo';
        okBtn.textContent = 'Conjurar';
      } else if (engine.placingTowerId) {
        const preset = engine.getPlacingPresetInfo() || TD.getTowerPresetInfo(engine.placingTowerId, 1, null);
        const isInf = engine.isInfiniteRunes();
        const resolved = engine.resolvePlacementCoords ? engine.resolvePlacementCoords(tp.x, tp.y) : { x: tp.x, y: tp.y, spot: null };
        const validSpot = engine.canPlaceTower(resolved.x, resolved.y) && engine.isTowerAllowed(engine.placingTowerId);
        const afford = engine.hasEnoughRunes(preset.directCost);
        const spotDef = resolved.spot && TD.getTerrainSpotDef ? TD.getTerrainSpotDef(resolved.spot.type) : null;
        canConfirm = validSpot && afford;
        titleEl.textContent = `${preset.name} (${isInf ? '∞' : `${preset.directCost} ◈`})`;
        subEl.textContent = !validSpot
          ? 'Terreno bloqueado — arraste para espaço livre'
          : !afford
            ? `Runas insuficientes (${preset.directCost} ◈)`
            : spotDef
              ? `${spotDef.name} (${TD.getTerrainSpotBonusLabel ? TD.getTerrainSpotBonusLabel(resolved.spot.type, engine.placingTowerId) : spotDef.shortLabel}) — toque em Erguer`
              : 'Posição livre — toque em Confirmar';
        okBtn.textContent = 'Erguer';
      }

      okBtn.disabled = !canConfirm;
      bar.classList.toggle('invalid', !canConfirm);
      bar.classList.remove('hidden');
    }

    function renderTutorialTip() {
      const box = $('tutorial-tip');
      if (!box || !engine.stage) return;
      if (engine.stage.id !== 1 || engine.endlessMode || (TD.storage && TD.storage.data.tutorialSeen)) {
        box.classList.add('hidden');
        return;
      }
      if (engine.upgradedAnyTower) {
        TD.storage.setTutorialSeen(true);
        box.classList.add('hidden');
        return;
      }

      const badge = $('tutorial-step-badge');
      const text = $('tutorial-tip-text');
      if (engine.towers.length === 0) {
        badge.textContent = 'DICA 1 / 3';
        text.innerHTML = 'Selecione uma bastilha no <strong>Arsenal</strong> (ou tecla <code>1</code>) e posicione fora da estrada para começar a defesa.';
      } else if (engine.waveIndex === 0) {
        badge.textContent = 'DICA 2 / 3';
        text.innerHTML = 'Bastilha erguida! Clique em <strong>Invocar Onda 1</strong> (ou pressione <code>Enter</code>) para iniciar o combate.';
      } else {
        badge.textContent = 'DICA 3 / 3';
        text.innerHTML = 'Clique em uma torre erguida para <strong>aprimorá-la</strong>. Combine Geada, Fogo, Sangue e Raio para ativar <strong>Reações Elementais</strong>!';
      }
      box.classList.remove('hidden');
    }

    function syncAffordabilityUi() {
      if (!engine.stage) return;
      const isInf = engine.isInfiniteRunes();

      // 1. Cards do Arsenal de Torres
      document.querySelectorAll('.tower-card').forEach((card) => {
        const id = card.dataset.towerId;
        const def = TD.TOWERS[id];
        if (!def) return;
        const allowed = engine.isTowerAllowed ? engine.isTowerAllowed(id) : true;
        card.classList.toggle('cant-afford', !allowed || (!isInf && !engine.hasEnoughRunes(def.cost)));
      });

      // 2. Botões de aprimoramento da torre selecionada (evita descompasso entre Runas exibidas e botão habilitado)
      document.querySelectorAll('#insp-upgrades .upgrade-card[data-upgrade-cost]').forEach((btn) => {
        const cost = Number(btn.dataset.upgradeCost || 0);
        btn.disabled = !engine.hasEnoughRunes(cost);
      });

      // 3. Presets da Forja Direta
      document.querySelectorAll('#forge-presets-list .forge-preset-btn[data-direct-cost]').forEach((btn) => {
        if (btn.classList.contains('locked')) return;
        const cost = Number(btn.dataset.directCost || 0);
        btn.classList.toggle('unaffordable', !engine.hasEnoughRunes(cost));
      });

      // 4. Barra de confirmação por toque (Mobile)
      if (engine.touchPreview && engine.placingTowerId) {
        renderTouchConfirmBar();
      }
    }

    function updateLiveHudElements() {
      if (!engine.stage) return;

      $('hud-runes').textContent = engine.isInfiniteRunes() ? '∞' : Math.floor(engine.runes);
      $('hud-lives').textContent = `${engine.lives} / ${engine.maxLives}`;
      $('hud-kills').textContent = engine.kills;
      syncAffordabilityUi();

      // Faixa de progresso compacta Mobile (Brasas + Onda)
      const mobLivesFill = $('mob-lives-fill');
      if (mobLivesFill) {
        const livesPct = Math.max(0, Math.min(100, (engine.lives / Math.max(1, engine.maxLives)) * 100));
        mobLivesFill.style.width = `${livesPct}%`;
      }
      const mobWaveText = $('mob-wave-text');
      if (mobWaveText) {
        const tot = engine.endlessMode ? '∞' : engine.stage.waves.length;
        mobWaveText.textContent = `ONDA ${engine.waveIndex} / ${tot}`;
      }
      const mobWaveFill = $('mob-wave-fill');
      const mobWaveCount = $('mob-wave-count');
      if (mobWaveFill && mobWaveCount) {
        if (engine.waveActive) {
          const rem = engine.enemies.length + (engine.spawnQueue ? engine.spawnQueue.length : 0);
          const totE = Math.max(rem, engine.waveTotalEnemies || 1);
          const cleared = Math.max(0, totE - rem);
          const pct = Math.max(4, Math.min(100, (cleared / totE) * 100));
          mobWaveFill.style.width = `${pct}%`;
          mobWaveCount.textContent = `${cleared}/${totE}`;
        } else if (engine.waveIndex === 0) {
          mobWaveFill.style.width = '0%';
          mobWaveCount.textContent = 'Pronta';
        } else if (!engine.endlessMode && engine.waveIndex >= engine.stage.waves.length) {
          mobWaveFill.style.width = '100%';
          mobWaveCount.textContent = 'Limpa';
        } else {
          const secs = Math.ceil(engine.intermissionTimer || 0);
          mobWaveFill.style.width = '100%';
          mobWaveCount.textContent = secs > 0 ? `${secs}s` : 'Pronta';
        }
      }

      const waveBtn = $('btn-next-wave');
      const waveLabel = $('btn-next-wave-label');
      const waveSub = $('btn-next-wave-sub');
      const canCall = engine.canCallNextWave();
      waveBtn.disabled = !canCall;

      const nextWaveNum = engine.waveIndex + 1;
      if (!engine.endlessMode && engine.waveIndex >= engine.stage.waves.length) {
        waveLabel.textContent = engine.waveActive ? 'Onda Final' : 'Reino Seguro';
        waveSub.textContent = engine.waveActive ? 'Abata o Lorde' : 'Vitória';
      } else if (engine.waveIndex === 0) {
        waveLabel.textContent = engine.stage.isExtraChallenge ? 'Despertar Colosso' : 'Invocar Onda 1';
        waveSub.textContent = engine.stage.isExtraChallenge ? 'Prepare suas torres Nv. 4' : 'Tecla Enter';
      } else if (engine.waveActive) {
        if (canCall) {
          const bonus = 22 + engine.stage.id * 3;
          waveLabel.textContent = `Chamar Onda ${nextWaveNum}`;
          waveSub.textContent = `Bônus +${bonus} Runas`;
        } else {
          waveLabel.textContent = `Onda ${engine.waveIndex} ativa`;
          waveSub.textContent = `${engine.enemies.length} restantes`;
        }
      } else {
        const secs = Math.ceil(engine.intermissionTimer);
        waveLabel.textContent = `Invocar Onda ${nextWaveNum}`;
        waveSub.textContent = secs > 0 ? `Em ${secs}s (bônus antecipado)` : 'Pronto';
      }

      // Barra de Boss
      const boss = engine.getActiveBoss();
      const bossBar = $('boss-bar-container');
      if (boss) {
        bossBar.classList.remove('hidden');
        const fmt = (n) => Math.ceil(n).toLocaleString('pt-BR');
        $('boss-bar-name').innerHTML = boss.name.toUpperCase() + (boss.flying ? ` ${ico('wings', 'ico-sm ico-air')}` : '');
        $('boss-bar-hp-text').textContent = `${fmt(boss.hp)} / ${fmt(boss.maxHp)}${boss.shield > 0 ? ` (+${fmt(boss.shield)} Escudo)` : ''}`;
        $('boss-bar-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
        $('boss-bar-shield').style.width = `${Math.min(100, (boss.shield / boss.maxHp) * 100)}%`;
        const buffNote = boss.selfBuff && boss.selfBuff.timer > 0
          ? `[${boss.selfBuff.label} • ${Math.ceil(boss.selfBuff.timer)}s] — `
          : '';
        $('boss-bar-trait').textContent = buffNote + boss.trait;
      } else {
        bossBar.classList.add('hidden');
      }

      // Alerta de debuff e estatísticas ao vivo na torre inspecionada
      if (engine.selectedTower) {
        const t = engine.selectedTower;
        if ($('insp-kills')) {
          $('insp-kills').textContent = `Abates: ${t.kills} • Dano: ${fmtDmg(t.totalDamage)}`;
        }
        if ($('insp-debuff-alert')) {
          const db = t.debuff;
          const alertEl = $('insp-debuff-alert');
          if (db && db.timer > 0) {
            alertEl.classList.remove('hidden');
            alertEl.style.borderColor = db.color || '#c43b43';
            alertEl.innerHTML = `${ico(db.icon || 'warning', 'ico-sm')} <span>${db.name}: ${db.label} (${Math.ceil(db.timer)}s)</span>`;
          } else {
            alertEl.classList.add('hidden');
          }
        }
      }

      // Mini-Card de Inspeção de Inimigo na Arena
      updateEnemyInspectCard();

      // Cooldowns das habilidades
      const abilitiesSealed = !!(engine.oathMods && engine.oathMods.disableAbilities);
      for (const ab of TD.ABILITIES) {
        const btn = document.querySelector(`.ability-btn[data-ability="${ab.id}"]`);
        if (!btn) continue;
        const st = engine.abilities[ab.id];
        const statusEl = btn.querySelector('.ability-status');
        const barEl = btn.querySelector('.ability-cd-bar');

        if (abilitiesSealed) {
          btn.classList.add('locked-ability');
          btn.classList.remove('can-buy', 'on-cooldown', 'targeting');
          statusEl.className = 'ability-status';
          statusEl.innerHTML = `${ico('lock', 'ico-xs')} Selado`;
          barEl.style.width = '0%';
          continue;
        }

        if (!st.unlocked) {
          btn.classList.add('locked-ability');
          btn.classList.toggle('can-buy', engine.runes >= ab.unlockCost);
          btn.classList.remove('on-cooldown');
          statusEl.className = 'ability-status';
          statusEl.innerHTML = `${ico('rune', 'ico-xs')} ${ab.unlockCost}`;
          barEl.style.width = '0%';
        } else {
          btn.classList.remove('locked-ability', 'can-buy');
          if (st.cooldown > 0) {
            const effMaxCd = Math.max(4, ab.cooldown * (1 - ((engine.relicBonuses && engine.relicBonuses.abilityCooldownReduction) || 0)));
            btn.classList.add('on-cooldown');
            statusEl.className = 'ability-status';
            statusEl.textContent = `Recarga ${Math.ceil(st.cooldown)}s`;
            barEl.style.width = `${Math.min(100, (st.cooldown / effMaxCd) * 100)}%`;
          } else {
            btn.classList.remove('on-cooldown');
            statusEl.className = 'ability-status ready';
            statusEl.textContent = 'Pronto';
            barEl.style.width = '0%';
          }
        }
        btn.classList.toggle('targeting', engine.targetingAbilityId === ab.id);
      }
    }

    function updateEnemyInspectCard() {
      const card = $('enemy-inspect-card');
      if (!card) return;
      const e = engine.selectedEnemy;
      if (!e || e.hp <= 0 || !engine.enemies.includes(e)) {
        engine.selectedEnemy = null;
        lastInspectedEnemyId = null;
        card.classList.add('hidden');
        return;
      }

      card.classList.remove('hidden');
      if (lastInspectedEnemyId !== e.id) {
        lastInspectedEnemyId = e.id;
        $('enemy-inspect-name').textContent = e.name;
        const typeBits = [e.isBoss ? 'Lorde' : 'Inimigo', e.flying ? 'Alado' : 'Terrestre'];
        if (e.stealth) typeBits.push('Furtivo');
        $('enemy-inspect-sub').textContent = typeBits.join(' • ');
        if (TD.art && $('enemy-inspect-portrait')) {
          TD.art.renderMonsterPortrait($('enemy-inspect-portrait'), e.defId, e.isBoss);
        }
      }

      const hpPct = Math.max(0, Math.min(100, (e.hp / Math.max(1, e.maxHp)) * 100));
      const shPct = Math.max(0, Math.min(100, (e.shield / Math.max(1, e.maxHp)) * 100));
      $('enemy-inspect-hpfill').style.width = `${hpPct}%`;
      $('enemy-inspect-shieldfill').style.width = `${shPct}%`;

      const bonusArmor = e.selfBuff && e.selfBuff.armorBonus ? e.selfBuff.armorBonus : 0;
      const rawArmor = Math.min(0.85, (e.armor || 0) + bonusArmor);
      const effArmor = Math.round(rawArmor * (1 - (e.armorBreak || 0)) * 100);
      const effSlow = (e.slowPct || 0) * (1 - (e.slowResist || 0));
      const spdNow = e.freezeTimer > 0 || e.stunTimer > 0 ? 0 : Math.round(e.speed * (1 - Math.min(0.78, effSlow)));

      $('enemy-inspect-stats').innerHTML = `
        <span>HP <strong>${fmtNum(Math.ceil(e.hp))} / ${fmtNum(e.maxHp)}</strong>${e.shield > 0 ? ` <em>+${fmtNum(Math.ceil(e.shield))}</em>` : ''}</span>
        <span>Arm. <strong>${effArmor}%</strong></span>
        <span>Vel. <strong>${spdNow}</strong></span>
      `;

      const tags = [];
      if (e.bleedImmune) tags.push('<span class="ei-tag ei-immune">Imune Sangue</span>');
      if (e.regenPerSec > 0) tags.push(`<span class="ei-tag ei-buff">Regen ${Math.round(e.regenPerSec)}/s</span>`);
      if (e.canRevive && !e.revivedOnce) tags.push('<span class="ei-tag ei-buff">Reanima 1×</span>');
      if (e.selfBuff && e.selfBuff.timer > 0) tags.push(`<span class="ei-tag ei-buff">${e.selfBuff.label} (${Math.ceil(e.selfBuff.timer)}s)</span>`);
      if (e.bleedMeter > 0 && !e.bleedImmune) tags.push(`<span class="ei-tag ei-bleed">Sangue ${Math.round(e.bleedMeter)}%</span>`);
      if (e.frostTimer > 0) tags.push(`<span class="ei-tag ei-frost">Geada +25% (${Math.ceil(e.frostTimer)}s)</span>`);
      else if (e.frostMeter > 0) tags.push(`<span class="ei-tag ei-frost">Geada ${Math.round(e.frostMeter)}%</span>`);
      if (e.rotTimer > 0) tags.push(`<span class="ei-tag ei-rot">Podridão (${Math.ceil(e.rotTimer)}s)</span>`);
      if (e.burnTimer > 0) tags.push(`<span class="ei-tag ei-burn">Queimando (${Math.ceil(e.burnTimer)}s)</span>`);
      if (e.armorBreakTimer > 0) tags.push(`<span class="ei-tag ei-debuff">Arm. -${Math.round(e.armorBreak * 100)}%</span>`);
      if (e.freezeTimer > 0) tags.push('<span class="ei-tag ei-frost">Congelado</span>');
      else if (e.stunTimer > 0) tags.push('<span class="ei-tag ei-debuff">Atordoado</span>');
      else if (e.slowTimer > 0) tags.push(`<span class="ei-tag ei-frost">Lento -${Math.round(effSlow * 100)}%</span>`);

      $('enemy-inspect-tags').innerHTML = tags.join('');
    }

    function renderWavePreview() {
      const list = $('wave-preview-list');
      if (!engine.endlessMode && engine.waveIndex >= engine.stage.waves.length) {
        list.innerHTML = `<span class="wave-chip chip-boss">${ico('crown', 'ico-xs')} Onda Final</span>`;
        renderWavePreviewPopover(null);
        return;
      }

      const groups = engine.getNextWaveDefinition();
      const summary = new Map();
      for (const g of groups) {
        const key = `${g.isBoss ? 'B:' : 'E:'}${g.id}`;
        const prev = summary.get(key) || { id: g.id, isBoss: !!g.isBoss, count: 0, paths: new Set() };
        prev.count += g.count;
        if (g.pathIndex !== undefined) prev.paths.add(g.pathIndex);
        summary.set(key, prev);
      }

      const ordered = Array.from(summary.values()).sort((a, b) => Number(b.isBoss) - Number(a.isBoss));

      list.innerHTML = '';
      for (const item of ordered) {
        const def = item.isBoss ? TD.BOSSES[item.id] : TD.ENEMIES[item.id];
        if (!def) continue;
        const chip = document.createElement('span');
        chip.className = `wave-chip${item.isBoss ? ' chip-boss' : def.flying ? ' chip-air' : ''}`;
        chip.innerHTML = item.isBoss
          ? `${ico('crown', 'ico-xs')} ${def.name}${def.flying ? ` ${ico('wings', 'ico-xs')}` : ''}`
          : `${item.count}× ${def.name.split(' ')[0]}${def.flying ? ` ${ico('wings', 'ico-xs')}` : ''}`;
        chip.title = `${def.name}: ${def.desc || def.trait || ''}`;
        list.appendChild(chip);
      }

      renderWavePreviewPopover(ordered);
    }

    function renderWavePreviewPopover(ordered) {
      const pop = $('wave-preview-popover');
      if (!pop) return;
      if (!ordered || ordered.length === 0) {
        pop.classList.add('hidden');
        wavePopoverOpen = false;
        return;
      }

      const nextNum = engine.waveIndex + 1;
      const multiPath = engine.stage && engine.stage.paths && engine.stage.paths.length > 1;
      pop.innerHTML = `
        <div class="wpp-header">
          <strong>Onda ${nextNum}${engine.endlessMode ? ' (NG+)' : ''}</strong>
          <span>${multiPath ? '2 Rotas ativas' : 'Rota única'}</span>
        </div>
        <div class="wpp-list"></div>
      `;
      const listEl = pop.querySelector('.wpp-list');

      for (const item of ordered) {
        const def = item.isBoss ? TD.BOSSES[item.id] : TD.ENEMIES[item.id];
        if (!def) continue;
        const tags = [];
        if (item.isBoss) tags.push('<span class="wpp-tag wpp-boss">Lorde</span>');
        if (def.flying) tags.push(`<span class="wpp-tag wpp-air">${ico('wings', 'ico-xs')} Voador</span>`);
        if (def.stealth) tags.push('<span class="wpp-tag wpp-stealth">Furtivo</span>');
        if ((def.armor || 0) >= 0.25) tags.push(`<span class="wpp-tag wpp-armor">Blindado ${Math.round(def.armor * 100)}%</span>`);
        if (def.bleedImmune) tags.push('<span class="wpp-tag wpp-immune">Imune Sangue</span>');
        if (def.canRevive) tags.push('<span class="wpp-tag wpp-special">Reanima 1×</span>');
        if (def.healPulse) tags.push('<span class="wpp-tag wpp-special">Curandeiro</span>');
        if (def.summonPulse) tags.push('<span class="wpp-tag wpp-special">Invocador</span>');
        if (multiPath && item.paths.size === 1) {
          const pIdx = Array.from(item.paths)[0];
          tags.push(`<span class="wpp-tag wpp-route">Rota ${pIdx === 0 ? 'I' : 'II'}</span>`);
        }

        const row = document.createElement('div');
        row.className = `wpp-row${item.isBoss ? ' is-boss' : ''}`;
        row.innerHTML = `
          <canvas class="wpp-portrait" width="32" height="32"></canvas>
          <div class="wpp-info">
            <div class="wpp-row-top">
              <strong>${item.isBoss ? def.name : `${item.count}× ${def.name}`}</strong>
              <span class="wpp-hp">HP ${fmtNum(def.hp)}</span>
            </div>
            <div class="wpp-tags">${tags.join('')}</div>
            ${def.trait || def.desc ? `<div class="wpp-desc">${def.trait || def.desc}</div>` : ''}
          </div>
        `;
        if (TD.art) {
          TD.art.renderMonsterPortrait(row.querySelector('.wpp-portrait'), item.id, item.isBoss);
        }
        listEl.appendChild(row);
      }

      pop.classList.toggle('hidden', !wavePopoverOpen);
    }

    function renderAbilitiesBar() {
      const container = $('abilities-list');
      if (container.children.length === TD.ABILITIES.length) {
        updateLiveHudElements();
        return;
      }

      container.innerHTML = '';
      for (const ab of TD.ABILITIES) {
        const btn = document.createElement('button');
        btn.className = 'ability-btn locked-ability';
        btn.dataset.ability = ab.id;
        btn.title = `${ab.name} (${ab.hotkey})\n${ab.desc}\nCusto na fase: ${ab.unlockCost} Runas | Recarga: ${ab.cooldown}s`;
        btn.innerHTML = `
          <div class="ability-top">
            <span class="ability-icon">${ico(ab.icon)}</span>
            <span class="ability-hotkey">${ab.hotkey}</span>
          </div>
          <div class="ability-name">${ab.name}</div>
          <div class="ability-status">${ico('rune', 'ico-xs')} ${ab.unlockCost}</div>
          <div class="ability-cd-bar" style="width:0%"></div>
        `;
        btn.addEventListener('click', () => engine.triggerAbility(ab.id));
        container.appendChild(btn);
      }
      updateLiveHudElements();
    }

    /* ==================== INSPETOR DA TORRE, FORJA & RAMIFICAÇÕES ==================== */
    function renderInspector() {
      const t = engine.selectedTower;
      const placingId = engine.placingTowerId;
      const emptyEl = $('inspector-empty');
      const forgeEl = $('inspector-forge');
      const contentEl = $('inspector-content');

      if (!t && placingId) {
        emptyEl.classList.add('hidden');
        contentEl.classList.add('hidden');
        forgeEl.classList.remove('hidden');

        const def = TD.TOWERS[placingId];
        const isInf = engine.isInfiniteRunes();
        const activePreset = engine.getPlacingPresetInfo() || TD.getTowerPresetInfo(placingId, 1, null);
        $('forge-tower-name').textContent = activePreset.name;
        $('forge-badge').textContent = activePreset.badge;
        $('forge-tower-sub').textContent = isInf
          ? `${def.category} • Construção contínua (Esc cancela)`
          : `${def.category} • Custo: ${activePreset.directCost} Runas`;
        if (TD.art && $('forge-preview')) {
          TD.art.renderTowerPortrait($('forge-preview'), placingId, activePreset.level, activePreset.branch);
        }

        const list = $('forge-presets-list');
        list.innerHTML = '';
        const orderedPresets = (engine.stage && engine.stage.unlockAllPresets)
          ? [...TD.ALL_TOWER_PRESETS].reverse()
          : TD.ALL_TOWER_PRESETS;
        for (const p of orderedPresets) {
          const info = TD.getTowerPresetInfo(placingId, p.level, p.branch);
          const unlocked = engine.isPresetAvailable(placingId, p.level, p.branch);
          const isCurrent = activePreset.key === info.key;
          const canAfford = engine.hasEnoughRunes(info.directCost);

          const btn = document.createElement('button');
          btn.className = `forge-preset-btn${isCurrent ? ' active' : ''}${unlocked ? '' : ' locked'}${unlocked && !canAfford ? ' unaffordable' : ''}${p.branch === 'A' ? ' branch-a' : p.branch === 'B' ? ' branch-b' : ''}`;
          btn.disabled = !unlocked;
          btn.dataset.directCost = String(info.directCost);
          btn.innerHTML = `
            <canvas class="forge-preset-thumb" width="32" height="32"></canvas>
            <div class="forge-preset-body">
              <div class="forge-preset-top">
                <span class="forge-preset-name">${unlocked ? info.name : `${ico('lock', 'ico-xs')} ${info.badge} Selado`}</span>
                <span class="forge-preset-cost">${unlocked ? `${ico('rune', 'ico-xs')} ${isInf ? '∞' : info.directCost}` : 'Bloqueado'}</span>
              </div>
              <div class="forge-preset-meta">
                ${unlocked
                  ? `${info.badge}${!isInf && info.surchargePct ? ` (+${info.surchargePct}% forja)` : ''} • ${info.stats.special ? info.stats.special.split('•')[0].trim() : def.category}`
                  : 'Aprimore esta torre em batalha para gravar o projeto'}
              </div>
            </div>
          `;
          if (TD.art) {
            TD.art.renderTowerPortrait(btn.querySelector('.forge-preset-thumb'), placingId, p.level, p.branch);
          }
          if (unlocked) {
            btn.addEventListener('click', () => engine.setPlacingPreset(p.level, p.branch));
          }
          list.appendChild(btn);
        }
        return;
      }

      forgeEl.classList.add('hidden');

      if (!t) {
        lastInspectorUpgradeKey = null;
        emptyEl.classList.remove('hidden');
        contentEl.classList.add('hidden');
        return;
      }

      emptyEl.classList.add('hidden');
      contentEl.classList.remove('hidden');

      const def = TD.TOWERS[t.type];
      const st = engine.getTowerStats(t);

      $('insp-name').textContent = st.name || def.name;
      $('insp-level').textContent = t.level >= 4 ? 'Nv. MÁX' : `Nv. ${t.level}`;
      $('insp-role').textContent = `${def.category} • ${def.canHitAir ? 'Terrestre e Aéreo' : 'Terrestre'}`;
      if (TD.art && $('insp-preview')) {
        TD.art.renderTowerPortrait($('insp-preview'), t.type, t.level, t.branch);
      }

      const effDmg = engine.getTowerEffectiveDamage(t);
      const effRange = engine.getTowerEffectiveRange(t);
      const effRate = engine.getTowerEffectiveFireRate(t);

      const statsEl = $('insp-stats');
      const isDebuffed = !!(t.debuff && t.debuff.timer > 0);
      if (t.type === 'shrine') {
        statsEl.innerHTML = `
          <div class="insp-stat-box"><span>Aura Dano</span><strong>+${Math.round((st.auraDamage || 0) * 100)}%</strong></div>
          <div class="insp-stat-box"><span>Aura Veloc.</span><strong>+${Math.round((st.auraRate || 0) * 100)}%</strong></div>
          <div class="insp-stat-box"><span>Espíritos</span><strong>${st.summonCount || 0} (${st.summonHp} HP)</strong></div>
          <div class="insp-stat-box"><span>Runas/Onda</span><strong>+${st.runesPerWave || 0}</strong></div>
        `;
      } else {
        statsEl.innerHTML = `
          <div class="insp-stat-box"><span>Dano</span><strong>${effDmg}${t.buffed ? ' ▲' : ''}${isDebuffed && t.debuff.damagePenalty ? ' ▼' : ''}</strong></div>
          <div class="insp-stat-box"><span>Alcance</span><strong>${effRange}${isDebuffed && t.debuff.rangePenalty ? ' ▼' : ''}</strong></div>
          <div class="insp-stat-box"><span>Cadência</span><strong>${isDebuffed && t.debuff.disabled ? '0.00/s' : `${effRate.toFixed(2)}/s`}${isDebuffed && (t.debuff.ratePenalty || t.debuff.disabled) ? ' ▼' : ''}</strong></div>
          <div class="insp-stat-box"><span>Especial</span><strong style="font-size:0.68rem">${st.special.split('•')[0]}</strong></div>
        `;
      }
      const terrainBadgeEl = $('insp-terrain-badge');
      if (terrainBadgeEl) {
        const sDef = t.terrainSpot && TD.getTerrainSpotDef ? TD.getTerrainSpotDef(t.terrainSpot) : null;
        if (sDef) {
          const bonusLbl = TD.getTerrainSpotBonusLabel
            ? TD.getTerrainSpotBonusLabel(t.terrainSpot, t.type)
            : sDef.shortLabel;
          terrainBadgeEl.classList.remove('hidden');
          terrainBadgeEl.style.setProperty('--spot-color', sDef.color);
          terrainBadgeEl.style.setProperty('--spot-accent', sDef.accent || sDef.color);
          terrainBadgeEl.style.setProperty('--spot-glow', sDef.glow || 'rgba(191, 160, 90, 0.2)');
          terrainBadgeEl.innerHTML = `
            <span class="insp-terrain-ico">${ico(sDef.icon || 'sigil', 'ico-xs')}</span>
            <span class="insp-terrain-copy">
              <strong>${sDef.name}</strong>
              <small>${bonusLbl}</small>
            </span>
          `;
        } else {
          terrainBadgeEl.classList.add('hidden');
        }
      }

      const debuffAlertEl = $('insp-debuff-alert');
      if (debuffAlertEl) {
        if (isDebuffed) {
          debuffAlertEl.classList.remove('hidden');
          debuffAlertEl.style.borderColor = t.debuff.color || '#c43b43';
          debuffAlertEl.innerHTML = `${ico(t.debuff.icon || 'warning', 'ico-sm')} <span>${t.debuff.name}: ${t.debuff.label} (${Math.ceil(t.debuff.timer)}s)</span>`;
        } else {
          debuffAlertEl.classList.add('hidden');
        }
      }

      const rallyRow = $('insp-rally-row');
      if (rallyRow) {
        const showRally = t.type === 'shrine' && (st.summonCount || 0) > 0;
        rallyRow.classList.toggle('hidden', !showRally);
        const rallyBtn = $('btn-set-rally');
        if (rallyBtn) {
          const isActiveRally = engine.settingRallyTower === t;
          rallyBtn.classList.toggle('active-toggle', isActiveRally);
          rallyBtn.querySelector('span').textContent = isActiveRally
            ? 'Selecione ponto na estrada...'
            : 'Mover Ponto de Vigília (P)';
        }
      }

      const targetingBox = contentEl.querySelector('.insp-targeting');
      targetingBox.classList.toggle('hidden', t.type === 'shrine' || !!st.isPulse);
      document.querySelectorAll('#insp-target-btns .target-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mode === t.targetMode);
      });

      const upgBox = $('insp-upgrades');
      const isInfUpg = engine.isInfiniteRunes();

      const bindRangePreview = (btn, branchKey = null) => {
        const nextR = engine.getUpgradePreviewRange(t, branchKey);
        if (!nextR) return;
        const show = () => engine.setUpgradeRangePreview(nextR);
        const hide = () => engine.setUpgradeRangePreview(null);
        btn.addEventListener('mouseenter', show);
        btn.addEventListener('mouseleave', hide);
        btn.addEventListener('focus', show);
        btn.addEventListener('blur', hide);
      };

      const formatCost = (baseCost) => {
        if (isInfUpg) return '∞';
        const eff = engine.getUpgradeCost(baseCost, t);
        if (eff < baseCost) return `<s class="cost-strike">${baseCost}</s> ${eff}`;
        return `${eff}`;
      };

      // Gera chave estrutural para só reconstruir os botões quando a torre/nível/ramo/custo mudar
      // (evita perder cliques durante abates em ondas ativas!)
      let costSig = '';
      if (t.level === 1) {
        costSig = String(engine.getUpgradeCost(def.levels[2].cost, t));
      } else if (t.level === 2) {
        costSig = `${engine.getUpgradeCost(def.branches.A.cost, t)}:${engine.getUpgradeCost(def.branches.B.cost, t)}`;
      } else if (t.level === 3 && t.branch) {
        costSig = String(engine.getUpgradeCost(def.branches[t.branch].level4.cost, t));
      }
      const upgradeStructKey = `${t.id}:${t.level}:${t.branch || ''}:${t.terrainSpot || ''}:${isInfUpg ? 'inf' : costSig}`;

      if (lastInspectorUpgradeKey !== upgradeStructKey) {
        lastInspectorUpgradeKey = upgradeStructKey;
        upgBox.innerHTML = '';

        if (t.level === 1) {
          const next = def.levels[2];
          const effCost = engine.getUpgradeCost(next.cost, t);
          const btn = document.createElement('button');
          btn.className = 'upgrade-card';
          btn.dataset.upgradeCost = String(effCost);
          btn.disabled = !engine.hasEnoughRunes(effCost);
          btn.title = 'Atalho: tecla U';
          btn.innerHTML = `
            <div class="upgrade-card-top">
              <span class="upgrade-card-title">Nv. 2 — ${next.name}</span>
              <span class="upgrade-card-cost">${ico('rune', 'ico-xs')} ${formatCost(next.cost)}</span>
            </div>
            <div class="upgrade-card-desc">${next.desc}</div>
          `;
          bindRangePreview(btn, null);
          btn.addEventListener('click', () => engine.upgradeSelectedTower());
          upgBox.appendChild(btn);
        } else if (t.level === 2) {
          const lbl = document.createElement('span');
          lbl.className = 'insp-sub-label';
          lbl.textContent = 'Ramificação (Nv. 3 • Teclas U / I)';
          upgBox.appendChild(lbl);

          ['A', 'B'].forEach((key) => {
            const br = def.branches[key];
            const effCost = engine.getUpgradeCost(br.cost, t);
            const btn = document.createElement('button');
            btn.className = `upgrade-card branch-${key.toLowerCase()}`;
            btn.dataset.upgradeCost = String(effCost);
            btn.disabled = !engine.hasEnoughRunes(effCost);
            btn.title = `Atalho: tecla ${key === 'A' ? 'U' : 'I'}`;
            btn.innerHTML = `
              <div class="upgrade-card-top">
                <span class="upgrade-card-title">${key === 'A' ? ico('flame', 'ico-xs ico-ember') : ico('sigil', 'ico-xs ico-arcane')} ${br.name}</span>
                <span class="upgrade-card-cost">${ico('rune', 'ico-xs')} ${formatCost(br.cost)}</span>
              </div>
              <div class="upgrade-card-desc">${br.desc}</div>
            `;
            bindRangePreview(btn, key);
            btn.addEventListener('click', () => engine.upgradeSelectedTower(key));
            upgBox.appendChild(btn);
          });
        } else if (t.level === 3 && t.branch) {
          const br = def.branches[t.branch];
          const lv4 = br.level4;
          const effCost = engine.getUpgradeCost(lv4.cost, t);
          const btn = document.createElement('button');
          btn.className = `upgrade-card branch-${t.branch.toLowerCase()}`;
          btn.dataset.upgradeCost = String(effCost);
          btn.disabled = !engine.hasEnoughRunes(effCost);
          btn.title = 'Atalho: tecla U';
          btn.innerHTML = `
            <div class="upgrade-card-top">
              <span class="upgrade-card-title">${ico('crown', 'ico-xs ico-accent')} Ascensão: ${lv4.name}</span>
              <span class="upgrade-card-cost">${ico('rune', 'ico-xs')} ${formatCost(lv4.cost)}</span>
            </div>
            <div class="upgrade-card-desc">${lv4.desc}</div>
          `;
          bindRangePreview(btn, t.branch);
          btn.addEventListener('click', () => engine.upgradeSelectedTower());
          upgBox.appendChild(btn);
        } else {
          upgBox.innerHTML = '<div class="upgrade-max-box">ASCENSÃO COMPLETA</div>';
        }
      } else {
        // Atualiza apenas o estado habilitado sem recriar os botões no DOM
        upgBox.querySelectorAll('.upgrade-card[data-upgrade-cost]').forEach((btn) => {
          btn.disabled = !engine.hasEnoughRunes(Number(btn.dataset.upgradeCost || 0));
        });
      }

      $('insp-kills').textContent = `Abates: ${t.kills} • Dano: ${fmtDmg(t.totalDamage)}`;
      $('insp-sell-val').textContent = isInfUpg ? '∞' : Math.floor(t.invested * 0.75);
    }

    /* ==================== BANNER SOULSBORNE & RESULTADO ==================== */
    function showSoulsBanner(title, sub, tone, durSec) {
      const el = $('souls-banner');
      $('souls-banner-text').textContent = title;
      $('souls-banner-sub').textContent = sub || '';
      el.classList.toggle('banner-crimson', tone === 'crimson');
      el.classList.remove('hidden');

      if (bannerTimeout) clearTimeout(bannerTimeout);
      bannerTimeout = setTimeout(() => {
        el.classList.add('hidden');
      }, (durSec || 2.4) * 1000);
    }

    function showResultModal(res) {
      const modal = $('modal-result');
      const card = modal.querySelector('.result-card');
      card.classList.toggle('defeat', !res.victory);

      if (res.victory) {
        $('result-eyebrow').textContent = res.dailyTrial
          ? `PROVAÇÃO DIÁRIA • ${res.dailyTrial.dateLabel}`
          : res.stage.isBossRush
            ? 'CORTE DOS SENHORES VENCIDA'
            : res.stage.isExtraChallenge
              ? 'ECLIPSE ROMPIDO'
              : `REINO ${res.stage.roman} CONQUISTADO`;
        $('result-title').textContent = res.dailyTrial
          ? 'PROVAÇÃO CUMPRIDA'
          : res.stage.isBossRush
            ? 'REGICIDA DA CORTE'
            : res.stage.isExtraChallenge
              ? 'COLOSSO ABATIDO'
              : 'CHAMA RESTAURADA';
        $('result-stars').innerHTML = res.stage.isBossRush ? ico('crown', 'ico-xl ico-accent') : starsHtml(res.stars, 3);
        $('result-desc').textContent = res.dailyTrial
          ? `Provação concluída sob ${res.dailyTrial.modifier.name}! Compartilhe seu resumo com amigos ou retorne amanhã para um novo desafio.`
          : res.stage.isBossRush
            ? 'Todos os dez Senhores Caídos de Velkar tombaram em sequência diante de suas bastilhas. Seu nome ecoa na Árvore-Pira.'
            : res.stage.id < 10
              ? `A Pira de ${res.stage.name} volta a arder. O próximo reino de Velkar está aberto.`
              : res.stage.id === 10
                ? 'O Soberano das Cinzas tombou e as dez províncias foram restauradas. O selo de Aurelian partiu-se no Mapa: O Eclipse Primordial.'
                : 'Valkor, o Colosso do Eclipse, tombou diante de suas bastilhas. O céu de Velkar silencia.';
      } else {
        $('result-eyebrow').textContent = res.dailyTrial
          ? `PROVAÇÃO DIÁRIA • ${res.dailyTrial.dateLabel} — ONDA ${res.wave}`
          : res.stage.isBossRush
            ? `CORTE DOS SENHORES — ONDA ${res.wave} / 10`
            : res.endless
              ? `MODO INFINITO — ONDA ${res.wave}`
              : res.stage.name.toUpperCase();
        $('result-title').textContent = 'A CHAMA SE APAGOU';
        $('result-stars').innerHTML = ico('skull', 'ico-xl');
        $('result-desc').textContent = res.stage.isExtraChallenge
          ? 'O Colosso esmagou a linha de defesa e extinguiu a Pira. Combine quebra de armadura, podridão e geada e reconstrua as bastilhas caídas.'
          : 'As hordas consumiram a Pira de Vigília. Reorganize suas torres e retorne ao juramento.';
      }

      $('result-stats').innerHTML = `
        <div class="result-stat"><span>Brasas</span><strong>${res.lives} / ${res.maxLives}</strong></div>
        <div class="result-stat"><span>Abates</span><strong>${res.kills}</strong></div>
        <div class="result-stat"><span>Onda</span><strong>${res.wave}</strong></div>
        <div class="result-stat"><span>Dano Total</span><strong>${fmtDmg(res.totalDamage || 0)}</strong></div>
      `;

      const oathsEl = $('result-oaths');
      if (oathsEl) {
        if (res.activeOaths && res.activeOaths.length > 0) {
          oathsEl.classList.remove('hidden');
          oathsEl.innerHTML = res.activeOaths
            .map((o) => `<span class="result-oath-pill">${ico(o.icon, 'ico-xs')} ${o.name}</span>`)
            .join('');
        } else {
          oathsEl.classList.add('hidden');
          oathsEl.innerHTML = '';
        }
      }

      const mvpEl = $('result-mvp');
      if (mvpEl) {
        const mvps = res.mvpTowers || [];
        if (mvps.length > 0) {
          const topDmg = Math.max(1, mvps[0].totalDamage || 1);
          mvpEl.classList.remove('hidden');
          mvpEl.innerHTML = `
            <div class="result-mvp-title">${ico('trophy', 'ico-xs ico-accent')} BASTILHAS EM DESTAQUE (MVP)</div>
            <div class="result-mvp-list"></div>
          `;
          const list = mvpEl.querySelector('.result-mvp-list');
          mvps.forEach((m, idx) => {
            const pct = Math.max(6, Math.round(((m.totalDamage || 0) / topDmg) * 100));
            const row = document.createElement('div');
            row.className = 'result-mvp-row';
            row.innerHTML = `
              <span class="mvp-rank">#${idx + 1}</span>
              <canvas class="mvp-portrait" width="32" height="32"></canvas>
              <div class="mvp-info">
                <div class="mvp-info-top">
                  <strong>${m.name} <em>Nv.${m.level}${m.branch || ''}</em></strong>
                  <span>${fmtDmg(m.totalDamage)} dano • ${m.kills} abates</span>
                </div>
                <div class="mvp-bar"><div class="mvp-bar-fill" style="width:${pct}%"></div></div>
              </div>
            `;
            if (TD.art) {
              TD.art.renderTowerPortrait(row.querySelector('.mvp-portrait'), m.type, m.level, m.branch);
            }
            list.appendChild(row);
          });
        } else {
          mvpEl.classList.add('hidden');
          mvpEl.innerHTML = '';
        }
      }

      // Relatório Pós-Batalha por Tipo de Torre / Encantamentos e Reações Elementais
      const reportEl = $('result-damage-report');
      if (reportEl) {
        const rep = res.damageReport;
        const hasSources = rep && rep.bySource && rep.bySource.length > 0;
        const hasReactions = rep && rep.byReaction && rep.byReaction.length > 0;
        if (hasSources || hasReactions) {
          reportEl.classList.remove('hidden');
          const sumSource = hasSources ? Math.max(1, rep.bySource.reduce((acc, s) => acc + s.damage, 0)) : 1;
          const topSource = hasSources ? Math.max(1, rep.bySource[0].damage) : 1;
          const srcRows = hasSources
            ? rep.bySource.map((s) => {
                const sharePct = Math.round((s.damage / sumSource) * 100);
                const barPct = Math.max(5, Math.round((s.damage / topSource) * 100));
                return `
                  <div class="dmg-rep-row">
                    <div class="dmg-rep-head">
                      <span><i class="dmg-rep-dot" style="background:${s.color}"></i> ${s.name}</span>
                      <strong>${fmtDmg(s.damage)} <em>(${sharePct}%)</em></strong>
                    </div>
                    <div class="dmg-rep-track"><div class="dmg-rep-fill" style="width:${barPct}%;background:${s.color}"></div></div>
                  </div>
                `;
              }).join('')
            : '';

          let reactHtml = '';
          if (hasReactions) {
            const topReact = Math.max(1, ...rep.byReaction.map((r) => r.damage || r.count));
            const rRows = rep.byReaction.map((r) => {
              const barPct = Math.max(8, Math.round(((r.damage || r.count) / topReact) * 100));
              const detail = r.damage > 0 ? `${fmtDmg(r.damage)} dano • ${r.count}×` : `${r.count}× acionada`;
              return `
                <div class="dmg-rep-row">
                  <div class="dmg-rep-head">
                    <span>${ico(r.icon || 'spark', 'ico-xs')} ${r.name}</span>
                    <strong>${detail}</strong>
                  </div>
                  <div class="dmg-rep-track"><div class="dmg-rep-fill" style="width:${barPct}%;background:${r.color}"></div></div>
                </div>
              `;
            }).join('');
            reactHtml = `
              <div class="dmg-rep-col">
                <div class="result-mvp-title">${ico('spark', 'ico-xs ico-accent')} REAÇÕES ELEMENTAIS</div>
                <div class="dmg-rep-list">${rRows}</div>
              </div>
            `;
          }

          reportEl.innerHTML = `
            <div class="dmg-rep-grid${hasReactions ? ' two-col' : ''}">
              ${hasSources ? `
                <div class="dmg-rep-col">
                  <div class="result-mvp-title">${ico('chart', 'ico-xs ico-accent')} DANO POR TORRE &amp; ENCANTAMENTOS</div>
                  <div class="dmg-rep-list">${srcRows}</div>
                </div>
              ` : ''}
              ${reactHtml}
            </div>
          `;
        } else {
          reportEl.classList.add('hidden');
          reportEl.innerHTML = '';
        }
      }

      const shareDailyBtn = $('btn-result-share-daily');
      if (shareDailyBtn) {
        if (res.dailyTrial) {
          lastDailyResultForShare = {
            trial: res.dailyTrial,
            res: {
              victory: res.victory,
              stars: res.stars,
              wave: res.wave,
              lives: res.lives,
              maxLives: res.maxLives,
              kills: res.kills,
              totalDamage: res.totalDamage || 0
            }
          };
          shareDailyBtn.textContent = 'Copiar Resumo da Provação';
          shareDailyBtn.classList.remove('hidden');
        } else {
          lastDailyResultForShare = null;
          shareDailyBtn.classList.add('hidden');
        }
      }

      const nextBtn = $('btn-result-next');
      const endlessBtn = $('btn-result-endless');
      const maxStageId = TD.STAGES.length;
      nextBtn.classList.toggle('hidden', !res.victory || !!res.dailyTrial || !!res.stage.isBossRush || res.stage.id >= maxStageId);
      nextBtn.textContent = res.stage.id === 10 ? 'O Eclipse Primordial →' : 'Próximo Reino →';
      endlessBtn.classList.toggle('hidden', !res.victory || !!res.dailyTrial || !!res.stage.isExtraChallenge || !!res.stage.isBossRush);

      modal.classList.remove('hidden');
    }

    /* ==================== GRIMÓRIO / BESTIÁRIO ==================== */
    function openCodex(tab = 'towers') {
      activeCodexTab = tab;
      document.querySelectorAll('.codex-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.tab === tab);
      });
      renderCodexBody();
      $('modal-codex').classList.remove('hidden');
    }

    function renderCodexBody() {
      const body = $('codex-body');
      body.innerHTML = '';

      if (activeCodexTab === 'towers') {
        for (const id of TD.TOWER_ORDER) {
          const t = TD.TOWERS[id];
          const el = document.createElement('div');
          el.className = 'codex-entry';
          el.innerHTML = `
            <div class="codex-entry-head">
              <div class="codex-title-wrap">
                <canvas class="codex-portrait" width="52" height="52"></canvas>
                <span class="codex-entry-title">${t.name}</span>
              </div>
              <span class="codex-entry-tag">${ico('rune', 'ico-xs')} ${t.cost}${t.canHitAir ? ` • ${ico('wings', 'ico-xs ico-air')}` : ''}</span>
            </div>
            <p><strong>${t.category}</strong> — ${t.lore}</p>
            <div class="codex-branches">
              <strong>Ramo A — ${t.branches.A.name}:</strong> ${t.branches.A.desc}<br/>
              <strong>Ramo B — ${t.branches.B.name}:</strong> ${t.branches.B.desc}
            </div>
          `;
          if (TD.art) TD.art.renderTowerPortrait(el.querySelector('.codex-portrait'), id, 3, 'A');
          body.appendChild(el);
        }
      } else if (activeCodexTab === 'enemies') {
        for (const e of Object.values(TD.ENEMIES)) {
          const seen = !!TD.storage.data.seenEnemies[e.id];
          const el = document.createElement('div');
          el.className = 'codex-entry';
          el.innerHTML = `
            <div class="codex-entry-head">
              <div class="codex-title-wrap">
                <canvas class="codex-portrait" width="52" height="52"></canvas>
                <span class="codex-entry-title">${e.name}${e.flying ? ` ${ico('wings', 'ico-xs ico-air')}` : ''}</span>
              </div>
              <span class="codex-entry-tag">${e.role}${seen ? ' • Visto' : ''}</span>
            </div>
            <p>${e.desc}</p>
            <div class="codex-branches">
              HP: <strong>${e.hp}</strong> • Veloc.: <strong>${e.speed}</strong> • Armadura: <strong>${Math.round(e.armor * 100)}%</strong> • Recompensa: <strong>${e.reward}</strong>
            </div>
          `;
          if (TD.art) TD.art.renderMonsterPortrait(el.querySelector('.codex-portrait'), e.id, false);
          body.appendChild(el);
        }
      } else if (activeCodexTab === 'bosses') {
        for (const b of Object.values(TD.BOSSES)) {
          const seen = !!TD.storage.data.seenBosses[b.id];
          const sk = b.bossSkill;
          const skKindLabel = !sk ? '' : sk.kind === 'self_buff' ? 'Buff Próprio' : sk.kind === 'tower_debuff' ? 'Debuff nas Torres' : 'Buff e Debuff';
          const el = document.createElement('div');
          el.className = 'codex-entry';
          el.innerHTML = `
            <div class="codex-entry-head">
              <div class="codex-title-wrap">
                <canvas class="codex-portrait codex-portrait-boss" width="60" height="60"></canvas>
                <span class="codex-entry-title">${ico('crown', 'ico-xs ico-crimson')} ${b.name}${b.flying ? ` ${ico('wings', 'ico-xs ico-air')}` : ''}</span>
              </div>
              <span class="codex-entry-tag">Reino ${b.stageId}${b.stageWave ? ` • Onda ${b.stageWave}` : ''}${seen ? ' • Visto' : ''}</span>
            </div>
            <p><em>${b.title}</em> — ${b.trait}</p>
            ${sk ? `<div class="codex-branches" style="border-left:2px solid ${sk.color || '#bfa05a'};padding-left:8px;">${ico(sk.icon || 'sigil', 'ico-xs')} <strong>${sk.name}</strong> (${skKindLabel})</div>` : ''}
            <div class="codex-branches">
              HP: <strong>${b.hp.toLocaleString('pt-BR')}</strong> • Armadura: <strong>${Math.round(b.armor * 100)}%</strong> • Dano na Fogueira: <strong>${b.livesCost} Brasas</strong>
            </div>
          `;
          if (TD.art) TD.art.renderMonsterPortrait(el.querySelector('.codex-portrait'), b.id, true);
          body.appendChild(el);
        }
      } else {
        if (TD.REACTIONS && TD.REACTIONS.length) {
          const rxHead = document.createElement('div');
          rxHead.className = 'codex-section-divider';
          rxHead.innerHTML = `${ico('bolt', 'ico-sm ico-accent')} <span>Reações Elementais (Combos entre Torres)</span>`;
          body.appendChild(rxHead);
          for (const rx of TD.REACTIONS) {
            const seenRx = !!(TD.storage.data.reactionsTriggered && TD.storage.data.reactionsTriggered[rx.id]);
            const el = document.createElement('div');
            el.className = 'codex-entry';
            el.style.borderLeft = `2px solid ${rx.color}`;
            el.innerHTML = `
              <div class="codex-entry-head">
                <span class="codex-entry-title">${ico(rx.icon, 'ico-sm')} ${rx.name}${seenRx ? ' ✓' : ''}</span>
                <span class="codex-entry-tag">${rx.combo}</span>
              </div>
              <p>${rx.desc}</p>
            `;
            body.appendChild(el);
          }
        }
        const rules = [
          { icon: 'blood', title: 'Hemorragia', tag: 'Besta • Ramo B', text: 'Cada acerto acumula sangramento no alvo. Ao atingir o limite, consome uma fração da vida máxima. Ineficaz contra mortos-vivos puramente esqueléticos como Morvath.' },
          { icon: 'frost', title: 'Geada Lunar', tag: 'Obelisco & Vesperia', text: 'Retarda o avanço e preenche o medidor de Geada. Ao romper, causa dano súbito e torna o alvo +25% mais vulnerável por 6 segundos.' },
          { icon: 'rot', title: 'Podridão Escarlate', tag: 'Altar • Ramo B', text: 'Dano contínuo que ignora armadura, reduz cura e regeneração em 65% e impede esqueletos de se reerguerem.' },
          { icon: 'shield', title: 'Quebra de Armadura', tag: 'Morteiro • Ramo B', text: 'Estilhaça a proteção de cavaleiros e chefes blindados, ampliando o dano físico de bestas, balistas e espíritos.' },
          { icon: 'flag', title: 'Ponto de Vigília', tag: 'Santuário • Tecla P', text: 'Clique em um Santuário erguido e pressione P (ou o botão Mover Ponto de Vigília) para posicionar os Cavaleiros Espectrais no trecho exato da estrada desejado.' },
          { icon: 'anvil', title: 'Forja Persistente', tag: 'Entre Reinos', text: 'Cada aprimoramento realizado (Nv. 2, Ramo A/B ou Ascensão Nv. 4) fica salvo. Em fases seguintes, a torre pode ser erguida já evoluída mediante taxa de forja.' },
          { icon: 'sigil', title: 'Encantamentos', tag: 'Teclas Q W E R', text: 'Permanecem selados no início de cada reino até serem adquiridos com Runas obtidas em combate.' }
        ];
        for (const r of rules) {
          const el = document.createElement('div');
          el.className = 'codex-entry';
          el.innerHTML = `
            <div class="codex-entry-head">
              <span class="codex-entry-title">${ico(r.icon, 'ico-sm ico-accent')} ${r.title}</span>
              <span class="codex-entry-tag">${r.tag}</span>
            </div>
            <p>${r.text}</p>
          `;
          body.appendChild(el);
        }
      }
    }

    /* ==================== CRÔNICAS & LORE DE VELKAR ==================== */
    function openLore(tab = 'chronicles') {
      activeLoreTab = tab;
      document.querySelectorAll('.lore-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.loreTab === tab);
      });
      renderLoreBody();
      $('modal-lore').classList.remove('hidden');
    }

    function renderLoreBody() {
      const body = $('lore-body');
      const lore = TD.LORE;
      if (!body || !lore) return;
      body.innerHTML = '';
      body.scrollTop = 0;

      if (activeLoreTab === 'chronicles') {
        const ep = document.createElement('blockquote');
        ep.className = 'lore-epigraph';
        ep.innerHTML = `<p>${lore.epigraph}</p><cite>${lore.epigraphSource}</cite>`;
        body.appendChild(ep);

        const stack = document.createElement('div');
        stack.className = 'lore-chapters';
        for (const ch of lore.chronicles) {
          const art = document.createElement('article');
          art.className = 'lore-chapter';
          art.innerHTML = `
            <div class="lore-chapter-head">
              <span class="lore-numeral">${ch.numeral}</span>
              <div>
                <div class="lore-era">${ch.era}</div>
                <h3>${ch.title}</h3>
              </div>
            </div>
            <p class="lore-quote">${ch.quote}</p>
            ${ch.paragraphs.map((p) => `<p class="lore-prose">${p}</p>`).join('')}
          `;
          stack.appendChild(art);
        }
        body.appendChild(stack);
      } else if (activeLoreTab === 'realms') {
        const save = TD.storage.data;
        const list = document.createElement('div');
        list.className = 'lore-realms-grid';
        for (const r of lore.realms) {
          const stars = save.stars[r.stageId] || 0;
          const unlocked = r.stageId <= save.unlockedStage;
          const statusText = stars > 0
            ? `${ico('flame', 'ico-xs ico-accent')} Pira Acesa`
            : unlocked
              ? 'Em Vigília'
              : 'Território Selado';
          const card = document.createElement('article');
          card.className = `lore-realm-card${r.stageId === 11 ? ' lore-realm-eclipse' : ''}`;
          card.innerHTML = `
            <div class="lore-realm-top">
              <div>
                <span class="lore-realm-num">REINO ${r.roman} • ${r.epithet}</span>
                <h3>${r.name}</h3>
              </div>
              <span class="lore-status-tag${stars > 0 ? ' lit' : ''}">${statusText}</span>
            </div>
            <p class="lore-inscription">${r.inscription}</p>
            <p class="lore-prose">${r.text}</p>
          `;
          list.appendChild(card);
        }
        body.appendChild(list);
      } else if (activeLoreTab === 'lords') {
        const save = TD.storage.data;
        const list = document.createElement('div');
        list.className = 'lore-lords-grid';
        for (const l of lore.lords) {
          const b = TD.BOSSES[l.bossId];
          if (!b) continue;
          const seen = !!save.seenBosses[l.bossId];
          const card = document.createElement('article');
          card.className = `lore-lord-card${l.bossId === 'boss_abyss_titan' ? ' lore-realm-eclipse' : ''}`;
          card.innerHTML = `
            <div class="lore-lord-head">
              <canvas class="codex-portrait codex-portrait-boss" width="60" height="60"></canvas>
              <div class="lore-lord-titles">
                <div class="lore-lord-meta">
                  <span>Reino ${b.stageId}${b.stageWave ? ` • Onda ${b.stageWave}` : ''}</span>
                  ${seen ? '<span class="lore-seen-tag">Enfrentado</span>' : ''}
                </div>
                <h3>${b.name}</h3>
                <div class="lore-lord-origin">${l.origin}</div>
              </div>
            </div>
            <p class="lore-quote">${l.quote}</p>
            <p class="lore-prose">${l.lore}</p>
          `;
          if (TD.art) TD.art.renderMonsterPortrait(card.querySelector('.codex-portrait'), l.bossId, true);
          list.appendChild(card);
        }
        body.appendChild(list);
      } else {
        const grid = document.createElement('div');
        grid.className = 'lore-orders-grid';
        for (const o of [...lore.orders, ...lore.rituals]) {
          const card = document.createElement('article');
          card.className = 'lore-order-card';
          card.innerHTML = `
            <div class="lore-order-head">
              <h3>${ico(o.icon, 'ico-sm ico-accent')} ${o.name}</h3>
              <span class="codex-entry-tag">${o.tag}</span>
            </div>
            <p class="lore-prose">${o.text}</p>
          `;
          grid.appendChild(card);
        }
        body.appendChild(grid);
      }
    }

    /* ==================== ALTAR DAS CINZAS (RELÍQUIAS & JURAMENTOS) ==================== */
    function openAltarModal() {
      renderAltarModal();
      $('modal-altar').classList.remove('hidden');
    }

    function renderAltarModal() {
      const body = $('altar-body');
      if (!body || !TD.RELICS || !TD.OATHS) return;
      const totalStars = TD.storage.getTotalStars();
      const maxStars = TD.STAGES.length * 3;
      const equipped = TD.storage.getEquippedRelics();
      const activeOaths = TD.storage.getActiveOaths();
      const maxRelics = TD.MAX_EQUIPPED_RELICS || 2;

      body.innerHTML = `
        <div class="altar-summary-bar">
          <span>${ico('star', 'ico-xs ico-star filled')} Estrelas: <strong>${totalStars} / ${maxStars}</strong></span>
          <span>Relíquias: <strong>${equipped.length} / ${maxRelics}</strong></span>
          <span>Juramentos: <strong class="${activeOaths.length > 0 ? 'text-crimson' : ''}">${activeOaths.length}</strong></span>
        </div>

        <div class="altar-block">
          <div class="altar-block-head">
            <h3>${ico('altar', 'ico-sm ico-accent')} Relíquias de Velkar</h3>
            <small>Desbloqueadas com suas Estrelas • Equipar até ${maxRelics}</small>
          </div>
          <div class="altar-grid" id="altar-relics-grid"></div>
        </div>

        <div class="altar-block">
          <div class="altar-block-head">
            <h3>${ico('eclipse', 'ico-sm ico-crimson')} Juramentos de Desafio</h3>
            <small>Opcional • Concede Selo de Juramento nos cards de província</small>
          </div>
          <div class="altar-grid altar-oaths-grid" id="altar-oaths-grid"></div>
        </div>
      `;

      const rGrid = $('altar-relics-grid');
      for (const r of TD.RELICS) {
        const unlocked = totalStars >= r.starsRequired;
        const isEq = equipped.includes(r.id);
        const card = document.createElement('button');
        card.className = `altar-item${isEq ? ' equipped' : ''}${unlocked ? '' : ' locked'}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="altar-item-top">
            <span class="altar-item-title">${ico(r.icon, 'ico-sm')} ${r.name}</span>
            <span class="altar-item-tag">${!unlocked ? `${ico('lock', 'ico-xs')} ${r.starsRequired} ★` : isEq ? 'Equipada' : 'Disponível'}</span>
          </div>
          <div class="altar-item-effect">${r.shortEffect}</div>
          <p class="altar-item-desc">${r.desc}</p>
        `;
        if (unlocked) {
          card.addEventListener('click', () => {
            TD.storage.toggleRelic(r.id);
            TD.audio.play('upgrade');
            renderAltarModal();
            renderStagesLoadoutStrip();
      renderResumeControls();
          });
        }
        rGrid.appendChild(card);
      }

      const oGrid = $('altar-oaths-grid');
      for (const o of TD.OATHS) {
        const active = activeOaths.includes(o.id);
        const card = document.createElement('button');
        card.className = `altar-item altar-oath-item${active ? ' active-oath' : ''}`;
        card.innerHTML = `
          <div class="altar-item-top">
            <span class="altar-item-title">${ico(o.icon, 'ico-sm')} ${o.name}</span>
            <span class="altar-item-tag">${active ? 'Ativo' : o.tag}</span>
          </div>
          <p class="altar-item-desc">${o.desc}</p>
        `;
        card.addEventListener('click', () => {
          TD.storage.toggleOath(o.id);
          TD.audio.play('click');
          renderAltarModal();
          renderStagesLoadoutStrip();
      renderResumeControls();
        });
        oGrid.appendChild(card);
      }
    }

    /* ==================== PROVAÇÃO DIÁRIA (SEED POR DATA) ==================== */
    function copyTextWithFeedback(text, btnEl, originalLabel) {
      if (!text) return;
      const done = () => {
        if (btnEl) {
          btnEl.textContent = 'Resumo Copiado!';
          setTimeout(() => {
            btnEl.textContent = originalLabel;
          }, 2200);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          document.body.removeChild(ta);
          done();
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
        done();
      }
    }

    function openDailyModal() {
      renderDailyModal();
      $('modal-daily').classList.remove('hidden');
    }

    function renderDailyModal() {
      const body = $('daily-body');
      if (!body || !TD.getDailyTrial) return;
      const trial = TD.getDailyTrial();
      const stage = trial.stage || TD.STAGES[0];
      const mod = trial.modifier;
      const prevRes = TD.storage.getDailyResult ? TD.storage.getDailyResult(trial.dateKey) : null;
      const winsTotal = TD.storage.getDailyWinsCount ? TD.storage.getDailyWinsCount() : 0;
      const eqRelicIds = TD.storage.getEquippedRelics ? TD.storage.getEquippedRelics() : [];
      const eqRelicsHtml = eqRelicIds.length > 0
        ? eqRelicIds.map((id) => {
            const r = TD.getRelicById && TD.getRelicById(id);
            return r ? `<div class="daily-pill"><strong>${ico(r.icon, 'ico-xs')} ${r.name}</strong><span>${r.shortEffect}</span></div>` : '';
          }).join('')
        : '<div class="daily-pill"><span>Nenhuma relíquia equipada</span></div>';

      if ($('daily-modal-sub')) {
        $('daily-modal-sub').textContent = `Seed de ${trial.dateLabel} • Mesmo desafio para todos os jogadores hoje • ${winsTotal} vitória(s) diária(s)`;
      }

      const oathsHtml = trial.oaths && trial.oaths.length > 0
        ? trial.oaths.map((o) => `
            <div class="daily-pill daily-pill-oath">
              <strong>${ico(o.icon, 'ico-xs')} ${o.name}</strong>
              <span>${o.tag}</span>
            </div>
          `).join('')
        : '<div class="daily-pill">Nenhum juramento hoje</div>';

      const prevHtml = prevRes
        ? `
          <div class="daily-record-box ${prevRes.won ? 'won' : ''}">
            <div>
              <span class="daily-record-label">${prevRes.won ? 'PROVAÇÃO DE HOJE CONCLUÍDA' : 'MELHOR TENTATIVA DE HOJE'}</span>
              <strong>${prevRes.won ? `${starsHtml(prevRes.stars || 1, 3)} ${prevRes.lives}/${prevRes.maxLives} Brasas • ${prevRes.kills} abates • ${fmtDmg(prevRes.totalDamage)} dano` : `Onda ${prevRes.wave} • ${prevRes.kills} abates • ${fmtDmg(prevRes.totalDamage)} dano`}</strong>
            </div>
            <button id="btn-daily-copy-record" class="btn btn-outline btn-xs">${ico('copy', 'ico-xs')} Copiar Resumo</button>
          </div>
        `
        : '';

      body.innerHTML = `
        <div class="daily-hero-banner">
          <canvas id="daily-stage-thumb" class="daily-stage-thumb" width="320" height="118"></canvas>
          <div class="daily-banner-info">
            <span class="daily-date-chip">${ico('calendar', 'ico-xs')} ${trial.dateLabel}</span>
            <h3>Reino ${stage.roman} — ${stage.name}</h3>
            <p>${stage.biome} • ${stage.waves.length} Ondas</p>
          </div>
        </div>

        <div class="daily-mod-card">
          <div class="daily-mod-head">
            <span class="daily-mod-badge">${ico(mod.icon || 'spark', 'ico-xs')} MODIFICADOR DO DIA</span>
            <strong>${mod.name}</strong>
          </div>
          <p>${mod.desc}</p>
        </div>

        <div class="daily-section-row">
          <div class="daily-sub-col">
            <span class="daily-col-label">JURAMENTOS DA PROVAÇÃO</span>
            <div class="daily-pills-wrap">${oathsHtml}</div>
          </div>
          <div class="daily-sub-col">
            <span class="daily-col-label">SUAS RELÍQUIAS</span>
            <div class="daily-pills-wrap">${eqRelicsHtml}</div>
          </div>
        </div>

        ${prevHtml}

        <div class="daily-footer-actions">
          <button id="btn-daily-altar" class="btn btn-outline">${ico('altar', 'ico-sm')} Alterar Relíquias</button>
          <button id="btn-daily-start" class="btn btn-ember">${ico('swords', 'ico-sm')} ${prevRes && prevRes.won ? 'Jogar Novamente' : 'Iniciar Provação Diária'}</button>
        </div>
      `;

      if (TD.art) {
        TD.art.renderStageThumbnail($('daily-stage-thumb'), stage);
      }

      const startBtn = $('btn-daily-start');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          TD.audio.play('click');
          startDailyTrial(trial);
        });
      }
      const dailyAltarBtn = $('btn-daily-altar');
      if (dailyAltarBtn) {
        dailyAltarBtn.addEventListener('click', () => {
          TD.audio.play('click');
          $('modal-daily').classList.add('hidden');
          openAltarModal();
        });
      }
      const copyRecBtn = $('btn-daily-copy-record');
      if (copyRecBtn && prevRes && TD.formatDailyShareText) {
        copyRecBtn.addEventListener('click', () => {
          TD.audio.play('click');
          const txt = TD.formatDailyShareText(trial, {
            victory: !!prevRes.won,
            stars: prevRes.stars || 0,
            wave: prevRes.wave || 1,
            lives: prevRes.lives || 0,
            maxLives: prevRes.maxLives || 20,
            kills: prevRes.kills || 0,
            totalDamage: prevRes.totalDamage || 0
          });
          copyTextWithFeedback(txt, copyRecBtn, 'Copiar Resumo');
        });
      }
    }

    /* ==================== SALÃO DE FEITOS (CONQUISTAS & TÍTULOS) ==================== */
    function openAchievementsModal() {
      if (TD.storage && TD.storage.evaluateAchievements) {
        TD.storage.evaluateAchievements();
      }
      renderAchievementsModal();
      $('modal-achievements').classList.remove('hidden');
    }

    function renderAchievementsModal() {
      const body = $('achievements-body');
      if (!body || !TD.ACHIEVEMENTS) return;
      const unlockedCount = TD.storage.getUnlockedAchievementsCount();
      const total = TD.ACHIEVEMENTS.length;
      const pct = Math.round((unlockedCount / Math.max(1, total)) * 100);
      const titles = TD.storage.getUnlockedTitles();
      const eqTitle = TD.storage.data.equippedTitle || '';

      body.innerHTML = `
        <div class="ach-summary">
          <div class="ach-summary-top">
            <span>${ico('medal', 'ico-sm ico-accent')} Feitos Conquistados: <strong>${unlockedCount} / ${total}</strong> (${pct}%)</span>
            <span>Título Ativo: <strong>${eqTitle || 'Nenhum'}</strong></span>
          </div>
          <div class="ach-progress-track"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        </div>

        <div class="ach-titles-block">
          <div class="ach-section-label">Título Heráldico na Tela Inicial</div>
          <div class="ach-titles-row" id="ach-titles-row"></div>
        </div>

        <div class="ach-grid" id="ach-grid"></div>
      `;

      const tRow = $('ach-titles-row');
      const noneBtn = document.createElement('button');
      noneBtn.className = `ach-title-pill${!eqTitle ? ' active' : ''}`;
      noneBtn.textContent = 'Sem título';
      noneBtn.addEventListener('click', () => {
        TD.storage.setEquippedTitle('');
        TD.audio.play('click');
        renderTitleSummary();
        renderAchievementsModal();
      });
      tRow.appendChild(noneBtn);

      if (titles.length === 0) {
        const hint = document.createElement('span');
        hint.className = 'ach-title-empty';
        hint.textContent = 'Conquiste feitos com título para exibir seu brasão na tela inicial.';
        tRow.appendChild(hint);
      } else {
        for (const t of titles) {
          const btn = document.createElement('button');
          btn.className = `ach-title-pill${eqTitle === t.title ? ' active' : ''}`;
          btn.innerHTML = `${ico('medal', 'ico-xs')} ${t.title}`;
          btn.addEventListener('click', () => {
            TD.storage.setEquippedTitle(t.title);
            TD.audio.play('upgrade');
            renderTitleSummary();
            renderAchievementsModal();
          });
          tRow.appendChild(btn);
        }
      }

      const grid = $('ach-grid');
      for (const a of TD.ACHIEVEMENTS) {
        const done = TD.storage.hasAchievement(a.id);
        const card = document.createElement('article');
        card.className = `ach-card${done ? ' unlocked' : ' locked'}`;
        card.innerHTML = `
          <div class="ach-card-icon">${ico(a.icon || 'medal', 'ico-md')}</div>
          <div class="ach-card-body">
            <div class="ach-card-head">
              <strong>${a.name}</strong>
              <span class="ach-card-cat">${done ? `${ico('check', 'ico-xs')} Concluído` : a.category}</span>
            </div>
            <p>${a.desc}</p>
            ${a.titleReward ? `<div class="ach-card-reward">${ico('crown', 'ico-xs')} Título: <em>${a.titleReward}</em></div>` : ''}
          </div>
        `;
        grid.appendChild(card);
      }
    }

    /* ==================== OPÇÕES, VOLUMES & EXPORTAR/IMPORTAR SAVE ==================== */
    function openSettingsModal() {
      const d = TD.storage.data;
      const mv = Math.round((d.musicVolume !== undefined ? d.musicVolume : 0.28) * 100);
      const sv = Math.round((d.sfxVolume !== undefined ? d.sfxVolume : 0.35) * 100);
      if ($('opt-music-vol')) $('opt-music-vol').value = mv;
      if ($('opt-music-vol-val')) $('opt-music-vol-val').textContent = `${mv}%`;
      if ($('opt-sfx-vol')) $('opt-sfx-vol').value = sv;
      if ($('opt-sfx-vol-val')) $('opt-sfx-vol-val').textContent = `${sv}%`;
      if ($('opt-floating-text')) $('opt-floating-text').checked = d.showFloatingText !== false;
      if ($('opt-screen-shake')) $('opt-screen-shake').checked = d.screenShake !== false;
      if ($('opt-auto-wave')) $('opt-auto-wave').checked = !!d.autoWave;
      if ($('opt-save-feedback')) $('opt-save-feedback').classList.add('hidden');
      $('modal-settings').classList.remove('hidden');
    }

    function showSaveFeedback(msg, isError = false) {
      const fb = $('opt-save-feedback');
      if (!fb) return;
      fb.textContent = msg;
      fb.classList.remove('hidden', 'error', 'success');
      fb.classList.add(isError ? 'error' : 'success');
    }

    /* ==================== CONFIRMAÇÃO AO SAIR / REINICIAR PARTIDA ATIVA ==================== */
    function confirmIfBattleActive(title, desc, onConfirm) {
      if (!engine.stage || engine.waveIndex <= 0 || engine.gameOver) {
        onConfirm();
        return;
      }
      confirmWasPaused = engine.paused;
      if (!engine.paused) {
        engine.paused = true;
        renderBattleUI();
      }
      pendingConfirmCallback = onConfirm;
      $('confirm-action-title').textContent = title;
      $('confirm-action-desc').textContent = desc;
      $('modal-confirm-action').classList.remove('hidden');
    }

    function closeConfirmAction(resumeIfNeeded = true) {
      $('modal-confirm-action').classList.add('hidden');
      pendingConfirmCallback = null;
      if (resumeIfNeeded && !confirmWasPaused && screens.game.classList.contains('active') && !engine.gameOver) {
        engine.paused = false;
        renderBattleUI();
      }
    }

    /* ==================== EVENTOS DO CANVAS (MOUSE + PAN/PINCH-ZOOM MOBILE) ==================== */
    const activeTouchPointers = new Map();
    let touchGesture = {
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
      isPanning: false,
      wasPinching: false,
      pinchDist: 0,
      pinchMidX: 0,
      pinchMidY: 0
    };
    let mousePan = {
      down: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      dragged: false,
      suppressClickUntil: 0
    };

    function getCanvasLocalCoords(evt) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { lx: -1, ly: -1, rect };
      const clientX = evt.touches && evt.touches[0] ? evt.touches[0].clientX : evt.clientX;
      const clientY = evt.touches && evt.touches[0] ? evt.touches[0].clientY : evt.clientY;
      return {
        lx: clientX - rect.left,
        ly: clientY - rect.top,
        rect
      };
    }

    function getCanvasCoords(evt) {
      const { lx, ly, rect } = getCanvasLocalCoords(evt);
      if (!rect.width || !rect.height) return { x: -1, y: -1 };
      return engine.renderer.screenToWorld(lx, ly);
    }

    function clampWorldPt(pt) {
      return {
        x: Math.max(0, Math.min(engine.renderer.width, pt.x)),
        y: Math.max(0, Math.min(engine.renderer.height, pt.y))
      };
    }

    function isInsideWorld(pt) {
      return pt.x >= 0 && pt.x <= engine.renderer.width && pt.y >= 0 && pt.y <= engine.renderer.height;
    }

    function getTwoTouchMetrics() {
      const pts = Array.from(activeTouchPointers.values());
      if (pts.length < 2) return null;
      const a = pts[0];
      const b = pts[1];
      return {
        dist: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)),
        midX: (a.x + b.x) * 0.5,
        midY: (a.y + b.y) * 0.5
      };
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        lastTouchPointerTime = Date.now();
        activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }

        if (activeTouchPointers.size === 2) {
          const m = getTwoTouchMetrics();
          touchGesture.wasPinching = true;
          touchGesture.isPanning = false;
          touchDraggingPreview = false;
          touchGesture.pinchDist = m.dist;
          touchGesture.pinchMidX = m.midX;
          touchGesture.pinchMidY = m.midY;
          e.preventDefault();
          return;
        }

        if (activeTouchPointers.size === 1) {
          const pt = getCanvasCoords(e);
          const worldPt = clampWorldPt(pt);
          engine.mouse.x = worldPt.x;
          engine.mouse.y = worldPt.y;
          touchGesture.startX = e.clientX;
          touchGesture.startY = e.clientY;
          touchGesture.lastX = e.clientX;
          touchGesture.lastY = e.clientY;
          touchGesture.moved = false;
          touchGesture.isPanning = false;
          touchGesture.wasPinching = false;

          if (engine.isInInteractivePlacementMode() && isInsideWorld(pt)) {
            // Se já houver prévia e o toque for longe dela enquanto o mapa pode ser arrastado, permite arrastar o mapa
            const tp = engine.touchPreview;
            const farFromPreview =
              tp &&
              engine.renderer.canPanCamera() &&
              Math.hypot(pt.x - tp.x, pt.y - tp.y) * engine.renderer.camera.scale > 76;
            if (!farFromPreview) {
              touchDraggingPreview = true;
              engine.setTouchPreview(worldPt.x, worldPt.y);
            } else {
              touchDraggingPreview = false;
            }
          } else {
            touchDraggingPreview = false;
          }
          e.preventDefault();
        }
        return;
      }

      if (e.pointerType === 'mouse' && e.button === 0 && engine.renderer.canPanCamera()) {
        mousePan.down = true;
        mousePan.startX = e.clientX;
        mousePan.startY = e.clientY;
        mousePan.lastX = e.clientX;
        mousePan.lastY = e.clientY;
        mousePan.dragged = false;
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }

      const pt = getCanvasCoords(e);
      if (!isInsideWorld(pt)) return;
      engine.mouse.x = pt.x;
      engine.mouse.y = pt.y;
    });

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        if (!activeTouchPointers.has(e.pointerId)) return;
        activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        // Pinch-to-Zoom + Pan com 2 dedos
        if (activeTouchPointers.size >= 2) {
          const m = getTwoTouchMetrics();
          if (m && touchGesture.pinchDist > 0) {
            const rect = canvas.getBoundingClientRect();
            const panDx = m.midX - touchGesture.pinchMidX;
            const panDy = m.midY - touchGesture.pinchMidY;
            engine.renderer.panByScreenDelta(panDx, panDy);
            const factor = m.dist / touchGesture.pinchDist;
            if (Math.abs(factor - 1) > 0.004) {
              engine.renderer.zoomAtScreenPoint(factor, m.midX - rect.left, m.midY - rect.top);
            }
            touchGesture.pinchDist = m.dist;
            touchGesture.pinchMidX = m.midX;
            touchGesture.pinchMidY = m.midY;
            touchGesture.wasPinching = true;
            syncCameraButtonUI();
          }
          e.preventDefault();
          return;
        }

        // Arrasto com 1 dedo (prévia de torre ou pan suave do mapa)
        const dx = e.clientX - touchGesture.lastX;
        const dy = e.clientY - touchGesture.lastY;
        const totalMove = Math.hypot(e.clientX - touchGesture.startX, e.clientY - touchGesture.startY);
        touchGesture.lastX = e.clientX;
        touchGesture.lastY = e.clientY;

        if (totalMove > 7) touchGesture.moved = true;

        if (touchDraggingPreview && engine.isInInteractivePlacementMode()) {
          const pt = clampWorldPt(getCanvasCoords(e));
          engine.mouse.x = pt.x;
          engine.mouse.y = pt.y;
          engine.mouse.inside = true;
          engine.setTouchPreview(pt.x, pt.y);
        } else if (touchGesture.moved && engine.renderer.canPanCamera()) {
          touchGesture.isPanning = true;
          engine.renderer.panByScreenDelta(dx, dy);
        }
        e.preventDefault();
        return;
      }

      if (e.pointerType === 'mouse' && mousePan.down) {
        const dx = e.clientX - mousePan.lastX;
        const dy = e.clientY - mousePan.lastY;
        const totalMove = Math.hypot(e.clientX - mousePan.startX, e.clientY - mousePan.startY);
        mousePan.lastX = e.clientX;
        mousePan.lastY = e.clientY;
        if (totalMove > 6 && engine.renderer.canPanCamera()) {
          mousePan.dragged = true;
          engine.renderer.panByScreenDelta(dx, dy);
          canvas.style.cursor = 'grabbing';
          return;
        }
      }

      const pt = getCanvasCoords(e);
      engine.mouse.x = pt.x;
      engine.mouse.y = pt.y;
      engine.mouse.inside = isInsideWorld(pt);

      if (e.pointerType === 'mouse') {
        if (!engine.isInInteractivePlacementMode() && (engine.findTowerAt(pt.x, pt.y) || engine.findEnemyAt(pt.x, pt.y))) {
          canvas.style.cursor = 'pointer';
        } else if (engine.renderer.canPanCamera() && !engine.isInInteractivePlacementMode()) {
          canvas.style.cursor = 'grab';
        } else {
          canvas.style.cursor = 'crosshair';
        }
      }
    });

    function finishMousePan(e) {
      if (e.pointerType !== 'mouse' || !mousePan.down) return;
      if (mousePan.dragged) {
        mousePan.suppressClickUntil = Date.now() + 180;
      }
      mousePan.down = false;
      mousePan.dragged = false;
      if (canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    }

    function finishTouchPointer(e, isCancel) {
      if (e.pointerType !== 'touch') {
        finishMousePan(e);
        return;
      }
      lastTouchPointerTime = Date.now();
      const wasSingleCleanTap =
        !isCancel &&
        activeTouchPointers.size === 1 &&
        !touchGesture.wasPinching &&
        !touchGesture.isPanning &&
        !touchGesture.moved;

      activeTouchPointers.delete(e.pointerId);

      if (activeTouchPointers.size === 1) {
        const rem = Array.from(activeTouchPointers.values())[0];
        touchGesture.lastX = rem.x;
        touchGesture.lastY = rem.y;
        touchGesture.startX = rem.x;
        touchGesture.startY = rem.y;
      }

      if (activeTouchPointers.size === 0) {
        if (wasSingleCleanTap) {
          const pt = getCanvasCoords(e);
          if (isInsideWorld(pt)) {
            engine.mouse.x = pt.x;
            engine.mouse.y = pt.y;
            if (engine.isInInteractivePlacementMode()) {
              engine.setTouchPreview(pt.x, pt.y);
            } else {
              engine.handleCanvasClick(pt.x, pt.y);
            }
          }
        }
        touchDraggingPreview = false;
        touchGesture.isPanning = false;
        touchGesture.wasPinching = false;
      }
    }

    canvas.addEventListener('pointerup', (e) => finishTouchPointer(e, false));
    canvas.addEventListener('pointercancel', (e) => finishTouchPointer(e, true));

    canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'touch') {
        engine.mouse.inside = false;
      }
    });

    canvas.addEventListener('wheel', (e) => {
      if (!engine.renderer.camera.isMobile) return;
      e.preventDefault();
      const { lx, ly, rect } = getCanvasLocalCoords(e);
      if (!rect.width || !rect.height) return;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      engine.renderer.zoomAtScreenPoint(factor, lx, ly);
      syncCameraButtonUI();
    }, { passive: false });

    canvas.addEventListener('click', (e) => {
      // Toques e arrastes de câmera já são tratados no ciclo pointerdown/move/up
      if (Date.now() - lastTouchPointerTime < 650) return;
      if (Date.now() < mousePan.suppressClickUntil) return;
      const pt = getCanvasCoords(e);
      if (!isInsideWorld(pt)) return;
      engine.mouse.x = pt.x;
      engine.mouse.y = pt.y;
      engine.handleCanvasClick(pt.x, pt.y);
    });

    let lastViewportOrientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    let lastViewportMobile = isMobileBattleMode();
    function handleViewportChange() {
      if (!screens.game.classList.contains('active')) return;
      const curOrient = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
      const curMobile = isMobileBattleMode();
      syncCameraHudInsets();
      if (curOrient !== lastViewportOrientation || curMobile !== lastViewportMobile) {
        lastViewportOrientation = curOrient;
        lastViewportMobile = curMobile;
        if (curMobile && !isMobileLandscapeMode() && activeMobileTab === 'abilities') {
          setMobileTab('arsenal', !mobileDockCollapsed);
        }
        engine.renderer.resetCamera();
        syncCameraButtonUI();
      } else {
        engine.renderer.syncViewport(false);
      }
    }
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => setTimeout(handleViewportChange, 140));

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      engine.cancelSelection();
    });

    /* ==================== BOTÕES E MODAIS ==================== */
    if ($('btn-title-resume')) {
      $('btn-title-resume').addEventListener('click', () => {
        TD.audio.play('click');
        resumeSavedBattle();
      });
    }
    if ($('btn-open-daily')) {
      $('btn-open-daily').addEventListener('click', () => {
        TD.audio.play('click');
        openDailyModal();
      });
    }
    if ($('btn-result-share-daily')) {
      $('btn-result-share-daily').addEventListener('click', () => {
        if (!lastDailyResultForShare || !TD.formatDailyShareText) return;
        TD.audio.play('click');
        const txt = TD.formatDailyShareText(lastDailyResultForShare.trial, lastDailyResultForShare.res);
        copyTextWithFeedback(txt, $('btn-result-share-daily'), 'Copiar Resumo da Provação');
      });
    }

    $('btn-play').addEventListener('click', () => {
      TD.audio.play('click');
      showScreen('stages');
    });

    $('btn-back-title').addEventListener('click', () => {
      TD.audio.play('click');
      showScreen('title');
    });

    $('btn-title-lore').addEventListener('click', () => { TD.audio.play('click'); openLore('chronicles'); });
    $('btn-stages-lore').addEventListener('click', () => { TD.audio.play('click'); openLore('chronicles'); });
    $('btn-game-lore').addEventListener('click', () => { TD.audio.play('click'); openLore('chronicles'); });

    $('btn-title-codex').addEventListener('click', () => { TD.audio.play('click'); openCodex('towers'); });
    $('btn-stages-codex').addEventListener('click', () => { TD.audio.play('click'); openCodex('towers'); });
    $('btn-game-codex').addEventListener('click', () => { TD.audio.play('click'); openCodex('towers'); });

    $('btn-title-help').addEventListener('click', () => {
      TD.audio.play('click');
      $('modal-help').classList.remove('hidden');
    });

    if ($('btn-title-settings')) $('btn-title-settings').addEventListener('click', () => { TD.audio.play('click'); openSettingsModal(); });
    if ($('btn-stages-settings')) $('btn-stages-settings').addEventListener('click', () => { TD.audio.play('click'); openSettingsModal(); });
    if ($('btn-game-settings')) $('btn-game-settings').addEventListener('click', () => { TD.audio.play('click'); openSettingsModal(); });
    if ($('btn-open-altar')) $('btn-open-altar').addEventListener('click', () => { TD.audio.play('click'); openAltarModal(); });
    if ($('btn-title-achievements')) $('btn-title-achievements').addEventListener('click', () => { TD.audio.play('click'); openAchievementsModal(); });
    if ($('btn-open-achievements')) $('btn-open-achievements').addEventListener('click', () => { TD.audio.play('click'); openAchievementsModal(); });

    if ($('btn-touch-confirm')) {
      $('btn-touch-confirm').addEventListener('click', (e) => {
        e.stopPropagation();
        engine.confirmTouchPreview();
      });
    }
    if ($('btn-touch-cancel')) {
      $('btn-touch-cancel').addEventListener('click', (e) => {
        e.stopPropagation();
        engine.cancelSelection();
      });
    }
    if ($('btn-tutorial-skip')) {
      $('btn-tutorial-skip').addEventListener('click', (e) => {
        e.stopPropagation();
        TD.storage.setTutorialSeen(true);
        TD.audio.play('click');
        renderTutorialTip();
      });
    }
    if ($('btn-set-rally')) {
      $('btn-set-rally').addEventListener('click', () => engine.startRallyTargeting());
    }
    if ($('wave-preview-box')) {
      const toggleWavePop = (e) => {
        if (e.target && e.target.closest && e.target.closest('#wave-preview-popover')) return;
        wavePopoverOpen = !wavePopoverOpen;
        const pop = $('wave-preview-popover');
        if (pop) pop.classList.toggle('hidden', !wavePopoverOpen);
        TD.audio.play('click');
      };
      $('wave-preview-box').addEventListener('click', toggleWavePop);
      $('wave-preview-box').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleWavePop(e);
        }
      });
      if ($('mob-wave-pill')) {
        $('mob-wave-pill').addEventListener('click', (e) => {
          e.stopPropagation();
          toggleWavePop(e);
        });
      }
      document.addEventListener('click', (e) => {
        if (!wavePopoverOpen) return;
        const pop = $('wave-preview-popover');
        const mobPill = $('mob-wave-pill');
        if (
          !$('wave-preview-box').contains(e.target) &&
          !(pop && pop.contains(e.target)) &&
          !(mobPill && mobPill.contains(e.target))
        ) {
          wavePopoverOpen = false;
          if (pop) pop.classList.add('hidden');
        }
      });
    }

    // Controles do modal de Opções & Save
    if ($('opt-music-vol')) {
      $('opt-music-vol').addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        $('opt-music-vol-val').textContent = `${val}%`;
        TD.storage.setMusicVolume(val / 100);
      });
    }
    if ($('opt-sfx-vol')) {
      $('opt-sfx-vol').addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        $('opt-sfx-vol-val').textContent = `${val}%`;
        TD.storage.setSfxVolume(val / 100);
      });
      $('opt-sfx-vol').addEventListener('change', () => TD.audio.play('click'));
    }
    if ($('opt-floating-text')) {
      $('opt-floating-text').addEventListener('change', (e) => {
        TD.storage.setPreference('showFloatingText', e.target.checked);
      });
    }
    if ($('opt-screen-shake')) {
      $('opt-screen-shake').addEventListener('change', (e) => {
        TD.storage.setPreference('screenShake', e.target.checked);
      });
    }
    if ($('opt-auto-wave')) {
      $('opt-auto-wave').addEventListener('change', (e) => {
        TD.storage.setPreference('autoWave', e.target.checked);
        engine.autoWave = e.target.checked;
        renderBattleUI();
      });
    }
    if ($('btn-export-save')) {
      $('btn-export-save').addEventListener('click', () => {
        TD.audio.play('click');
        const code = TD.storage.exportSaveCode();
        const ta = $('opt-save-code');
        if (ta) {
          ta.value = code;
          ta.focus();
          ta.select();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(
            () => showSaveFeedback('Código de save copiado para a área de transferência!'),
            () => showSaveFeedback('Código gerado abaixo — copie manualmente (Ctrl+C).')
          );
        } else {
          showSaveFeedback('Código gerado abaixo — copie manualmente (Ctrl+C).');
        }
      });
    }
    if ($('btn-import-save')) {
      $('btn-import-save').addEventListener('click', () => {
        const ta = $('opt-save-code');
        const res = TD.storage.importSaveCode(ta ? ta.value : '');
        if (res.ok) {
          TD.audio.play('upgrade');
          syncMusicButtons();
          syncAudioControls();
          renderTitleSummary();
          renderStagesGrid();
          openSettingsModal();
          showSaveFeedback('Progresso restaurado com sucesso!');
        } else {
          TD.audio.play('leak');
          showSaveFeedback(res.error || 'Não foi possível importar o código.', true);
        }
      });
    }

    $('btn-reset-save').addEventListener('click', () => {
      TD.audio.play('click');
      const stars = TD.storage.getTotalStars();
      const cleared = TD.storage.getCompletedStagesCount();
      const forged = TD.storage.getTotalBlueprintsCount();
      const kills = TD.storage.data.totalKills || 0;
      const summaryEl = $('reset-save-summary');
      if (summaryEl) {
        summaryEl.innerHTML = `
          <div class="reset-stat-pill"><span>Reinos</span><strong>${cleared} / ${TD.STAGES.length}</strong></div>
          <div class="reset-stat-pill"><span>Graça</span><strong>${stars}</strong></div>
          <div class="reset-stat-pill"><span>Forja</span><strong>${forged} / 30</strong></div>
          <div class="reset-stat-pill"><span>Abates</span><strong>${kills}</strong></div>
        `;
      }
      $('modal-reset-save').classList.remove('hidden');
    });

    $('btn-confirm-reset-save').addEventListener('click', () => {
      TD.audio.play('defeat');
      TD.storage.reset();
      $('modal-reset-save').classList.add('hidden');
      syncMusicButtons();
      syncAudioControls();
      renderStagesGrid();
      renderTitleSummary();
    });

    $('btn-exit-stage').addEventListener('click', () => {
      TD.audio.play('click');
      const hasCp = TD.storage && TD.storage.hasCheckpoint && TD.storage.hasCheckpoint();
      const desc = !engine.waveActive
        ? `Você está no intervalo da Onda ${engine.waveIndex} de ${engine.stage ? engine.stage.name : ''}. Um checkpoint automático será guardado para continuar depois.`
        : hasCp
          ? `A Onda ${engine.waveIndex} está em andamento. Ao sair, você poderá retomar do último checkpoint salvo entre ondas.`
          : `Você está na Onda ${engine.waveIndex} de ${engine.stage ? engine.stage.name : ''}. O progresso desta onda será perdido.`;
      confirmIfBattleActive(
        'Voltar ao Mapa dos Reinos?',
        desc,
        () => {
          if (!engine.waveActive && !engine.gameOver && (engine.waveIndex > 0 || engine.towers.length > 0)) {
            engine.saveBattleCheckpoint();
          }
          showScreen('stages');
        }
      );
    });

    $('btn-speed').addEventListener('click', () => engine.cycleSpeed());
    $('btn-pause').addEventListener('click', () => engine.togglePause());
    $('btn-resume-overlay').addEventListener('click', () => engine.togglePause());
    if ($('btn-music')) $('btn-music').addEventListener('click', () => toggleMusicPlayback());
    if ($('btn-stages-music')) $('btn-stages-music').addEventListener('click', () => toggleMusicPlayback());

    $('btn-mute').addEventListener('click', () => {
      const muted = TD.audio.toggleMute();
      TD.storage.setMuted(muted);
      $('btn-mute').innerHTML = muted ? ico('mute') : ico('volume');
    });

    $('btn-restart-stage').addEventListener('click', () => {
      if (!engine.stage) return;
      TD.audio.play('click');
      confirmIfBattleActive(
        engine.dailyTrial ? 'Reiniciar a Provação Diária?' : 'Reiniciar esta Província?',
        `Todas as torres erguidas e o avanço até a Onda ${engine.waveIndex} serão reiniciados.`,
        () => {
          if (engine.dailyTrial) startDailyTrial(engine.dailyTrial);
          else startStage(engine.stage.id, false);
        }
      );
    });

    if ($('btn-confirm-action-yes')) {
      $('btn-confirm-action-yes').addEventListener('click', () => {
        const cb = pendingConfirmCallback;
        closeConfirmAction(false);
        if (cb) cb();
      });
    }

    if ($('btn-auto-wave')) {
      $('btn-auto-wave').addEventListener('click', () => engine.toggleAutoWave());
    }

    if ($('btn-close-enemy-inspect')) {
      $('btn-close-enemy-inspect').addEventListener('click', () => {
        engine.selectedEnemy = null;
        lastInspectedEnemyId = null;
        $('enemy-inspect-card').classList.add('hidden');
      });
    }

    if ($('btn-camera-mode')) {
      $('btn-camera-mode').addEventListener('click', () => {
        TD.audio.play('click');
        engine.renderer.toggleCameraViewMode();
        syncCameraButtonUI();
      });
    }

    // Navegação do Dock Móvel (TORRES / ENCANT. / INSP. + recolher)
    if ($('btn-mobile-dock-toggle')) $('btn-mobile-dock-toggle').addEventListener('click', () => toggleMobileDockCollapse());
    document.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        TD.audio.play('click');
        const targetTab = btn.dataset.mobileTabBtn;
        // Tocar novamente em INSP. fecha a gaveta flutuante e volta ao Arsenal
        if (targetTab === 'inspector' && activeMobileTab === 'inspector' && !mobileDockCollapsed) {
          setMobileTab('arsenal', true);
          return;
        }
        setMobileTab(targetTab, true);
      });
    });

    $('btn-next-wave').addEventListener('click', () => engine.callNextWave());
    $('btn-close-inspector').addEventListener('click', () => engine.cancelSelection());
    if ($('btn-close-forge')) $('btn-close-forge').addEventListener('click', () => engine.cancelSelection());
    $('btn-cancel-target').addEventListener('click', () => engine.cancelSelection());
    $('btn-sell-tower').addEventListener('click', () => engine.sellSelectedTower());

    document.querySelectorAll('#insp-target-btns .target-btn').forEach((btn) => {
      btn.addEventListener('click', () => engine.setTowerTargetMode(btn.dataset.mode));
    });

    $('btn-result-next').addEventListener('click', () => {
      if (engine.stage && engine.stage.id < TD.STAGES.length) {
        startStage(engine.stage.id + 1, false);
      }
    });

    $('btn-result-endless').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      engine.continueEndless();
    });

    $('btn-result-retry').addEventListener('click', () => {
      if (engine.dailyTrial) startDailyTrial(engine.dailyTrial);
      else if (engine.stage) startStage(engine.stage.id, false);
    });

    $('btn-result-map').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      showScreen('stages');
    });

    document.querySelectorAll('.codex-tab:not(.lore-tab)').forEach((btn) => {
      btn.addEventListener('click', () => {
        TD.audio.play('click');
        activeCodexTab = btn.dataset.tab;
        document.querySelectorAll('.codex-tab:not(.lore-tab)').forEach((b) => b.classList.toggle('active', b === btn));
        renderCodexBody();
      });
    });

    document.querySelectorAll('.lore-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        TD.audio.play('click');
        activeLoreTab = btn.dataset.loreTab;
        document.querySelectorAll('.lore-tab').forEach((b) => b.classList.toggle('active', b === btn));
        renderLoreBody();
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.dataset.closeModal === 'modal-confirm-action') {
          closeConfirmAction(true);
        } else {
          $(el.dataset.closeModal).classList.add('hidden');
        }
      });
    });

    /* ==================== ATALHOS DE TECLADO ==================== */
    document.addEventListener('keydown', (e) => {
      const tagName = (e.target && e.target.tagName) || '';
      const isTyping = tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';

      if (e.key === 'Escape') {
        if ($('modal-confirm-action') && !$('modal-confirm-action').classList.contains('hidden')) {
          closeConfirmAction(true);
          return;
        }
        if ($('modal-reset-save') && !$('modal-reset-save').classList.contains('hidden')) {
          $('modal-reset-save').classList.add('hidden');
          return;
        }
        if ($('modal-altar') && !$('modal-altar').classList.contains('hidden')) {
          $('modal-altar').classList.add('hidden');
          return;
        }
        if ($('modal-settings') && !$('modal-settings').classList.contains('hidden')) {
          $('modal-settings').classList.add('hidden');
          return;
        }
        if ($('modal-achievements') && !$('modal-achievements').classList.contains('hidden')) {
          $('modal-achievements').classList.add('hidden');
          return;
        }
        if ($('modal-daily') && !$('modal-daily').classList.contains('hidden')) {
          $('modal-daily').classList.add('hidden');
          return;
        }
        if (wavePopoverOpen) {
          wavePopoverOpen = false;
          if ($('wave-preview-popover')) $('wave-preview-popover').classList.add('hidden');
          return;
        }
        if (
          !$('modal-codex').classList.contains('hidden') ||
          !$('modal-help').classList.contains('hidden') ||
          !$('modal-lore').classList.contains('hidden')
        ) {
          $('modal-codex').classList.add('hidden');
          $('modal-help').classList.add('hidden');
          $('modal-lore').classList.add('hidden');
          return;
        }
      }
      if (isTyping) return;
      if (!screens.game.classList.contains('active')) return;
      if (isAnyModalOpen()) return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key, 10) - 1;
        if (TD.TOWER_ORDER[idx]) engine.selectTowerToPlace(TD.TOWER_ORDER[idx]);
      } else if (e.key === 'q' || e.key === 'Q') {
        engine.triggerAbility('meteors');
      } else if (e.key === 'w' || e.key === 'W') {
        engine.triggerAbility('blizzard');
      } else if (e.key === 'e' || e.key === 'E') {
        engine.triggerAbility('golden_vow');
      } else if (e.key === 'r' || e.key === 'R') {
        engine.triggerAbility('estus_grace');
      } else if ((e.key === 'u' || e.key === 'U') && engine.selectedTower) {
        const t = engine.selectedTower;
        if (t.level === 2) engine.upgradeSelectedTower('A');
        else engine.upgradeSelectedTower();
      } else if ((e.key === 'i' || e.key === 'I') && engine.selectedTower && engine.selectedTower.level === 2) {
        engine.upgradeSelectedTower('B');
      } else if ((e.key === 'p' || e.key === 'P') && engine.selectedTower && engine.selectedTower.type === 'shrine') {
        engine.startRallyTargeting(engine.selectedTower);
      } else if ((e.key === 't' || e.key === 'T') && engine.selectedTower) {
        const modes = ['first', 'strong', 'last', 'close'];
        const cur = modes.indexOf(engine.selectedTower.targetMode);
        engine.setTowerTargetMode(modes[(cur + 1) % modes.length]);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && engine.selectedTower) {
        e.preventDefault();
        engine.sellSelectedTower();
      } else if (e.key === ' ') {
        e.preventDefault();
        engine.togglePause();
      } else if (e.key === 'f' || e.key === 'F') {
        engine.cycleSpeed();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMusicPlayback();
      } else if (e.key === 'Enter') {
        engine.callNextWave();
      } else if (e.key === 'Escape') {
        engine.cancelSelection();
      }
    });

    // Inicializa tela de título
    renderTitleSummary();
    syncMusicButtons();
    syncAudioControls();
    startTitleAtmosphere();
  });
})(window);
