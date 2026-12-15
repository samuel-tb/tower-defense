/* ==========================================================================
   art.js — Biblioteca de Arte 2.5D Dark Fantasy / Soulsborne (Canvas)
   Cenários 2.5D, 6 Torres Evolutivas (A/B + Nv.4), 10 Monstros e 10 Bosses
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});
  const art = (TD.art = {});

  /* ==================== SPRITES PINTADOS & SPRITE SHEETS ANIMADOS (2D REALISTA) ==================== */
  const SPRITE_CONFIG = {
    // 10 Inimigos Regulares / Elite
    hollow:        { size: 50, shadowRx: 14, shadowRy: 6.5, frames: 4, strideScale: 1.05 },
    hound:         { size: 50, shadowRx: 17, shadowRy: 6.5, frames: 4, strideScale: 1.25 },
    skeleton:      { size: 48, shadowRx: 14, shadowRy: 6.5, frames: 8, strideScale: 1.0 },
    knight:        { size: 54, shadowRx: 16, shadowRy: 7.5, frames: 8, strideScale: 0.92 },
    gargoyle:      { size: 60, shadowRx: 17, shadowRy: 7.0, frames: 8, wings: true, cycleSpeed: 6.2 },
    cleric:        { size: 52, shadowRx: 15, shadowRy: 7.0, frames: 8, strideScale: 0.92 },
    troll:         { size: 66, shadowRx: 21, shadowRy: 9.5, frames: 8, strideScale: 0.78 },
    assassin:      { size: 50, shadowRx: 14, shadowRy: 6.2, frames: 8, strideScale: 1.15 },
    necromancer:   { size: 54, shadowRx: 14, shadowRy: 6.5, frames: 8, float: true, cycleSpeed: 4.0 },
    crucible:      { size: 60, shadowRx: 18, shadowRy: 8.5, frames: 8, strideScale: 0.85 },
    // 2 Cavaleiros Espectrais (Santuário da Graça)
    summon_spirit: { size: 48, shadowRx: 13, shadowRy: 6.0, frames: 8 },
    summon_elite:  { size: 54, shadowRx: 15, shadowRy: 6.8, frames: 8 },
    // 11 Bosses Exclusivos
    boss_executioner:    { size: 80, shadowRx: 25, shadowRy: 11,   frames: 8, strideScale: 0.72 },
    boss_ent:            { size: 86, shadowRx: 27, shadowRy: 12,   frames: 8, strideScale: 0.68 },
    boss_leech:          { size: 84, shadowRx: 27, shadowRy: 12,   frames: 8, strideScale: 0.70 },
    boss_wolnir:         { size: 86, shadowRx: 26, shadowRy: 11.5, frames: 8, strideScale: 0.74 },
    boss_godrick:        { size: 88, shadowRx: 28, shadowRy: 12,   frames: 8, strideScale: 0.72 },
    boss_sulyvahn:       { size: 84, shadowRx: 24, shadowRy: 10.5, frames: 8, strideScale: 0.80 },
    boss_rennala:        { size: 84, shadowRx: 22, shadowRy: 9.5,  frames: 8, float: true, cycleSpeed: 3.4 },
    boss_rykard:         { size: 92, shadowRx: 30, shadowRy: 13,   frames: 8, serpent: true, strideScale: 0.78 },
    boss_placidusax:     { size: 100, shadowRx: 32, shadowRy: 13,  frames: 8, wings: true, cycleSpeed: 5.0 },
    boss_radagon:        { size: 88, shadowRx: 25, shadowRy: 11,   frames: 8, strideScale: 0.78 },
    boss_soul_of_cinder: { size: 92, shadowRx: 26, shadowRy: 11.5, frames: 8, strideScale: 0.78 },
    boss_abyss_titan:    { size: 120, shadowRx: 34, shadowRy: 14,  frames: 8, strideScale: 1.55 }
  };

  /* ==================== SPRITES PINTADOS DE TORRES, PROPS & FUNDOS 2.5D ==================== */
  const TOWER_SPRITE_KEYS = [
    'crossbow_base', 'crossbow_A', 'crossbow_B',
    'mortar_base', 'mortar_A', 'mortar_B',
    'ballista_base', 'ballista_A', 'ballista_B',
    'frost_base', 'frost_A', 'frost_B',
    'arcane_base', 'arcane_A', 'arcane_B',
    'shrine_base', 'shrine_A', 'shrine_B'
  ];
  const TOWER_NATIVE_FACING = { mortar_base: -1 };
  const PROP_SPRITE_KEYS = [
    'house', 'castleTower', 'tree', 'deadTree', 'erdtree',
    'pillar', 'crystal', 'floatingRock', 'sarcophagus', 'grave',
    'ruinStone', 'banner', 'lampPost', 'torch', 'bonfire'
  ];
  const STAGE_BG_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const TOWER_SPRITE_CACHE = {};
  const TOWER_LISTENERS = {};
  const PROP_SPRITE_CACHE = {};
  const BG_SPRITE_CACHE = {};
  const BG_LISTENERS = {};
  const TOWER_SPRITE_SET = new Set(TOWER_SPRITE_KEYS);
  const PROP_SPRITE_SET = new Set(PROP_SPRITE_KEYS);
  const STAGE_BG_SET = new Set(STAGE_BG_IDS);

  function ensureTowerSprite(key) {
    if (typeof Image === 'undefined' || !TOWER_SPRITE_SET.has(key)) return null;
    if (TOWER_SPRITE_CACHE[key]) return TOWER_SPRITE_CACHE[key];
    const entry = { img: new Image(), loaded: false, failed: false };
    TOWER_SPRITE_CACHE[key] = entry;
    entry.img.onload = () => {
      entry.loaded = true;
      const cbs = TOWER_LISTENERS[key];
      if (cbs && cbs.length) {
        delete TOWER_LISTENERS[key];
        for (const fn of cbs) { try { fn(); } catch (_) {} }
      }
    };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.decoding = 'async';
    entry.img.src = `assets/sprites/towers/${key}.webp`;
    return entry;
  }

  function ensurePropSprite(key) {
    if (typeof Image === 'undefined' || !PROP_SPRITE_SET.has(key)) return null;
    if (PROP_SPRITE_CACHE[key]) return PROP_SPRITE_CACHE[key];
    const entry = { img: new Image(), loaded: false, failed: false };
    PROP_SPRITE_CACHE[key] = entry;
    entry.img.onload = () => { entry.loaded = true; };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.decoding = 'async';
    entry.img.src = `assets/sprites/props/${key}.webp`;
    return entry;
  }

  function ensureStageBackground(sid) {
    const numId = Number(sid);
    if (typeof Image === 'undefined' || !STAGE_BG_SET.has(numId)) return null;
    if (BG_SPRITE_CACHE[numId]) return BG_SPRITE_CACHE[numId];
    const entry = { img: new Image(), loaded: false, failed: false };
    BG_SPRITE_CACHE[numId] = entry;
    entry.img.onload = () => {
      entry.loaded = true;
      const cbs = BG_LISTENERS[numId];
      if (cbs && cbs.length) {
        delete BG_LISTENERS[numId];
        for (const fn of cbs) { try { fn(); } catch (_) {} }
      }
    };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.decoding = 'async';
    entry.img.src = `assets/backgrounds/stage_${numId}.webp`;
    return entry;
  }

  function getTowerSpriteKey(type, branch) {
    return `${type}_${branch === 'A' || branch === 'B' ? branch : 'base'}`;
  }

  function getLoadedTowerSprite(type, branch) {
    const key = getTowerSpriteKey(type, branch);
    const entry = ensureTowerSprite(key);
    if (entry && entry.loaded && !entry.failed && entry.img.naturalWidth > 0) return entry.img;
    return null;
  }

  art.onTowerSpriteLoaded = function (type, branch, cb) {
    const key = getTowerSpriteKey(type, branch);
    if (getLoadedTowerSprite(type, branch)) { cb(); return; }
    ensureTowerSprite(key);
    if (!TOWER_LISTENERS[key]) TOWER_LISTENERS[key] = [];
    TOWER_LISTENERS[key].push(cb);
  };

  art.getPropSprite = function (propType) {
    const entry = ensurePropSprite(propType);
    if (entry && entry.loaded && !entry.failed && entry.img.naturalWidth > 0) return entry.img;
    return null;
  };

  art.getStageBackground = function (stageId) {
    const entry = ensureStageBackground(stageId);
    if (entry && entry.loaded && !entry.failed && entry.img.naturalWidth > 0) return entry.img;
    return null;
  };

  art.onBackgroundLoaded = function (stageId, cb) {
    if (art.getStageBackground(stageId)) { cb(); return; }
    const numId = Number(stageId);
    ensureStageBackground(numId);
    if (!BG_LISTENERS[numId]) BG_LISTENERS[numId] = [];
    BG_LISTENERS[numId].push(cb);
  };

  const SPRITE_CACHE = {};
  const SHEET_CACHE = {};
  const SPRITE_LISTENERS = {};
  let hitFlashCanvas = null;
  let hitFlashCtx = null;

  function ensurePortraitSprite(id) {
    if (typeof Image === 'undefined' || !SPRITE_CONFIG[id]) return null;
    if (SPRITE_CACHE[id]) return SPRITE_CACHE[id];
    const entry = { img: new Image(), loaded: false, failed: false };
    SPRITE_CACHE[id] = entry;
    entry.img.onload = () => {
      entry.loaded = true;
      const cbs = SPRITE_LISTENERS[id];
      if (cbs && cbs.length) {
        delete SPRITE_LISTENERS[id];
        for (const fn of cbs) {
          try { fn(); } catch (_) {}
        }
      }
    };
    entry.img.onerror = () => {
      entry.failed = true;
    };
    entry.img.decoding = 'async';
    entry.img.src = `assets/sprites/portraits/${id}.webp`;
    return entry;
  }

  function ensureSheetSprite(id) {
    const cfg = SPRITE_CONFIG[id];
    if (typeof Image === 'undefined' || !cfg || !(cfg.frames > 1)) return null;
    if (SHEET_CACHE[id]) return SHEET_CACHE[id];
    const sh = { img: new Image(), loaded: false, failed: false, frames: cfg.frames };
    SHEET_CACHE[id] = sh;
    sh.img.onload = () => {
      sh.loaded = true;
      if (sh.img.naturalHeight > 0) {
        const detected = Math.round(sh.img.naturalWidth / sh.img.naturalHeight);
        if (detected >= 2) sh.frames = detected;
      }
    };
    sh.img.onerror = () => {
      sh.failed = true;
    };
    sh.img.decoding = 'async';
    sh.img.src = `assets/sprites/sheets/${id}.webp`;
    return sh;
  }

  /* Carregamento sob demanda apenas dos recursos usados na fase atual */
  art.preloadStageAssets = function (stage) {
    if (!stage || typeof Image === 'undefined') return;
    ensureStageBackground(stage.bgStageId || stage.id);
    for (const k of ['crossbow_base', 'mortar_base', 'ballista_base', 'frost_base', 'arcane_base', 'shrine_base']) {
      ensureTowerSprite(k);
    }
    ensureSheetSprite('summon_spirit');
    ensureSheetSprite('summon_elite');
    if (Array.isArray(stage.props)) {
      for (const p of stage.props) {
        if (p && p.type) ensurePropSprite(p.type);
      }
    }
    const enemyIds = new Set();
    if (stage.bossId) enemyIds.add(stage.bossId);
    if (Array.isArray(stage.waves)) {
      for (const wave of stage.waves) {
        for (const g of wave) {
          if (g && g.id) enemyIds.add(g.id);
        }
      }
    }
    // Inimigos que podem ser invocados por necromantes / bosses
    enemyIds.add('skeleton');
    for (const id of enemyIds) {
      ensurePortraitSprite(id);
      ensureSheetSprite(id);
    }
  };

  function getLoadedSprite(id) {
    const entry = ensurePortraitSprite(id);
    if (entry && entry.loaded && !entry.failed && entry.img.naturalWidth > 0) {
      return entry.img;
    }
    return null;
  }

  function getLoadedSheet(id) {
    const sh = ensureSheetSprite(id);
    if (sh && sh.loaded && !sh.failed && sh.img.naturalWidth > 0 && sh.img.naturalHeight > 0) {
      return sh;
    }
    return null;
  }

  art.hasSprite = function (id) {
    return !!getLoadedSprite(id);
  };

  art.hasSpriteSheet = function (id) {
    return !!getLoadedSheet(id);
  };

  art.onSpriteLoaded = function (id, cb) {
    if (getLoadedSprite(id)) {
      cb();
      return;
    }
    ensurePortraitSprite(id);
    if (!SPRITE_LISTENERS[id]) SPRITE_LISTENERS[id] = [];
    SPRITE_LISTENERS[id].push(cb);
  };

  // Posição vertical exata da sola dos pés (fração da altura do quadro) em cada sprite sheet terrestre.
  // Mantém os pés travados ao plano do solo em todos os quadros da caminhada (elimina flutuação visual).
  const SHEET_FOOT_Y = {
    hollow:              [0.934, 0.938, 0.934, 0.938],
    hound:               [0.896, 0.918, 0.892, 0.910],
    skeleton:            [0.992, 0.969, 0.953, 0.934, 0.938, 0.895, 0.910, 0.930],
    knight:              [0.965, 0.945, 0.938, 0.934, 0.941, 0.895, 0.914, 0.941],
    cleric:              [0.957, 0.934, 0.922, 0.934, 0.957, 0.922, 0.910, 0.922],
    troll:               [0.977, 0.957, 0.941, 0.938, 0.949, 0.906, 0.910, 0.926],
    assassin:            [0.977, 0.961, 0.949, 0.930, 0.934, 0.887, 0.898, 0.914],
    crucible:            [0.953, 0.941, 0.938, 0.934, 0.941, 0.910, 0.906, 0.918],
    summon_spirit:       [0.957, 0.945, 0.938, 0.934, 0.938, 0.926, 0.898, 0.910],
    summon_elite:        [0.961, 0.949, 0.941, 0.934, 0.945, 0.941, 0.918, 0.914],
    boss_executioner:    [0.997, 0.978, 0.956, 0.938, 0.944, 0.909, 0.916, 0.934],
    boss_ent:            [0.997, 0.984, 0.962, 0.938, 0.944, 0.922, 0.931, 0.947],
    boss_leech:          [0.975, 0.956, 0.938, 0.934, 0.944, 0.906, 0.912, 0.928],
    boss_wolnir:         [0.981, 0.962, 0.950, 0.934, 0.953, 0.931, 0.925, 0.941],
    boss_godrick:        [0.972, 0.956, 0.944, 0.934, 0.953, 0.931, 0.919, 0.925],
    boss_sulyvahn:       [0.959, 0.947, 0.941, 0.934, 0.938, 0.906, 0.912, 0.925],
    boss_rykard:         [0.938, 0.956, 0.966, 0.969, 0.959, 0.944, 0.931, 0.928],
    boss_radagon:        [0.956, 0.928, 0.916, 0.912, 0.944, 0.934, 0.938, 0.944],
    boss_soul_of_cinder: [0.956, 0.944, 0.938, 0.934, 0.941, 0.897, 0.903, 0.916],
    boss_abyss_titan:    [0.956, 0.944, 0.938, 0.934, 0.941, 0.900, 0.903, 0.916]
  };

  function getGroundedAnchorY(id, frameIdx, frameCount) {
    if (frameIdx >= 0 && frameCount > 1) {
      const table = SHEET_FOOT_Y[id];
      if (table && table.length > 0) {
        return table[frameIdx % table.length];
      }
    }
    return id === 'boss_abyss_titan' ? 0.944 : 0.949;
  }

  function drawPaintedSprite(ctx, img, size, hitFlash, flashColor, frameIdx = -1, frameCount = 1, anchorY = 0.94, groundOffsetY = 0) {
    const dx = -size * 0.5;
    const dy = -size * anchorY + groundOffsetY;

    const useSheet = frameIdx >= 0 && frameCount > 1;
    const fw = useSheet ? img.naturalWidth / frameCount : img.naturalWidth;
    const fh = img.naturalHeight;
    const sx = useSheet ? (frameIdx % frameCount) * fw : 0;

    if (hitFlash > 0.05 && typeof document !== 'undefined') {
      const bufSize = Math.max(96, Math.min(256, Math.ceil(size * 2)));
      if (!hitFlashCanvas) {
        hitFlashCanvas = document.createElement('canvas');
        hitFlashCtx = hitFlashCanvas.getContext('2d');
      }
      if (hitFlashCanvas.width !== bufSize || hitFlashCanvas.height !== bufSize) {
        hitFlashCanvas.width = bufSize;
        hitFlashCanvas.height = bufSize;
      }
      hitFlashCtx.clearRect(0, 0, bufSize, bufSize);
      hitFlashCtx.globalCompositeOperation = 'source-over';
      hitFlashCtx.drawImage(img, sx, 0, fw, fh, 0, 0, bufSize, bufSize);
      hitFlashCtx.globalCompositeOperation = 'source-atop';
      hitFlashCtx.fillStyle = flashColor || `rgba(255, 240, 215, ${Math.min(0.75, hitFlash * 0.65)})`;
      hitFlashCtx.fillRect(0, 0, bufSize, bufSize);
      hitFlashCtx.globalCompositeOperation = 'source-over';
      ctx.drawImage(hitFlashCanvas, dx, dy, size, size);
      return;
    }

    ctx.drawImage(img, sx, 0, fw, fh, dx, dy, size, size);
  }

  /* ==================== UTILITÁRIOS DE DESENHO 2.5D ==================== */
  function shadeHex(hex, pct) {
    if (!hex || hex[0] !== '#') return hex || '#888';
    const num = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + pct));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + pct));
    const b = Math.min(255, Math.max(0, (num & 255) + pct));
    return `rgb(${r},${g},${b})`;
  }

  function drawCylinder25D(ctx, x, y, rx, ry, height, topCol, sideCol, darkCol, strokeCol) {
    // Corpo lateral com gradiente 3D
    const grad = ctx.createLinearGradient(x - rx, y, x + rx, y);
    grad.addColorStop(0, darkCol);
    grad.addColorStop(0.35, sideCol);
    grad.addColorStop(0.75, darkCol);
    grad.addColorStop(1, '#09080c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(x - rx, y - height);
    ctx.ellipse(x, y - height, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Face superior iluminada
    const topGrad = ctx.createRadialGradient(x - rx * 0.25, y - height - ry * 0.2, 2, x, y - height, rx * 1.1);
    topGrad.addColorStop(0, topCol);
    topGrad.addColorStop(1, sideCol);
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.ellipse(x, y - height, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  function drawSoftShadow(ctx, x, y, rx, ry, alpha = 0.56) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.25, ry / Math.max(1, rx)));
    const g = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
    g.addColorStop(0, `rgba(4, 3, 6, ${alpha})`);
    g.addColorStop(0.65, `rgba(4, 3, 6, ${alpha * 0.62})`);
    g.addColorStop(1, 'rgba(4, 3, 6, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  art.drawSoftShadow = drawSoftShadow;

  function drawOctagonPedestal(ctx, r, height, topCol, sideCol, trimCol) {
    // Sombra projetada realista com penumbra + oclusão ambiental na base
    drawSoftShadow(ctx, 6, 8, r * 1.38, r * 0.84, 0.62);
    drawSoftShadow(ctx, 0, 4, r * 1.12, r * 0.68, 0.45);

    // Base de pedra escalonada gótica
    drawCylinder25D(ctx, 0, 4, r * 1.08, r * 0.68, 6.5, sideCol, '#25212a', '#121017', '#08070b');
    // Corpo principal do pedestal
    drawCylinder25D(ctx, 0, -2, r * 0.88, r * 0.56, height, topCol, sideCol, '#16131c', '#0b090e');

    // Alvenaria esculpida + junta horizontal + rim-light à esquerda
    ctx.strokeStyle = 'rgba(0,0,0,0.52)';
    ctx.lineWidth = 1.05;
    for (let i = -2; i <= 2; i++) {
      const lx = i * (r * 0.34);
      const curveY = Math.sqrt(Math.max(0, 1 - (lx / (r * 0.88)) ** 2)) * (r * 0.52);
      ctx.beginPath();
      ctx.moveTo(lx, -2 + curveY);
      ctx.lineTo(lx, -2 - height + curveY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, -2 - height * 0.48, r * 0.88, r * 0.54, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Brilho especular de luz direcional (topo-esquerda)
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.2)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -2 - height, r * 0.86, r * 0.54, 0, Math.PI * 0.95, Math.PI * 1.75);
    ctx.stroke();

    // Aro metálico dourado/temático chanfrado no topo
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -2 - height, r * 0.86, r * 0.54, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  /* ========================================================================
     1. PROPS 2.5D DO CENÁRIO (Casas, Torres de Castelo, Árvores, Cristais...)
     ======================================================================== */
  art.GROUND_PROPS = new Set(['swampPool', 'lavaPool']);

  art.drawGroundProp = function (ctx, prop, nowSec) {
    const { x, y, r, type } = prop;
    ctx.save();
    ctx.translate(x, y);

    if (type === 'swampPool') {
      // Borda afundada de lama escura
      ctx.fillStyle = '#180a12';
      ctx.beginPath();
      ctx.ellipse(0, 2, r * 1.08, r * 0.78, 0.12, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-r * 0.15, -r * 0.1, 4, 0, 0, r);
      g.addColorStop(0, '#be185d');
      g.addColorStop(0.55, '#6b1239');
      g.addColorStop(0.88, '#380b21');
      g.addColorStop(1, '#1e0814');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.72, 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Brilho e bolhas animadas da Podridão
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const ph = (nowSec * 1.3 + i * 1.7) % 2.4;
        const bx = Math.cos(i * 2.3 + x) * r * 0.45;
        const by = Math.sin(i * 1.9 + y) * r * 0.32;
        const br = 2 + ph * 3.2;
        ctx.strokeStyle = `rgba(251, 182, 206, ${Math.max(0, 0.65 - ph * 0.28)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (type === 'lavaPool') {
      // Cratera vulcânica afundada
      ctx.fillStyle = '#120707';
      ctx.beginPath();
      ctx.ellipse(0, 3, r * 1.1, r * 0.8, -0.1, 0, Math.PI * 2);
      ctx.fill();

      const pulse = 0.88 + 0.12 * Math.sin(nowSec * 3.5 + x * 0.1);
      const g = ctx.createRadialGradient(0, -3, 4, 0, 0, r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.32, '#f97316');
      g.addColorStop(0.72, '#b91c1c');
      g.addColorStop(1, '#2b0909');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.72, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Crostas de obsidiana flutuando sobre o magma
      ctx.fillStyle = '#291515';
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.1, r * 0.25, r * 0.14, 0.3, 0, Math.PI * 2);
      ctx.ellipse(r * 0.28, r * 0.15, r * 0.22, r * 0.13, -0.4, 0, Math.PI * 2);
      ctx.fill();

      // Halo quente pulsante
      const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
      glow.addColorStop(0, `rgba(251, 146, 60, ${0.22 * pulse})`);
      glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const PROP_GROUND_CFG = {
    house:        { sizeMult: 2.55, anchorY: 0.82, ao: [0.02, 0.04, 0.41, 0.14, 0.76], cast: [0.09, 0.07, 0.46, 0.18, 0.34] },
    castleTower:  { sizeMult: 2.85, anchorY: 0.83, ao: [0.00, 0.04, 0.31, 0.12, 0.78], cast: [0.08, 0.07, 0.37, 0.15, 0.36] },
    tree:         { sizeMult: 2.65, anchorY: 0.84, ao: [-0.01, 0.03, 0.27, 0.11, 0.74], cast: [0.07, 0.05, 0.38, 0.15, 0.32] },
    deadTree:     { sizeMult: 2.55, anchorY: 0.84, ao: [0.01, 0.03, 0.25, 0.10, 0.74], cast: [0.07, 0.05, 0.31, 0.13, 0.30] },
    erdtree:      { sizeMult: 3.15, anchorY: 0.84, ao: [-0.01, 0.03, 0.27, 0.11, 0.70], cast: [0.06, 0.05, 0.38, 0.15, 0.28] },
    pillar:       { sizeMult: 2.65, anchorY: 0.82, ao: [0.00, 0.04, 0.30, 0.12, 0.78], cast: [0.08, 0.07, 0.36, 0.15, 0.36] },
    crystal:      { sizeMult: 2.45, anchorY: 0.82, ao: [0.02, 0.04, 0.33, 0.13, 0.74], cast: [0.08, 0.07, 0.38, 0.15, 0.32] },
    floatingRock: { sizeMult: 2.45, anchorY: 0.88, ao: [0.05, 0.19, 0.32, 0.14, 0.34], cast: null, hovers: true },
    sarcophagus:  { sizeMult: 2.35, anchorY: 0.81, ao: [0.02, 0.03, 0.44, 0.16, 0.78], cast: [0.08, 0.06, 0.48, 0.19, 0.34] },
    grave:        { sizeMult: 2.15, anchorY: 0.82, ao: [0.00, 0.04, 0.37, 0.13, 0.76], cast: [0.07, 0.07, 0.41, 0.16, 0.34] },
    ruinStone:    { sizeMult: 2.20, anchorY: 0.80, ao: [0.02, 0.03, 0.44, 0.15, 0.78], cast: [0.08, 0.06, 0.48, 0.18, 0.34] },
    banner:       { sizeMult: 2.65, anchorY: 0.84, ao: [0.00, 0.04, 0.18, 0.085, 0.78], cast: [0.07, 0.06, 0.24, 0.11, 0.32] },
    lampPost:     { sizeMult: 2.85, anchorY: 0.84, ao: [-0.06, 0.04, 0.19, 0.085, 0.78], cast: [0.01, 0.06, 0.25, 0.11, 0.32] },
    torch:        { sizeMult: 2.45, anchorY: 0.83, ao: [0.00, 0.04, 0.25, 0.105, 0.78], cast: [0.07, 0.07, 0.31, 0.13, 0.34] }
  };

  art.drawProp25D = function (ctx, prop, stage, nowSec) {
    const { x, y, r, type } = prop;

    // Sprite 2.5D PBR realista pintado no mesmo estilo dos monstros e torres!
    const propImg = art.getPropSprite(type);
    if (propImg) {
      ctx.save();
      ctx.translate(x, y);

      const gcfg = PROP_GROUND_CFG[type] || {
        sizeMult: 2.4,
        anchorY: 0.83,
        ao: [0.00, 0.04, 0.32, 0.13, 0.74],
        cast: [0.07, 0.07, 0.38, 0.16, 0.32]
      };
      const hover = gcfg.hovers ? Math.sin(nowSec * 2.1 + x * 0.05) * 4.2 : 0;
      const sz = Math.max(30, r * gcfg.sizeMult);

      // Sombra projetada direcional + oclusão ambiental justa colada sob a base real do prop
      if (gcfg.cast) {
        drawSoftShadow(
          ctx,
          sz * gcfg.cast[0],
          sz * gcfg.cast[1],
          sz * gcfg.cast[2],
          sz * gcfg.cast[3],
          gcfg.cast[4]
        );
      }
      if (gcfg.ao) {
        const hoverScale = gcfg.hovers ? (1 - hover * 0.015) : 1;
        drawSoftShadow(
          ctx,
          sz * gcfg.ao[0],
          sz * gcfg.ao[1],
          sz * gcfg.ao[2] * hoverScale,
          sz * gcfg.ao[3] * hoverScale,
          gcfg.ao[4]
        );
      }

      // Halo luminoso animado atrás de props mágicos / fogueiras / Árvore Dourada
      if (type === 'erdtree') {
        const pulse = 0.86 + 0.14 * Math.sin(nowSec * 2.2);
        const aura = ctx.createRadialGradient(0, -sz * 0.53, 6, 0, -sz * 0.53, sz * 1.15);
        aura.addColorStop(0, `rgba(254, 240, 138, ${0.58 * pulse})`);
        aura.addColorStop(0.5, `rgba(234, 179, 8, ${0.22 * pulse})`);
        aura.addColorStop(1, 'rgba(234, 179, 8, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, -sz * 0.53, sz * 1.15, 0, Math.PI * 2); ctx.fill();
      } else if (type === 'crystal') {
        const pulse = 0.8 + 0.2 * Math.sin(nowSec * 3.1 + y);
        const aura = ctx.createRadialGradient(0, -sz * 0.42, 3, 0, -sz * 0.42, sz * 0.82);
        aura.addColorStop(0, `rgba(129, 140, 248, ${0.42 * pulse})`);
        aura.addColorStop(1, 'rgba(129, 140, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, -sz * 0.42, sz * 0.82, 0, Math.PI * 2); ctx.fill();
      } else if (type === 'torch' || type === 'lampPost') {
        const flick = 0.85 + 0.15 * Math.sin(nowSec * 11 + x);
        const glowCol = type === 'lampPost' ? `rgba(125, 211, 252, ${0.42 * flick})` : `rgba(251, 146, 60, ${0.48 * flick})`;
        const aura = ctx.createRadialGradient(0, -sz * 0.62, 2, 0, -sz * 0.62, sz * 0.92);
        aura.addColorStop(0, glowCol);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, -sz * 0.62, sz * 0.92, 0, Math.PI * 2); ctx.fill();
      }

      ctx.drawImage(propImg, -sz * 0.5, -sz * gcfg.anchorY + hover, sz, sz);

      // Faíscas / fumaça sutis em tempo real
      if (type === 'torch') {
        const fl = Math.sin(nowSec * 13 + x) * 1.8;
        ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
        ctx.beginPath(); ctx.arc(fl * 0.5, -sz * 0.59 + fl, 2.3, 0, Math.PI * 2); ctx.fill();
      } else if (type === 'house') {
        const smokeY = ((nowSec * 12 + x) % 16);
        ctx.fillStyle = `rgba(180,180,190,${0.22 * (1 - smokeY / 16)})`;
        ctx.beginPath();
        ctx.arc(-sz * 0.1 + Math.sin(nowSec * 2 + x) * 2.5, -sz * 0.82 - smokeY, 3 + smokeY * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(x, y);

    switch (type) {
      case 'house': {
        // Sombra longa suave 2.5D
        drawSoftShadow(ctx, 9, 11, r * 1.42, r * 0.78, 0.58);

        const w = r * 1.75;
        const h = r * 0.9;
        const wallH = r * 0.72;

        // Halo quente derramado pelas janelas no solo úmido
        const flick = 0.82 + 0.18 * Math.sin(nowSec * 7 + x);
        const wGlow = ctx.createRadialGradient(-w * 0.25, 10, 2, -w * 0.25, 10, r * 0.9);
        wGlow.addColorStop(0, `rgba(251, 175, 45, ${0.22 * flick})`);
        wGlow.addColorStop(1, 'rgba(251, 175, 45, 0)');
        ctx.fillStyle = wGlow;
        ctx.beginPath();
        ctx.ellipse(-w * 0.25, 10, r * 0.9, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Parede frontal em pedra desgastada e enxaimel medieval
        const wallGrad = ctx.createLinearGradient(-w / 2, -wallH + 6, w / 2, 6);
        wallGrad.addColorStop(0, '#5a4a3e');
        wallGrad.addColorStop(0.55, '#3c3028');
        wallGrad.addColorStop(1, '#231b16');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(-w / 2, -wallH + 6, w, wallH);
        ctx.strokeStyle = '#140f0c';
        ctx.lineWidth = 2;
        ctx.strokeRect(-w / 2, -wallH + 6, w, wallH);

        // Vigas de madeira escura enxaimel
        ctx.strokeStyle = '#1f1610';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-w * 0.25, -wallH + 6);
        ctx.lineTo(-w * 0.25, 6);
        ctx.moveTo(w * 0.25, -wallH + 6);
        ctx.lineTo(w * 0.25, 6);
        ctx.moveTo(-w / 2, -wallH * 0.45 + 6);
        ctx.lineTo(w / 2, -wallH * 0.45 + 6);
        ctx.stroke();

        // Porta arqueada + janelas com luz de vela quente
        ctx.fillStyle = '#1b110b';
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, 6);
        ctx.lineTo(-w * 0.1, -6);
        ctx.arc(0, -6, w * 0.1, Math.PI, 0, false);
        ctx.lineTo(w * 0.1, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(251, 191, 36, ${flick})`;
        ctx.fillRect(-w * 0.4, -wallH * 0.72 + 6, 9, 8);
        ctx.fillRect(w * 0.26, -wallH * 0.72 + 6, 9, 8);
        ctx.strokeStyle = '#241710';
        ctx.lineWidth = 1;
        ctx.strokeRect(-w * 0.4, -wallH * 0.72 + 6, 9, 8);
        ctx.strokeRect(w * 0.26, -wallH * 0.72 + 6, 9, 8);

        // Telhado inclinado gótico com fiadas de telhas
        const roofGrad = ctx.createLinearGradient(-w / 2, -wallH - h, w / 2, -wallH + 10);
        roofGrad.addColorStop(0, '#6e3226');
        roofGrad.addColorStop(0.5, '#4b2019');
        roofGrad.addColorStop(1, '#26100d');
        ctx.fillStyle = roofGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.62, -wallH + 10);
        ctx.lineTo(-w * 0.46, -wallH - h * 0.78);
        ctx.lineTo(w * 0.46, -wallH - h * 0.78);
        ctx.lineTo(w * 0.62, -wallH + 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#180a08';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Linhas sutis de telhas
        ctx.strokeStyle = 'rgba(0,0,0,0.32)';
        ctx.lineWidth = 1;
        for (let tr = 1; tr <= 3; tr++) {
          const tFrac = tr / 4;
          const ry = -wallH + 10 - tFrac * (h * 0.78 + 10);
          const rw = w * (0.62 - tFrac * 0.15);
          ctx.beginPath();
          ctx.moveTo(-rw, ry);
          ctx.lineTo(rw, ry);
          ctx.stroke();
        }

        // Cumeeira iluminada
        ctx.strokeStyle = '#a8654e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, -wallH - h * 0.78);
        ctx.lineTo(w * 0.46, -wallH - h * 0.78);
        ctx.stroke();

        // Chaminé de pedra com fumaça sutil
        ctx.fillStyle = '#474347';
        ctx.fillRect(w * 0.18, -wallH - h * 0.94, 9, 14);
        ctx.strokeStyle = '#18161a';
        ctx.strokeRect(w * 0.18, -wallH - h * 0.94, 9, 14);
        const smokeY = ((nowSec * 12 + x) % 18);
        ctx.fillStyle = `rgba(180,180,190,${0.25 * (1 - smokeY / 18)})`;
        ctx.beginPath();
        ctx.arc(w * 0.18 + 5 + Math.sin(nowSec * 2 + x) * 3, -wallH - h * 0.96 - smokeY, 4 + smokeY * 0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'tree': {
        // Sombra realista suave
        drawSoftShadow(ctx, 7, 8, r * 1.32, r * 0.72, 0.54);

        // Tronco retorcido com raízes e gradiente de casca
        const trunkGrad = ctx.createLinearGradient(-8, 0, 9, 0);
        trunkGrad.addColorStop(0, '#523a29');
        trunkGrad.addColorStop(0.55, '#332218');
        trunkGrad.addColorStop(1, '#1a110b');
        ctx.fillStyle = trunkGrad;
        ctx.beginPath();
        ctx.moveTo(-10, 7);
        ctx.quadraticCurveTo(-5, -5, -4.5, -r * 0.9);
        ctx.lineTo(4.5, -r * 0.9);
        ctx.quadraticCurveTo(6, -5, 11, 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#140c08';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Copa volumétrica com iluminação direcional (luz fria no topo-esquerda, sombra profunda embaixo)
        const sway = Math.sin(nowSec * 1.5 + x * 0.05) * 1.5;
        const puffs = [
          { dx: -r * 0.48, dy: -r * 0.7, rad: r * 0.66, c1: '#23472c', c2: '#0d1e13' },
          { dx: r * 0.48, dy: -r * 0.64, rad: r * 0.63, c1: '#1d3c25', c2: '#0a180f' },
          { dx: 0, dy: -r * 0.88, rad: r * 0.8, c1: '#2e5c36', c2: '#112618' },
          { dx: -r * 0.26, dy: -r * 1.08, rad: r * 0.56, c1: '#3f7847', c2: '#193520' },
          { dx: r * 0.16, dy: -r * 1.16, rad: r * 0.45, c1: '#4c8b53', c2: '#224528' }
        ];
        for (const p of puffs) {
          const pg = ctx.createRadialGradient(
            p.dx + sway - p.rad * 0.3,
            p.dy - p.rad * 0.3,
            p.rad * 0.1,
            p.dx + sway,
            p.dy,
            p.rad
          );
          pg.addColorStop(0, p.c1);
          pg.addColorStop(1, p.c2);
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(p.dx + sway, p.dy, p.rad, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'deadTree': {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(5, 6, r * 0.95, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#2d2520';
        ctx.lineCap = 'round';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.quadraticCurveTo(-3, -10, 1, -r * 1.2);
        ctx.stroke();

        ctx.strokeStyle = '#473a32';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.4);
        ctx.lineTo(-r * 0.85, -r * 1.25);
        ctx.moveTo(1, -r * 0.65);
        ctx.lineTo(r * 0.9, -r * 1.15);
        ctx.moveTo(-r * 0.45, -r * 0.85);
        ctx.lineTo(-r * 0.3, -r * 1.55);
        ctx.moveTo(r * 0.45, -r * 0.9);
        ctx.lineTo(r * 0.65, -r * 1.5);
        ctx.stroke();
        break;
      }

      case 'grave': {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(4, 5, 13, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Monte de terra + lápide gótica 2.5D
        ctx.fillStyle = '#29221d';
        ctx.beginPath();
        ctx.ellipse(0, 4, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4b5563';
        ctx.fillRect(-5, -16, 14, 19);
        ctx.fillStyle = '#6b7280';
        ctx.beginPath();
        ctx.moveTo(-8, 3);
        ctx.lineTo(-8, -12);
        ctx.arc(-1, -12, 7, Math.PI, 0, false);
        ctx.lineTo(6, 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Cruz gravada
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-1, -14);
        ctx.lineTo(-1, -3);
        ctx.moveTo(-5, -10);
        ctx.lineTo(3, -10);
        ctx.stroke();
        break;
      }

      case 'sarcophagus': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath();
        ctx.ellipse(5, 8, r * 1.35, r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();

        const sw = r * 2.15;
        const sh = r * 0.95;
        const h3d = 12;
        // Lateral 3D
        ctx.fillStyle = '#2e2a3b';
        ctx.fillRect(-sw / 2, -sh / 2 + 4, sw, sh * 0.65 + h3d);
        ctx.strokeStyle = '#14121c';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-sw / 2, -sh / 2 + 4, sw, sh * 0.65 + h3d);

        // Tampa chanfrada superior
        const lidGrad = ctx.createLinearGradient(-sw / 2, -sh / 2 - h3d, sw / 2, sh / 2);
        lidGrad.addColorStop(0, '#5a5470');
        lidGrad.addColorStop(1, '#373247');
        ctx.fillStyle = lidGrad;
        ctx.fillRect(-sw / 2, -sh / 2 - h3d + 4, sw, sh);
        ctx.strokeStyle = '#181522';
        ctx.strokeRect(-sw / 2, -sh / 2 - h3d + 4, sw, sh);

        // Moldura dourada e espada esculpida
        ctx.strokeStyle = 'rgba(212,175,90,0.6)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-sw * 0.38, -sh * 0.32 - h3d + 4, sw * 0.76, sh * 0.64);
        ctx.beginPath();
        ctx.moveTo(-sw * 0.25, -h3d + 4);
        ctx.lineTo(sw * 0.25, -h3d + 4);
        ctx.moveTo(-sw * 0.12, -h3d - 3);
        ctx.lineTo(-sw * 0.12, -h3d + 11);
        ctx.stroke();
        break;
      }

      case 'castleTower': {
        // Sombra colossal de torreão medieval
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.beginPath();
        ctx.ellipse(9, 10, r * 1.2, r * 0.72, 0.15, 0, Math.PI * 2);
        ctx.fill();

        const towerH = r * 1.15;
        drawCylinder25D(ctx, 0, 4, r, r * 0.65, towerH, '#5b5659', '#444044', '#262328', '#151317');

        // Fendas de arqueiro (seteiras) na parede frontal
        ctx.fillStyle = '#0e0c10';
        ctx.fillRect(-2, -towerH * 0.52, 4, 12);
        ctx.fillRect(-r * 0.52, -towerH * 0.42, 3, 9);
        ctx.fillRect(r * 0.48, -towerH * 0.42, 3, 9);

        // Plataforma de madeira no topo
        ctx.fillStyle = '#3f2e22';
        ctx.beginPath();
        ctx.ellipse(0, 4 - towerH, r * 0.72, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ameias 3D em volta da coroa
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const mx = Math.cos(ang) * r * 0.86;
          const my = 4 - towerH + Math.sin(ang) * r * 0.54;
          ctx.fillStyle = '#6b6569';
          ctx.fillRect(mx - 4.5, my - 7, 9, 8);
          ctx.strokeStyle = '#1d1a1f';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(mx - 4.5, my - 7, 9, 8);
        }
        break;
      }

      case 'banner': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(4, 4, 9, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Haste de ferro
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(0, -34);
        ctx.moveTo(-10, -30);
        ctx.lineTo(10, -30);
        ctx.stroke();

        // Pano ondulando com o vento
        const wave = Math.sin(nowSec * 4.5 + x * 0.1) * 3;
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-8, -30);
        ctx.lineTo(8, -30);
        ctx.quadraticCurveTo(9 + wave, -18, 7 + wave * 1.2, -9);
        ctx.lineTo(wave * 1.4, -2);
        ctx.lineTo(-7 + wave * 1.2, -9);
        ctx.quadraticCurveTo(-9 + wave, -18, -8, -30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Brasão dourado no centro
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(wave * 0.4, -20, 2.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'lampPost': {
        const pulse = 0.85 + 0.15 * Math.sin(nowSec * 3.8 + x);
        // Halo azul lunar no chão
        const g = ctx.createRadialGradient(0, -24, 2, 0, -24, 42);
        g.addColorStop(0, `rgba(186, 230, 253, ${0.62 * pulse})`);
        g.addColorStop(0.5, `rgba(56, 189, 248, ${0.18 * pulse})`);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -24, 42, 0, Math.PI * 2);
        ctx.fill();

        // Poste de ferro forjado gótico
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(0, -26);
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(0, 4, 6, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Lanterna
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-4, -31, 8, 9);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-4, -31, 8, 9);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(-6, -31);
        ctx.lineTo(0, -37);
        ctx.lineTo(6, -31);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'crystal': {
        const pulse = 0.82 + 0.18 * Math.sin(nowSec * 3.2 + y);
        const aura = ctx.createRadialGradient(0, -10, 3, 0, -10, r * 1.9);
        aura.addColorStop(0, `rgba(129, 140, 248, ${0.46 * pulse})`);
        aura.addColorStop(1, 'rgba(129, 140, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -10, r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(3, 5, r * 0.9, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();

        // Aglomerado de 3 cristais facetados 3D
        const shards = [
          { dx: -r * 0.42, h: r * 1.1, w: r * 0.36, tilt: -0.25, c1: '#4f46e5', c2: '#818cf8' },
          { dx: r * 0.42, h: r * 0.95, w: r * 0.34, tilt: 0.28, c1: '#4338ca', c2: '#6366f1' },
          { dx: 0, h: r * 1.65, w: r * 0.46, tilt: 0, c1: '#6366f1', c2: '#c7d2fe' }
        ];
        for (const s of shards) {
          ctx.save();
          ctx.translate(s.dx, 2);
          ctx.rotate(s.tilt);
          // Face esquerda (iluminada)
          ctx.fillStyle = s.c2;
          ctx.beginPath();
          ctx.moveTo(0, -s.h);
          ctx.lineTo(-s.w, -s.h * 0.3);
          ctx.lineTo(-s.w * 0.65, 2);
          ctx.lineTo(0, 4);
          ctx.closePath();
          ctx.fill();
          // Face direita (sombra)
          ctx.fillStyle = s.c1;
          ctx.beginPath();
          ctx.moveTo(0, -s.h);
          ctx.lineTo(s.w, -s.h * 0.3);
          ctx.lineTo(s.w * 0.65, 2);
          ctx.lineTo(0, 4);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#e0e7ff';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(0, -s.h);
          ctx.lineTo(0, 4);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'floatingRock': {
        const hover = Math.sin(nowSec * 2.1 + x * 0.05) * 4;
        // Sombra bem abaixo no abismo
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(4, 18, r * 0.85, r * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -10 + hover);
        // Base pontiaguda rochosa 3D
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.moveTo(-r, -2);
        ctx.lineTo(-r * 0.4, r * 0.95);
        ctx.lineTo(r * 0.3, r * 0.78);
        ctx.lineTo(r * 0.9, 0);
        ctx.closePath();
        ctx.fill();
        // Face superior plana de ruína
        ctx.fillStyle = '#57534e';
        ctx.beginPath();
        ctx.moveTo(-r, -2);
        ctx.lineTo(-r * 0.25, -r * 0.72);
        ctx.lineTo(r * 0.8, -r * 0.42);
        ctx.lineTo(r * 0.9, 0);
        ctx.lineTo(0, r * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        break;
      }

      case 'pillar': {
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.ellipse(7, 7, r * 1.1, r * 0.58, 0.15, 0, Math.PI * 2);
        ctx.fill();

        drawCylinder25D(ctx, 0, 4, r * 0.95, r * 0.55, 6, '#9ca3af', '#57534e', '#292524', '#1c1917');
        drawCylinder25D(ctx, 0, -2, r * 0.72, r * 0.44, r * 1.65, '#a8a29e', '#78716c', '#44403c', '#1c1917');
        // Anel dourado no capitel
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -2 - r * 1.5, r * 0.78, r * 0.46, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'ruinStone': {
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath();
        ctx.ellipse(5, 6, r * 1.05, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bloco quebrado 3D
        ctx.fillStyle = '#334155';
        ctx.fillRect(-r * 0.8, -8, r * 1.6, 13);
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, -8);
        ctx.lineTo(-r * 0.5, -16);
        ctx.lineTo(r * 0.7, -14);
        ctx.lineTo(r * 0.8, -8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (stage && stage.id === 6) {
          // Neve acumulada no topo em Irithyll
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(-r * 0.55, -16, r * 1.15, 4);
        }
        break;
      }

      case 'torch': {
        const fl = Math.sin(nowSec * 12 + x) * 2;
        const g = ctx.createRadialGradient(0, -16, 2, 0, -16, 38);
        g.addColorStop(0, 'rgba(255, 180, 60, 0.58)');
        g.addColorStop(0.5, 'rgba(234, 88, 12, 0.2)');
        g.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -16, 38, 0, Math.PI * 2);
        ctx.fill();

        // Braseiro de ferro 2.5D
        drawCylinder25D(ctx, 0, 4, 7, 4, 14, '#44403c', '#292524', '#141210', '#0a0908');
        // Chama viva
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-5, -10);
        ctx.quadraticCurveTo(-4, -22 + fl, 0, -26 + fl);
        ctx.quadraticCurveTo(4, -22 + fl, 5, -10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -14, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'erdtree': {
        const pulse = 0.88 + 0.12 * Math.sin(nowSec * 2.2);
        drawSoftShadow(ctx, 4, 8, r * 1.35, r * 0.7, 0.45);
        const aura = ctx.createRadialGradient(0, -r * 1.0, 6, 0, -r * 1.0, r * 3.0);
        aura.addColorStop(0, `rgba(254, 243, 165, ${0.72 * pulse})`);
        aura.addColorStop(0.45, `rgba(234, 179, 8, ${0.28 * pulse})`);
        aura.addColorStop(1, 'rgba(234, 179, 8, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -r * 1.0, r * 3.0, 0, Math.PI * 2);
        ctx.fill();

        // Tronco escultural com raízes entrelaçadas e brilho dourado interno
        const tg = ctx.createLinearGradient(-12, 0, 12, 0);
        tg.addColorStop(0, '#facc15');
        tg.addColorStop(0.5, '#a16207');
        tg.addColorStop(1, '#583404');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(-14, 8);
        ctx.quadraticCurveTo(-7, -8, -6, -r * 1.15);
        ctx.lineTo(6, -r * 1.15);
        ctx.quadraticCurveTo(7, -8, 15, 8);
        ctx.closePath();
        ctx.fill();

        // Galhos dourados radiantes
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-2, -r * 0.8); ctx.lineTo(-r * 0.65, -r * 1.35);
        ctx.moveTo(2, -r * 0.85); ctx.lineTo(r * 0.62, -r * 1.3);
        ctx.stroke();

        // Copa luminosa em degradê da Árvore Dourada (Elden Ring!)
        const layers = [
          { dx: -r * 0.5, dy: -r * 1.05, rad: r * 0.68, c1: '#fde047', c2: '#a16207' },
          { dx: r * 0.5, dy: -r * 1.05, rad: r * 0.68, c1: '#fde047', c2: '#854d0e' },
          { dx: 0, dy: -r * 1.25, rad: r * 0.9, c1: '#fef9c3', c2: '#ca8a04' },
          { dx: -3, dy: -r * 1.4, rad: r * 0.52, c1: '#ffffff', c2: '#fde047' }
        ];
        for (const l of layers) {
          const lg = ctx.createRadialGradient(l.dx - 4, l.dy - 4, 2, l.dx, l.dy, l.rad);
          lg.addColorStop(0, l.c1);
          lg.addColorStop(1, l.c2);
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(l.dx, l.dy, l.rad, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
    }

    ctx.restore();
  };

  /* ========================================================================
     2. TORRES / ARMAS 2.5D EVOLUTIVAS (6 Categorias × Nv.1-4 × Ramos A/B)
     ======================================================================== */
  art.drawTower25D = function (ctx, t, nowSec, opts = {}) {
    const def = TD.TOWERS[t.type];
    const mainColor = t.branch ? def.branches[t.branch].color : def.color;
    const isSelected = !!opts.selected;
    const level = t.level || 1;
    const recoil = (t.recoil || 0) * 4.5;
    const muzzle = t.muzzleFlash || 0;
    const scale = opts.scale || 1;

    // Sprite 2.5D PBR realista pintado — mesma pegada visual dos monstros/bosses!
    const towerImg = getLoadedTowerSprite(t.type, t.branch);
    if (towerImg) {
      ctx.save();
      ctx.translate(t.x || 0, t.y || 0);
      if (scale !== 1) ctx.scale(scale, scale);

      // Sombra projetada suave com oclusão ambiental
      drawSoftShadow(ctx, 4, 9, 25, 13.5, 0.58);
      drawSoftShadow(ctx, 0, 5, 20, 11, 0.42);

      // Halo dourado de Ascensão Nv. 4 (diferenciação instantânea das torres lendárias!)
      if (level >= 4) {
        const pulse = 0.72 + 0.28 * Math.sin(nowSec * 3.2 + (t.id || 0));
        const g4 = ctx.createRadialGradient(0, 3, 6, 0, 3, 30);
        g4.addColorStop(0, `rgba(250, 204, 21, ${0.30 * pulse})`);
        g4.addColorStop(0.7, `rgba(217, 119, 6, ${0.14 * pulse})`);
        g4.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = g4;
        ctx.beginPath(); ctx.ellipse(0, 3, 30, 18, 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = `rgba(254, 240, 138, ${0.58 * pulse})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 3, 24.5, 14.5, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Aura de buff (Santuário / Voto Dourado)
      if (opts.buffed) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.82)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 3, 27, 16, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Seleção brilhante
      if (isSelected) {
        ctx.strokeStyle = '#fff5d6';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 3, 29, 17.5, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Mira de ameaça quando o Colosso do Eclipse marca esta torre para destruição!
      if (t.bossTargetAlpha && t.bossTargetAlpha > 0.02) {
        const a = Math.min(1, t.bossTargetAlpha);
        const rot = nowSec * 4.5;
        ctx.save();
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.5 + 0.5 * Math.sin(nowSec * 18)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, 2, 28 + (1 - a) * 10, 17 + (1 - a) * 6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.translate(0, -16);
        ctx.rotate(rot);
        ctx.strokeStyle = `rgba(254, 202, 202, ${a})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, 0); ctx.lineTo(-5, 0); ctx.moveTo(5, 0); ctx.lineTo(12, 0);
        ctx.moveTo(0, -12); ctx.lineTo(0, -5); ctx.moveTo(0, 5); ctx.lineTo(0, 12);
        ctx.stroke();
        ctx.restore();
      }

      // Debuff ativo de Boss na torre (Corrosão, Geada Sombria, Raízes, Cegueira, Paralisia...)
      if (t.debuff && t.debuff.timer > 0) {
        const db = t.debuff;
        const frac = Math.max(0, Math.min(1, db.timer / Math.max(0.1, db.maxTimer || 3)));
        const pulse = 0.65 + 0.35 * Math.sin(nowSec * 9 + (t.id || 0));
        ctx.save();
        ctx.strokeStyle = db.color || '#ef4444';
        ctx.globalAlpha = 0.85 * pulse;
        ctx.lineWidth = db.disabled ? 3 : 2.2;
        ctx.setLineDash(db.disabled ? [4, 3] : [6, 4]);
        ctx.beginPath();
        ctx.ellipse(0, 3, 27, 16, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      const lvScale = level === 1 ? 0.90 : level === 2 ? 0.98 : level === 3 ? 1.05 : 1.13;
      const baseSz = 60 * lvScale;
      const isAiming = t.type === 'crossbow' || t.type === 'mortar' || t.type === 'ballista';
      const sprKey = getTowerSpriteKey(t.type, t.branch);
      const nativeFace = TOWER_NATIVE_FACING[sprKey] || 1;
      const aimX = Math.cos(t.angle || 0);
      const aimY = Math.sin(t.angle || 0);
      const wantFace = isAiming && !opts.staticPortrait ? (aimX < -0.05 ? -1 : 1) : nativeFace;
      const flipX = wantFace * nativeFace;

      const kickX = isAiming ? -aimX * recoil * 0.72 : 0;
      const kickY = isAiming ? -aimY * recoil * 0.42 : (t.recoil || 0) * -2.2;
      const magicHover = (!isAiming && !opts.staticPortrait) ? Math.sin(nowSec * 2.8 + (t.id || 0)) * 0.8 : 0;

      ctx.save();
      ctx.translate(kickX, kickY + magicHover);
      if (t.debuff && t.debuff.disabled) {
        ctx.globalAlpha = 0.68;
        ctx.translate(Math.sin(nowSec * 42) * 1.4, 0);
      }
      if (flipX < 0) ctx.scale(-1, 1);
      ctx.drawImage(towerImg, -baseSz * 0.5, -baseSz * 0.76, baseSz, baseSz);
      ctx.restore();

      // Efeito visual de debuff sobre o topo da torre
      if (t.debuff && t.debuff.timer > 0) {
        const db = t.debuff;
        ctx.save();
        const dg = ctx.createRadialGradient(0, -18, 2, 0, -18, 24);
        dg.addColorStop(0, 'rgba(0,0,0,0)');
        dg.addColorStop(0.65, 'rgba(0,0,0,0)');
        dg.addColorStop(1, db.color || '#ef4444');
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(0, -18, 24, 0, Math.PI * 2); ctx.fill();

        ctx.globalAlpha = 0.96;
        const dy = -baseSz * 0.68;
        ctx.fillStyle = 'rgba(12, 9, 8, 0.9)';
        ctx.beginPath();
        ctx.moveTo(0, dy - 10);
        ctx.lineTo(9, dy);
        ctx.lineTo(0, dy + 10);
        ctx.lineTo(-9, dy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = db.color || '#c43b43';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.font = '700 11px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f4e6c8';
        ctx.fillText('!', 0, dy + 0.5);
        ctx.restore();
      }

      // Clarão vivo de disparo / pulso mágico na direção do alvo
      if (muzzle > 0.08) {
        const mx = isAiming ? aimX * 18 : 0;
        const my = isAiming ? -14 + aimY * 12 : -20;
        const mCol = t.branch === 'B' && t.type === 'mortar' ? '#c084fc' :
                     t.branch === 'B' && t.type === 'crossbow' ? '#fb7185' :
                     t.type === 'frost' ? '#7dd3fc' :
                     t.type === 'arcane' ? (t.branch === 'A' ? '#fb7185' : '#f472b6') : '#fde047';
        const mg = ctx.createRadialGradient(mx, my, 1.5, mx, my, 15 * muzzle);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.45, mCol);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(mx, my, 15 * muzzle, 0, Math.PI * 2); ctx.fill();
      }

      // Gemas de nível 3D na frente da base
      if (!opts.hidePips) {
        for (let i = 0; i < level; i++) {
          const ox = (i - (level - 1) / 2) * 7.2;
          ctx.fillStyle = level >= 4 ? '#fef08a' : mainColor;
          ctx.beginPath(); ctx.arc(ox, 12, 2.9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#09080b';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(t.x || 0, t.y || 0);
    if (scale !== 1) ctx.scale(scale, scale);

    // Aura de buff (Santuário / Voto Dourado)
    if (opts.buffed) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 25, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Seleção brilhante
    if (isSelected) {
      ctx.strokeStyle = '#fff5d6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 3, 27, 17.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const pedH = 10 + level * 2.4;
    const pedTop = level >= 4 ? '#4a3d2b' : level >= 3 ? '#3b3346' : '#332e3c';
    const pedSide = level >= 4 ? '#30261b' : '#241f2c';
    const trimCol = level >= 4 ? '#fde047' : mainColor;

    // Pedestal 2.5D de pedra esculpida
    drawOctagonPedestal(ctx, 19, pedH, pedTop, pedSide, trimCol);

    // Ornamentos de Nível 3+ na base
    if (level >= 3) {
      ctx.fillStyle = trimCol;
      ctx.beginPath();
      ctx.arc(-11, -3, 2.3, 0, Math.PI * 2);
      ctx.arc(11, -3, 2.3, 0, Math.PI * 2);
      ctx.arc(0, 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ponto pivô da arma no topo do pedestal
    const weaponY = -4 - pedH;
    ctx.save();
    ctx.translate(0, weaponY);

    if (t.type === 'crossbow') {
      // === BESTA DE CARIM (Torreta de Besta Pesada / Repetidora / Sangue) ===
      ctx.save();
      ctx.rotate(t.angle || 0);
      ctx.translate(-recoil, 0);

      // Base giratória de madeira reforçada
      ctx.fillStyle = '#4a2c1d';
      ctx.fillRect(-10, -4.5, 22, 9);
      ctx.strokeStyle = '#180e0a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-10, -4.5, 22, 9);

      // Arco metálico da besta (duplo no Ramo A, com espinhos carmesim no Ramo B)
      const bowCol = t.branch === 'B' ? '#e11d48' : t.branch === 'A' ? '#f59e0b' : '#94a3b8';
      ctx.strokeStyle = bowCol;
      ctx.lineWidth = level >= 3 ? 3.8 : 3;
      ctx.beginPath();
      ctx.moveTo(4, -15);
      ctx.quadraticCurveTo(13, 0, 4, 15);
      ctx.stroke();

      if (t.branch === 'A') {
        // Segundo arco repetidor dourado (Gael)
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-1, -12);
        ctx.quadraticCurveTo(8, 0, -1, 12);
        ctx.stroke();
      }

      // Corda tensionada
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(-5 + recoil * 0.7, 0);
      ctx.lineTo(4, 14);
      ctx.stroke();

      // Virote(s) carregado(s)
      const boltCol = t.branch === 'B' ? '#fb7185' : '#fef08a';
      ctx.strokeStyle = boltCol;
      ctx.lineWidth = 2.2;
      if (t.branch === 'A' && level >= 3) {
        for (const oy of [-3, 3]) {
          ctx.beginPath();
          ctx.moveTo(-5, oy);
          ctx.lineTo(17, oy);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
      }

      // Ponta de flecha / tridente de sangue
      ctx.fillStyle = boltCol;
      ctx.beginPath();
      ctx.moveTo(21, 0);
      ctx.lineTo(14, -3.5);
      ctx.lineTo(14, 3.5);
      ctx.closePath();
      ctx.fill();

      // Muzzle flash
      if (muzzle > 0.1) {
        ctx.fillStyle = `rgba(254, 240, 138, ${muzzle})`;
        ctx.beginPath();
        ctx.arc(19, 0, 6 * muzzle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (t.type === 'mortar') {
      // === MORTEIRO DA CHAMA (Canhão de Cerco / Caldeira Vulcânica / Bombarda Abissal) ===
      ctx.save();
      ctx.rotate(t.angle || 0);
      ctx.translate(-recoil * 1.1, 0);

      // Carreta de ferro pesada
      ctx.fillStyle = '#292524';
      ctx.fillRect(-12, -9, 14, 18);
      ctx.strokeStyle = '#0c0a09';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-12, -9, 14, 18);

      // Cano grosso do morteiro com gradiente cilíndrico 3D
      const barrelGrad = ctx.createLinearGradient(0, -9, 0, 9);
      if (t.branch === 'A') {
        barrelGrad.addColorStop(0, '#7c2d12');
        barrelGrad.addColorStop(0.5, '#ea580c');
        barrelGrad.addColorStop(1, '#290d07');
      } else if (t.branch === 'B') {
        barrelGrad.addColorStop(0, '#3b0764');
        barrelGrad.addColorStop(0.5, '#9333ea');
        barrelGrad.addColorStop(1, '#140524');
      } else {
        barrelGrad.addColorStop(0, '#57534e');
        barrelGrad.addColorStop(0.45, '#78716c');
        barrelGrad.addColorStop(1, '#1c1917');
      }
      ctx.fillStyle = barrelGrad;
      ctx.beginPath();
      ctx.moveTo(-9, -7.5);
      ctx.lineTo(14, -9.5);
      ctx.lineTo(14, 9.5);
      ctx.lineTo(-9, 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0c0a09';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Anéis de reforço metálico no cano
      ctx.strokeStyle = level >= 3 ? trimCol : '#a8a29e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2, -8);
      ctx.lineTo(-2, 8);
      ctx.moveTo(8, -9);
      ctx.lineTo(8, 9);
      ctx.stroke();

      // Boca incandescente do morteiro
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.ellipse(14, 0, 3.6, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      const emberCol = t.branch === 'B' ? '#e879f9' : '#fde047';
      ctx.fillStyle = emberCol;
      ctx.beginPath();
      ctx.ellipse(14, 0, 2.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();

      if (muzzle > 0.1) {
        const g = ctx.createRadialGradient(18, 0, 2, 18, 0, 14 * muzzle);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.5, t.branch === 'B' ? '#c084fc' : '#f97316');
        g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(18, 0, 14 * muzzle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (t.type === 'ballista') {
      // === BALISTA CAÇA-DRAGÕES (Grande Arco de Cerco / Lança Solar / Lua Negra) ===
      ctx.save();
      ctx.rotate(t.angle || 0);
      ctx.translate(-recoil * 1.2, 0);

      // Chassi longo de cerco
      ctx.fillStyle = '#334155';
      ctx.fillRect(-15, -4, 30, 8);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-15, -4, 30, 8);

      // Braços de torção gigantes
      const armCol = t.branch === 'A' ? '#facc15' : t.branch === 'B' ? '#38bdf8' : '#cbd5e1';
      ctx.strokeStyle = armCol;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(6, -18);
      ctx.lineTo(11, -5);
      ctx.moveTo(6, 18);
      ctx.lineTo(11, 5);
      ctx.stroke();

      // Corda grossa
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6, -18);
      ctx.lineTo(-10 + recoil, 0);
      ctx.lineTo(6, 18);
      ctx.stroke();

      // Lança colossal Caça-Dragões
      const spearCol = t.branch === 'A' ? '#fef08a' : t.branch === 'B' ? '#7dd3fc' : '#e2e8f0';
      ctx.strokeStyle = spearCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();

      // Ponta de lança afiada com aura solar/lunar
      ctx.fillStyle = spearCol;
      ctx.beginPath();
      ctx.moveTo(27, 0);
      ctx.lineTo(17, -4.5);
      ctx.lineTo(19, 0);
      ctx.lineTo(17, 4.5);
      ctx.closePath();
      ctx.fill();

      if (level >= 3) {
        // Faísca de energia carregada na ponta
        ctx.fillStyle = t.branch === 'A' ? 'rgba(250,204,21,0.55)' : 'rgba(56,189,248,0.55)';
        ctx.beginPath();
        ctx.arc(21, 0, 5 + Math.sin(nowSec * 9) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (t.type === 'frost') {
      // === OBELISCO DA GEADA (Cristal Lunar / Lua Negra de Ranni / Gravidade de Radahn) ===
      const hover = Math.sin(nowSec * 3.2 + (t.id || 0)) * 2.5;
      const isGrav = t.branch === 'B';

      // Aura de frio/gravidade no topo do pedestal
      const aura = ctx.createRadialGradient(0, -12 + hover, 2, 0, -12 + hover, 22);
      aura.addColorStop(0, isGrav ? 'rgba(129,140,248,0.65)' : 'rgba(125,211,252,0.65)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -12 + hover, 22, 0, Math.PI * 2);
      ctx.fill();

      if (isGrav) {
        // Pedra gravitacional roxa flutuando com rochas orbitando
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.arc(0, -13 + hover, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a5b4fc';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Anel gravitacional inclinado 3D
        ctx.save();
        ctx.translate(0, -13 + hover);
        ctx.rotate(nowSec * 1.4);
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 6, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        // Fragmentos orbitando
        for (let i = 0; i < 3; i++) {
          const a = nowSec * 2.8 + i * 2.1;
          ctx.fillStyle = '#c4b5fd';
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 15, Math.sin(a) * 5.5, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Obelisco de cristal de gelo 3D facetado
        ctx.translate(0, hover);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(-9, -11);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(9, -11);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Estilhaços de gelo orbitando
        const shards = level >= 3 ? 4 : 2;
        for (let i = 0; i < shards; i++) {
          const a = nowSec * 2.2 + (i / shards) * Math.PI * 2;
          const sx = Math.cos(a) * 14;
          const sy = -13 + Math.sin(a) * 5.5;
          ctx.fillStyle = '#bae6fd';
          ctx.beginPath();
          ctx.moveTo(sx, sy - 4);
          ctx.lineTo(sx + 2.5, sy);
          ctx.lineTo(sx, sy + 4);
          ctx.lineTo(sx - 2.5, sy);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (t.type === 'arcane') {
      // === ALTAR ARCANO (Catalisador Abissal / Raio Dracônico / Flor da Podridão) ===
      const hover = Math.sin(nowSec * 3.8 + (t.id || 0)) * 2;

      if (t.branch === 'B') {
        // Flor da Podridão Escarlate (Aeonia de Malenia!)
        const glow = ctx.createRadialGradient(0, -11, 2, 0, -11, 22);
        glow.addColorStop(0, 'rgba(244, 114, 182, 0.7)');
        glow.addColorStop(1, 'rgba(219, 39, 119, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -11, 22, 0, Math.PI * 2);
        ctx.fill();

        const petals = level >= 4 ? 8 : 6;
        for (let i = 0; i < petals; i++) {
          const a = (i / petals) * Math.PI * 2 + nowSec * 0.5;
          ctx.save();
          ctx.translate(0, -10 + hover * 0.5);
          ctx.rotate(a);
          ctx.fillStyle = i % 2 === 0 ? '#db2777' : '#f43f5e';
          ctx.beginPath();
          ctx.ellipse(9, 0, 7.5, 3.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -10 + hover * 0.5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (t.branch === 'A') {
        // Lança do Raio do Dragão Antigo (Vermelho Carmesim)
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(0, -26);
        ctx.stroke();
        // Garras dracônicas segurando o núcleo de raio
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -14, 11, 0.2, Math.PI - 0.2, true);
        ctx.stroke();
        // Orbe elétrico carmesim
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(0, -18 + hover, 5.5 + Math.sin(nowSec * 12) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-7, -18);
        ctx.lineTo(-2, -23);
        ctx.lineTo(3, -15);
        ctx.lineTo(8, -21);
        ctx.stroke();
      } else {
        // Altar Arcano Base: Pilares gêmeos + Orbe Violeta levitando
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(-11, -15, 4, 17);
        ctx.fillRect(7, -15, 4, 17);

        const g = ctx.createRadialGradient(0, -14 + hover, 1, 0, -14 + hover, 15);
        g.addColorStop(0, '#fae8ff');
        g.addColorStop(0.5, '#c084fc');
        g.addColorStop(1, 'rgba(147,51,234,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -14 + hover, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f5d0fe';
        ctx.beginPath();
        ctx.arc(0, -14 + hover, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (t.type === 'shrine') {
      // === SANTUÁRIO DA GRAÇA (Capela Dourada / Catedral das Runas / Sino Espectral) ===
      const isBell = t.branch === 'B';

      // Colunas da capela 2.5D
      ctx.fillStyle = isBell ? '#334155' : '#92400e';
      ctx.fillRect(-12, -19, 3.5, 20);
      ctx.fillRect(8.5, -19, 3.5, 20);

      // Arco / telhado gótico da capela
      ctx.fillStyle = isBell ? '#1e293b' : '#b45309';
      ctx.beginPath();
      ctx.moveTo(-15, -17);
      ctx.lineTo(0, -31);
      ctx.lineTo(15, -17);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isBell ? '#34d399' : '#fde047';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (isBell) {
        // Sino dos Cavaleiros Espectrais balançando
        const swing = Math.sin(nowSec * 3.5) * 0.2;
        ctx.save();
        ctx.translate(0, -17);
        ctx.rotate(swing);
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-7, 10);
        ctx.lineTo(7, 10);
        ctx.lineTo(5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ecfdf5';
        ctx.beginPath();
        ctx.arc(0, 11, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Grande Runa / Símbolo da Graça flutuando no centro
        const hover = Math.sin(nowSec * 3) * 1.8;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -9 + hover, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -17 + hover);
        ctx.lineTo(0, -1 + hover);
        ctx.moveTo(-7, -9 + hover);
        ctx.lineTo(7, -9 + hover);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Gemas de nível 3D na frente da base
    if (!opts.hidePips) {
      for (let i = 0; i < level; i++) {
        const ox = (i - (level - 1) / 2) * 7.2;
        ctx.fillStyle = level >= 4 ? '#fef08a' : mainColor;
        ctx.beginPath();
        ctx.arc(ox, 10, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#09080b';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  /* ========================================================================
     3. ESPÍRITOS DE CINZA / CAVALEIROS ESPECTRAIS (2.5D + SPRITE REALISTA)
     ======================================================================== */
  art.drawSummon25D = function (ctx, s, nowSec) {
    const spriteId = s.elite ? 'summon_elite' : 'summon_spirit';
    const spriteImg = getLoadedSprite(spriteId);
    const sheet = getLoadedSheet(spriteId);
    const atk = s.attackAnim || 0;
    const facing = s.facing || 1;

    if (spriteImg || sheet) {
      const cfg = SPRITE_CONFIG[spriteId];
      const sz = cfg.size;

      ctx.save();
      ctx.translate(s.x, s.y);

      // Aura espectral no chão + sombra de contato justa sob os pés
      const auraG = ctx.createRadialGradient(0, 1.5, 2, 0, 1.5, sz * 0.44);
      if (s.elite) {
        auraG.addColorStop(0, 'rgba(250, 204, 21, 0.36)');
        auraG.addColorStop(0.65, 'rgba(217, 119, 6, 0.14)');
        auraG.addColorStop(1, 'rgba(250, 204, 21, 0)');
      } else {
        auraG.addColorStop(0, 'rgba(125, 211, 252, 0.34)');
        auraG.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
        auraG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }
      ctx.fillStyle = auraG;
      ctx.beginPath();
      ctx.ellipse(0, 2, sz * 0.44, sz * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      drawSoftShadow(ctx, 2.5, 2.5, cfg.shadowRx * 1.04, cfg.shadowRy * 0.88, 0.34);
      drawSoftShadow(ctx, 0, 1.2, cfg.shadowRx * 0.78, cfg.shadowRy * 0.62, 0.68);

      // Movimento real quadro-a-quadro ao marchar com pés ancorados no solo; postura firme em combate
      const isMoving = !!s.isMoving;
      const idleScaleY = isMoving ? 1 : (1 + Math.sin(nowSec * 3.8 + s.id) * 0.018);
      const lungeX = facing * atk * 6.0;
      ctx.save();
      ctx.translate(lungeX, 0);
      ctx.scale(facing, idleScaleY);
      if (atk > 0.02) ctx.rotate(atk * 0.16);
      ctx.globalAlpha = s.elite ? 0.96 : 0.92;
      const flashCol = s.elite ? 'rgba(254,240,138,0.28)' : 'rgba(186,230,253,0.28)';

      if (isMoving && sheet) {
        const norm = (((s.walkPhase || 0) / (Math.PI * 2)) % 1 + 1) % 1;
        const fIdx = Math.floor(norm * sheet.frames) % sheet.frames;
        const anchorY = getGroundedAnchorY(spriteId, fIdx, sheet.frames);
        drawPaintedSprite(ctx, sheet.img, sz, atk > 0.6 ? 0.3 : 0, flashCol, fIdx, sheet.frames, anchorY, 2.0);
      } else if (spriteImg) {
        const anchorY = getGroundedAnchorY(spriteId, -1, 1);
        drawPaintedSprite(ctx, spriteImg, sz, atk > 0.6 ? 0.3 : 0, flashCol, -1, 1, anchorY, 2.0);
      } else if (sheet) {
        const anchorY = getGroundedAnchorY(spriteId, 0, sheet.frames);
        drawPaintedSprite(ctx, sheet.img, sz, atk > 0.6 ? 0.3 : 0, flashCol, 0, sheet.frames, anchorY, 2.0);
      }

      // Arco luminoso de golpe ao atacar
      if (atk > 0.2) {
        ctx.strokeStyle = s.elite ? `rgba(254, 240, 138, ${atk * 0.85})` : `rgba(186, 230, 253, ${atk * 0.85})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(10, -sz * 0.44, 14, -1.1, 0.85);
        ctx.stroke();
      }
      ctx.restore();

      // Barra de vida fina Soulsborne
      const ratio = Math.max(0, s.hp / s.maxHp);
      const bw = 24;
      const by = -sz * 0.96 - 4;
      ctx.fillStyle = 'rgba(6, 5, 8, 0.85)';
      ctx.fillRect(-bw / 2 - 1, by - 1, bw + 2, 5);
      ctx.fillStyle = s.elite ? '#facc15' : '#38bdf8';
      ctx.fillRect(-bw / 2, by, bw * ratio, 3);

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(s.x, s.y);
    const main = s.elite ? '#34d399' : '#7dd3fc';
    const bright = s.elite ? '#a7f3d0' : '#e0f2fe';

    // Sombra espectral
    ctx.fillStyle = s.elite ? 'rgba(16, 185, 129, 0.28)' : 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    // Manto etéreo
    ctx.fillStyle = s.elite ? 'rgba(52, 211, 153, 0.72)' : 'rgba(125, 211, 252, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-7, 5);
    ctx.lineTo(-5, -9);
    ctx.lineTo(5, -9);
    ctx.lineTo(7, 5);
    ctx.lineTo(3, 2);
    ctx.lineTo(0, 6);
    ctx.lineTo(-3, 2);
    ctx.closePath();
    ctx.fill();

    // Elmo medieval de cavaleiro
    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(0, -11, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -12, 6, 1.8); // viseira

    // Penacho para Cavaleiros Elite
    if (s.elite) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(-8, -19, -9, -11);
      ctx.lineTo(-3, -13);
      ctx.closePath();
      ctx.fill();
    }

    // Escudo (esquerda) e Espada brilhante (direita)
    ctx.fillStyle = main;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, -7);
    ctx.lineTo(-3, -7);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 3);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(10, -13);
    ctx.stroke();

    // Barra de vida
    const ratio = Math.max(0, s.hp / s.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(-10, -21, 20, 3.2);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(-10, -21, 20 * ratio, 3.2);

    ctx.restore();
  };

  /* ========================================================================
     4. MONSTROS 2.5D (10 Inimigos Únicos + 11 Bosses Monumentais — Sprites Realistas)
     ======================================================================== */
  art.drawMonster25D = function (ctx, e, nowSec, opts = {}) {
    const id = e.defId || e.id;
    const spriteImg = getLoadedSprite(id);
    const sheet = opts.staticPortrait ? null : getLoadedSheet(id);
    const hasArt = !!(sheet || spriteImg);
    const cfg = SPRITE_CONFIG[id] || { size: e.isBoss ? 84 : 50, shadowRx: e.radius * 1.25, shadowRy: e.radius * 0.6 };
    const isFloater = !!cfg.float;
    const isWinged = !!cfg.wings;
    const isBlocked = !!e.blockedBy;
    const isGrounded = !e.flying && !isFloater;

    const hover = e.flying
      ? -18 + Math.sin(nowSec * (isWinged ? 5.6 : 3.8) + (e.id || 0)) * (isWinged ? 3.5 : 2.8)
      : isFloater
        ? -4 + Math.sin(nowSec * 3.4 + (e.id || 0)) * 2.2
        : 0;
    const walk = Math.sin(e.walkPhase || nowSec * 6);
    // Quando há sprite sheet quadro-a-quadro (ou criatura em combate), não aplica quique artificial vertical
    const bounce = (sheet || isBlocked || e.flying || isFloater)
      ? 0
      : Math.abs(walk) * (cfg.bounceAmp || (e.isBoss ? 2.4 : 1.6));
    const facing = e.facing || 1;
    const alpha = e.stealth && !e.revealed ? 0.3 : 1.0;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (opts.scale) ctx.scale(opts.scale, opts.scale);

    // 1. Sombra realista no solo (contato firme sob as solas dos pés para terrestres; afastada para voadores)
    if (!opts.hideShadow) {
      const stridePulse = sheet && !isBlocked ? (1 - Math.abs(Math.sin(e.walkPhase || 0)) * 0.05) : 1;
      const altScale = e.flying ? (1 - Math.abs(hover) * 0.006) : stridePulse;
      const sRx = (hasArt ? cfg.shadowRx : e.radius * (e.flying ? 1.05 : 1.28)) * altScale;
      const sRy = (hasArt ? cfg.shadowRy : e.radius * (e.flying ? 0.5 : 0.64)) * altScale;
      if (e.flying) {
        drawSoftShadow(ctx, e.x + 3, e.y + 11, sRx, sRy, 0.44);
      } else if (isFloater) {
        drawSoftShadow(ctx, e.x + 2, e.y + 5, sRx, sRy, 0.50);
      } else {
        // Camada 1: sombra projetada direcional suave; Camada 2: oclusão ambiental escura colada aos pés
        drawSoftShadow(ctx, e.x + 3, e.y + 2.5, sRx * 1.06, sRy * 0.90, 0.38);
        drawSoftShadow(ctx, e.x, e.y + 1.2, sRx * 0.80, sRy * 0.62, 0.74);
      }
    }

    const combatLunge = isBlocked ? Math.max(0, Math.sin(nowSec * 6.5 + (e.id || 0))) * 2.6 : 0;
    ctx.translate(e.x + facing * combatLunge, e.y + hover - bounce);

    // Aura cinematográfica de Boss / Fase II com brasas orbitando
    if (e.isBoss) {
      const auraBase = hasArt ? cfg.size * 0.52 : e.radius * 1.65;
      const auraR = auraBase + Math.sin(nowSec * 4.8) * 4.2;
      const auraCy = hasArt ? -cfg.size * 0.44 : -8;
      const g = ctx.createRadialGradient(0, auraCy, auraBase * 0.16, 0, auraCy, auraR);
      g.addColorStop(0, e.phase2Active ? 'rgba(255, 165, 52, 0.52)' : 'rgba(185, 28, 38, 0.34)');
      g.addColorStop(0.58, e.phase2Active ? 'rgba(220, 48, 22, 0.2)' : 'rgba(120, 16, 28, 0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, auraCy, auraR, 0, Math.PI * 2);
      ctx.fill();

      if (e.phase2Active) {
        for (let em = 0; em < 6; em++) {
          const ang = nowSec * 2.8 + em * 1.05;
          const ex = Math.cos(ang) * (auraBase * 0.78);
          const ey = auraCy + Math.sin(ang * 1.4) * (auraBase * 0.52);
          ctx.fillStyle = em % 2 === 0 ? '#fef08a' : '#fb923c';
          ctx.beginPath();
          ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Aura especial quando o Boss está sob Buff Próprio ativo (Enxerto, Lua Cheia, Ordem Áurea, Chama, Eclipse)
      if (e.selfBuff && e.selfBuff.timer > 0) {
        const sb = e.selfBuff;
        const frac = Math.max(0, Math.min(1, sb.timer / Math.max(0.1, sb.maxTimer || 4)));
        const pulse = 0.78 + 0.22 * Math.sin(nowSec * 7.5);
        ctx.save();
        ctx.strokeStyle = sb.color || '#facc15';
        ctx.globalAlpha = 0.85 * pulse;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, auraCy, auraBase * 0.88, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.stroke();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 3, auraBase * 0.85, auraBase * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Espelha horizontalmente conforme direção do movimento + animação quadro-a-quadro real
    ctx.save();
    ctx.scale(facing, 1);

    if (hasArt) {
      const recoilTilt = e.hitFlash > 0.05 ? -e.hitFlash * 0.075 : 0;
      const smashPct = e.smashTarget && e.smashCharge > 0
        ? Math.min(1, e.smashCharge / Math.max(0.1, e.smashWindup || 0.85))
        : 0;
      const flashCol = e.frostTimer > 0
        ? `rgba(186, 230, 253, ${Math.min(0.65, e.hitFlash * 0.6)})`
        : e.rotTimer > 0
          ? `rgba(244, 114, 182, ${Math.min(0.65, e.hitFlash * 0.6)})`
          : `rgba(255, 240, 210, ${Math.min(0.75, e.hitFlash * 0.68)})`;

      const groundSink = isGrounded && !opts.staticPortrait ? (e.isBoss ? 3.0 : 2.2) : 0;

      if (sheet && !opts.staticPortrait) {
        if (recoilTilt !== 0) ctx.rotate(recoilTilt);
        // Pose dramática de golpe do Colosso do Eclipse quando carrega o esmagamento de torre!
        if (smashPct > 0) {
          const swingTilt = smashPct < 0.78 ? -smashPct * 0.14 : (smashPct - 0.78) * 0.95;
          const surge = 1 + Math.sin(smashPct * Math.PI) * 0.07;
          ctx.scale(surge, surge);
          ctx.rotate(swingTilt);
        }
        if (isBlocked && spriteImg && !isWinged && !isFloater) {
          // Em duelo corpo-a-corpo com Cavaleiro Espectral: postura firme + estocada (não desliza no lugar)
          if (combatLunge > 1.2) ctx.rotate(0.06);
          const anchorY = isGrounded ? getGroundedAnchorY(id, -1, 1) : 0.94;
          drawPaintedSprite(ctx, spriteImg, cfg.size, e.hitFlash || 0, flashCol, -1, 1, anchorY, groundSink);
        } else {
          // Calcula índice de quadro sincronizado à velocidade real do monstro (desacelera no Gelo, congela no Freeze!)
          let phaseRad;
          if (isWinged || isFloater) {
            phaseRad = e.animPhase !== undefined ? e.animPhase : nowSec * (cfg.cycleSpeed || 5.0);
          } else {
            const strideScale = cfg.strideScale || 1.0;
            phaseRad = (e.walkPhase || 0) * strideScale;
          }
          const norm = ((phaseRad / (Math.PI * 2)) % 1 + 1) % 1;
          const frameIdx = Math.floor(norm * sheet.frames) % sheet.frames;
          const anchorY = isGrounded ? getGroundedAnchorY(id, frameIdx, sheet.frames) : 0.94;
          drawPaintedSprite(ctx, sheet.img, cfg.size, e.hitFlash || 0, flashCol, frameIdx, sheet.frames, anchorY, groundSink);
        }
      } else if (spriteImg) {
        if (!opts.staticPortrait) {
          if (recoilTilt !== 0) ctx.rotate(recoilTilt);
          if (!isWinged && !isFloater && !isBlocked) {
            ctx.rotate(walk * (cfg.tiltAmp || 0.04));
          }
        }
        const anchorY = isGrounded && !opts.staticPortrait ? getGroundedAnchorY(id, -1, 1) : 0.94;
        drawPaintedSprite(ctx, spriteImg, cfg.size, e.hitFlash || 0, flashCol, -1, 1, anchorY, groundSink);
      }
    } else {
      if (e.isBoss) {
        drawBossModel(ctx, e, nowSec, walk);
      } else {
        drawRegularMonsterModel(ctx, e, nowSec, walk);
      }

      // Flash de impacto ao levar dano (fallback vetorial)
      if (e.hitFlash > 0.05) {
        ctx.fillStyle = `rgba(255, 240, 220, ${e.hitFlash * 0.42})`;
        ctx.beginPath();
        ctx.arc(0, -e.radius, e.radius * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Efeitos visuais de status (Gelo, Podridão, Queimadura, Stun)
    const statusR = hasArt ? Math.max(e.radius, cfg.size * 0.34) : e.radius;
    if (e.freezeTimer > 0) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.32)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-statusR, 4);
      ctx.lineTo(-statusR * 0.72, -statusR * 1.6);
      ctx.lineTo(0, -statusR * 2.0);
      ctx.lineTo(statusR * 0.78, -statusR * 1.4);
      ctx.lineTo(statusR, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.slowTimer > 0 || e.frostTimer > 0) {
      ctx.strokeStyle = 'rgba(108, 200, 245, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 3, statusR + 4, statusR * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.rotTimer > 0) {
      ctx.strokeStyle = 'rgba(219, 39, 119, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(0, 2, statusR + 6, statusR * 0.54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (e.burnTimer > 0) {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.88)';
      ctx.beginPath();
      ctx.arc(Math.sin(nowSec * 14) * 7, -statusR * 1.45, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(Math.sin(nowSec * 14) * 7, -statusR * 1.45, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (e.stunTimer > 0) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', Math.sin(nowSec * 9) * 8, -(spriteImg ? cfg.size * 0.96 : e.radius * 1.75));
    }

    // Barra de vida fina estilo Elden Ring / Dark Souls (oculta nos retratos do Bestiário)
    if (!opts.hideBars) {
      const bw = e.isBoss ? 64 : Math.max(28, e.radius * 2.25);
      const bh = e.isBoss ? 5.2 : 3.6;
      const by = spriteImg
        ? -(cfg.size * 0.94) - (e.isBoss ? 10 : 7)
        : -e.radius * (e.isBoss ? 1.9 : 1.78) - 6;

      ctx.fillStyle = 'rgba(6, 5, 8, 0.88)';
      ctx.fillRect(-bw / 2 - 1.5, by - 1.5, bw + 3, bh + 3);
      ctx.strokeStyle = e.isBoss ? 'rgba(212, 175, 90, 0.78)' : 'rgba(155, 138, 108, 0.45)';
      ctx.lineWidth = 0.85;
      ctx.strokeRect(-bw / 2 - 1.5, by - 1.5, bw + 3, bh + 3);

      const hpRatio = Math.max(0, e.hp / e.maxHp);
      const hpGrad = ctx.createLinearGradient(-bw / 2, by, -bw / 2 + bw * hpRatio, by);
      if (e.isBoss) {
        hpGrad.addColorStop(0, '#6e1018');
        hpGrad.addColorStop(0.7, '#b91c2b');
        hpGrad.addColorStop(1, '#ef4444');
      } else {
        hpGrad.addColorStop(0, '#7c1720');
        hpGrad.addColorStop(1, '#d63340');
      }
      ctx.fillStyle = hpGrad;
      ctx.fillRect(-bw / 2, by, bw * hpRatio, bh);

      // Brilho fino superior na barra de vida
      ctx.fillStyle = 'rgba(255, 220, 210, 0.28)';
      ctx.fillRect(-bw / 2, by, bw * hpRatio, 1);

      if (e.shield > 0) {
        const sRatio = Math.min(1, e.shield / e.maxHp);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(-bw / 2, by - 3.6, bw * sRatio, 2.2);
      }
      if (e.bleedMeter > 0) {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-bw / 2, by + bh + 1.8, bw * Math.min(1, e.bleedMeter / 100), 1.8);
      }
    }

    ctx.restore();
  };

  /* -------------------- 10 INIMIGOS REGULARES (MODELOS 2.5D) -------------------- */
  function drawRegularMonsterModel(ctx, e, nowSec, walk) {
    const id = e.defId || e.id;
    const leg = walk * 3.5;

    switch (id) {
      case 'hollow': {
        // Vazio Errante: morto-vivo curvado com trapos, espada quebrada e escudo de tábuas
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-3, -2); ctx.lineTo(-3 - leg, 5);
        ctx.moveTo(3, -2); ctx.lineTo(3 + leg, 5);
        ctx.stroke();

        // Trapinho / túnica suja
        ctx.fillStyle = '#4b5563';
        ctx.beginPath();
        ctx.moveTo(-6, -12); ctx.lineTo(6, -11); ctx.lineTo(7, 1); ctx.lineTo(-7, 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Cabeça cadavérica pálida
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(2, -16, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Olhos fundos brilhantes
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(3, -17.5, 2, 1.6);

        // Espada quebrada enferrujada
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, -8); ctx.lineTo(14, -15 + walk * 1.5);
        ctx.stroke();
        // Escudo velho
        ctx.fillStyle = '#5c4033';
        ctx.fillRect(-8, -11, 5, 9);
        break;
      }

      case 'hound': {
        // Cão das Cinzas: fera quadrúpede esquelética/carbonizada correndo
        const gal = walk * 4.5;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7, -3); ctx.lineTo(-10 - gal, 4);
        ctx.moveTo(-4, -3); ctx.lineTo(-5 + gal, 4);
        ctx.moveTo(6, -4); ctx.lineTo(9 + gal, 4);
        ctx.moveTo(4, -4); ctx.lineTo(5 - gal, 4);
        ctx.stroke();

        // Cauda arrepiada
        ctx.strokeStyle = '#9a3412';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-9, -6); ctx.quadraticCurveTo(-15, -12, -13, -15);
        ctx.stroke();

        // Corpo magro com costelas em brasa
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.ellipse(0, -6, 10, 4.8, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1;
        for (let r = -4; r <= 2; r += 3) {
          ctx.beginPath(); ctx.moveTo(r, -9); ctx.lineTo(r - 1, -3); ctx.stroke();
        }

        // Focinho e orelhas pontudas
        ctx.fillStyle = '#9a3412';
        ctx.beginPath();
        ctx.moveTo(7, -10); ctx.lineTo(15, -7); ctx.lineTo(13, -4); ctx.lineTo(6, -5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(7, -10); ctx.lineTo(6, -15); ctx.lineTo(10, -10);
        ctx.fill();
        // Olho flamejante
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(10.5, -8.2, 1.5, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case 'skeleton': {
        // Esqueleto Reanimado: ossos brancos, costelas, crânio e cimitarra curva
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-2.5, -2); ctx.lineTo(-3 - leg, 5);
        ctx.moveTo(2.5, -2); ctx.lineTo(3 + leg, 5);
        ctx.moveTo(0, -13); ctx.lineTo(0, -2);
        // Costelas
        ctx.moveTo(-4, -11); ctx.lineTo(4, -11);
        ctx.moveTo(-3.5, -8); ctx.lineTo(3.5, -8);
        ctx.moveTo(-3, -5); ctx.lineTo(3, -5);
        ctx.stroke();

        // Crânio
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0.5, -17, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Olhos necromânticos ciano
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(1.5, -18, 2.2, 2);

        // Cimitarra de Carthus curva
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(5, -9);
        ctx.quadraticCurveTo(15, -13, 13, -22 + walk * 1.5);
        ctx.stroke();
        // Broquel redondo
        ctx.fillStyle = '#64748b';
        ctx.beginPath(); ctx.arc(-6, -8, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1e293b'; ctx.stroke();
        break;
      }

      case 'knight': {
        // Cavaleiro de Lothric: capa vermelha, armadura pesada, elmo com penacho, escudo e espada
        // Capa esvoaçante
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-4, -15);
        ctx.lineTo(-13, -2 + walk * 1.5);
        ctx.lineTo(-6, 3);
        ctx.lineTo(2, -12);
        ctx.closePath();
        ctx.fill();

        // Pernas blindadas
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-3, -3); ctx.lineTo(-3 - leg, 5);
        ctx.moveTo(3, -3); ctx.lineTo(3 + leg, 5);
        ctx.stroke();

        // Peitoral de aço + ombreiras
        const armorG = ctx.createLinearGradient(-7, -15, 7, 0);
        armorG.addColorStop(0, '#cbd5e1');
        armorG.addColorStop(0.5, '#64748b');
        armorG.addColorStop(1, '#1e293b');
        ctx.fillStyle = armorG;
        ctx.fillRect(-7, -15, 14, 13);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-7, -15, 14, 13);

        // Elmo fechado + penacho carmesim
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-4.5, -14.5);
        ctx.lineTo(-4.5, -21.5);
        ctx.quadraticCurveTo(0.2, -25.5, 5, -21.5);
        ctx.lineTo(5, -14.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, -20.5, 5, 1.8);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-1, -24); ctx.quadraticCurveTo(-9, -28, -11, -19); ctx.lineTo(-4, -21);
        ctx.closePath();
        ctx.fill();

        // Escudo grande com cruz dourada
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(2, -13); ctx.lineTo(10, -13); ctx.lineTo(10, -4); ctx.lineTo(6, 1); ctx.lineTo(2, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Espada longa erguida
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(8, -11); ctx.lineTo(15, -24);
        ctx.stroke();
        break;
      }

      case 'gargoyle': {
        // Gárgula de Pedra (VOADOR): demônio alado de pedra com chifres e alabarda
        const flap = Math.sin(nowSec * 14 + (e.id || 0)) * 9;

        // Asas de morcego de pedra
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        // Asa traseira
        ctx.beginPath();
        ctx.moveTo(-2, -10);
        ctx.lineTo(-20, -22 + flap);
        ctx.lineTo(-16, -6 + flap * 0.5);
        ctx.lineTo(-8, -3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Asa dianteira
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(2, -10);
        ctx.lineTo(18, -23 + flap);
        ctx.lineTo(15, -7 + flap * 0.5);
        ctx.lineTo(6, -3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Cauda demoníaca
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-5, -2); ctx.quadraticCurveTo(-13, 5, -15, 0);
        ctx.stroke();

        // Torso musculoso de pedra azulada
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(0, -8, 7.5, 9, 0.1, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Cabeça com chifres
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(2, -18, 5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -21); ctx.lineTo(-4, -27);
        ctx.moveTo(4, -21); ctx.lineTo(8, -26);
        ctx.stroke();
        // Olhos azul-elétrico
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(4, -18, 1.7, 0, Math.PI * 2); ctx.fill();

        // Alabarda
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, 4); ctx.lineTo(14, -14);
        ctx.stroke();
        break;
      }

      case 'cleric': {
        // Clérigo Caído: vestes sagradas rasgadas, mitra dourada e cajado com auréola
        // Manto longo
        ctx.fillStyle = '#422006';
        ctx.beginPath();
        ctx.moveTo(-7, 5); ctx.lineTo(-5, -14); ctx.lineTo(5, -14); ctx.lineTo(8, 5);
        ctx.closePath();
        ctx.fill();
        // Estola dourada
        ctx.fillStyle = '#eab308';
        ctx.fillRect(-2, -13, 4, 16);

        // Cabeça + Mitra pontuda
        ctx.fillStyle = '#d6d3d1';
        ctx.beginPath(); ctx.arc(0, -17, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ca8a04';
        ctx.beginPath();
        ctx.moveTo(-5, -19); ctx.lineTo(0, -28); ctx.lineTo(5, -19);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Cajado com anel dourado pulsante
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(8, 4); ctx.lineTo(10, -20);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(10, -23, 3.8 + Math.sin(nowSec * 6) * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'troll': {
        // Troll das Cinzas: gigante corcunda de pedra com peito oco em brasa (Elden Ring!) e espadão
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-6, -3); ctx.lineTo(-7 - leg * 0.8, 6);
        ctx.moveTo(6, -3); ctx.lineTo(7 + leg * 0.8, 6);
        ctx.stroke();

        // Tronco colossal corcunda
        const bodyG = ctx.createRadialGradient(-3, -16, 3, 0, -14, 16);
        bodyG.addColorStop(0, '#78716c');
        bodyG.addColorStop(1, '#292524');
        ctx.fillStyle = bodyG;
        ctx.beginPath();
        ctx.ellipse(0, -14, 13.5, 13, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0c0a09';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Cavidade no peito com placa e brilho de brasa!
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.ellipse(3, -12, 4.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(3, -12, 2.5 + Math.sin(nowSec * 6) * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Cabeça brutal com chifres
        ctx.fillStyle = '#57534e';
        ctx.beginPath();
        ctx.arc(6, -24, 6.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(8, -25, 2.6, 1.8);

        // Grande Espada de Troll nas costas/mão
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(9, -12); ctx.lineTo(22, -28 + walk * 2); ctx.lineTo(25, -24 + walk * 2); ctx.lineTo(12, -9);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        break;
      }

      case 'assassin': {
        // Faca Negra: assassina esguia encapuzada com véu prateado e adaga da Runa da Morte
        // Véu espectral fluindo para trás
        ctx.fillStyle = 'rgba(129, 140, 248, 0.45)';
        ctx.beginPath();
        ctx.moveTo(-2, -17);
        ctx.quadraticCurveTo(-16, -12 + walk * 2, -18, 2);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();

        // Corpo esguio inclinado para frente (corrida ágil)
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-5, 3); ctx.lineTo(1, -14); ctx.lineTo(8, -11); ctx.lineTo(3, 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Capuz pontudo
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(-2, -19); ctx.lineTo(8, -19); ctx.lineTo(5, -13); ctx.lineTo(-4, -14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0e7ff';
        ctx.fillRect(4, -17, 2.2, 1.4);

        // Adaga curva da Runa da Morte (brilho vermelho-negro!)
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(7, -8); ctx.quadraticCurveTo(14, -11, 17, -6);
        ctx.stroke();
        break;
      }

      case 'necromancer': {
        // Necromante do Abismo: feiticeiro flutuante com manto roxo, máscara de crânio e cajado
        const floatY = Math.sin(nowSec * 4.5 + (e.id || 0)) * 2.5;
        ctx.translate(0, floatY);

        // Manto sombrio esfarrapado
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.moveTo(-8, 4); ctx.lineTo(-5, -15); ctx.lineTo(5, -15); ctx.lineTo(8, 4);
        ctx.lineTo(4, 1); ctx.lineTo(0, 5); ctx.lineTo(-4, 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Capuz e máscara de osso
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath(); ctx.arc(0, -18, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath(); ctx.arc(1.5, -18, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(2, -19, 2, 1.6);

        // Cajado abissal com orbe roxo orbitando
        ctx.strokeStyle = '#581c87';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(11, -21); ctx.stroke();
        ctx.fillStyle = '#e879f9';
        ctx.beginPath(); ctx.arc(11, -23, 3.8 + Math.sin(nowSec * 8) * 0.8, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case 'crucible': {
        // Cavaleiro do Crisol: armadura bronze-cobre ornamentada, elmo de chifres/machado e escudão
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(-4, -3); ctx.lineTo(-4 - leg, 6);
        ctx.moveTo(4, -3); ctx.lineTo(4 + leg, 6);
        ctx.stroke();

        // Capa bronze escura
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.moveTo(-5, -18); ctx.lineTo(-14, 2); ctx.lineTo(-4, 3);
        ctx.closePath();
        ctx.fill();

        // Peitoral largo bronze-dourado
        const cg = ctx.createLinearGradient(-9, -18, 9, 0);
        cg.addColorStop(0, '#f59e0b');
        cg.addColorStop(0.5, '#b45309');
        cg.addColorStop(1, '#451a03');
        ctx.fillStyle = cg;
        ctx.fillRect(-9, -18, 18, 16);
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-9, -18, 18, 16);

        // Elmo icônico do Crisol com crista de chifres/machado
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(0, -23, 6, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-6, -25); ctx.lineTo(-9, -34); ctx.lineTo(-1, -28);
        ctx.lineTo(2, -35); ctx.lineTo(6, -26);
        ctx.closePath();
        ctx.fill();

        // Grande escudo do Crisol + Espadão
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(3, -16); ctx.lineTo(13, -16); ctx.lineTo(13, -3); ctx.lineTo(8, 3); ctx.lineTo(3, -3);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(10, -13); ctx.lineTo(19, -29); ctx.stroke();
        break;
      }

      default: {
        ctx.fillStyle = e.color || '#9ca3af';
        ctx.beginPath();
        ctx.arc(0, -10, e.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* -------------------- 10 BOSSES EXCLUSIVOS (MODELOS 2.5D MONUMENTAIS) -------------------- */
  function drawBossModel(ctx, e, nowSec, walk) {
    const id = e.defId || e.id;
    const p2 = !!e.phase2Active;
    const leg = walk * 4.5;

    switch (id) {
      case 'boss_executioner': {
        // O Carrasco da Vila: gigante encapuzado com máscara de ferro e machadão ensanguentado
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-6, -4); ctx.lineTo(-7 - leg, 8);
        ctx.moveTo(6, -4); ctx.lineTo(7 + leg, 8);
        ctx.stroke();

        // Manto de couro ensanguentado
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.moveTo(-14, 4); ctx.lineTo(-11, -22); ctx.lineTo(11, -22); ctx.lineTo(14, 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#09080b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Capuz pontudo + Máscara de ferro
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-8, -22); ctx.lineTo(0, -39); ctx.lineTo(9, -22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-4, -29, 9, 7);
        ctx.fillStyle = p2 ? '#fef08a' : '#ef4444';
        ctx.fillRect(0, -27, 2.5, 2);
        ctx.fillRect(3.5, -27, 2.5, 2);

        // Machado colossal de carrasco (em chamas na Fase 2!)
        ctx.strokeStyle = '#57534e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(9, -12); ctx.lineTo(26, -34 + walk * 2);
        ctx.stroke();
        ctx.fillStyle = p2 ? '#f97316' : '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(21, -30 + walk * 2);
        ctx.quadraticCurveTo(34, -36 + walk * 2, 31, -18 + walk * 2);
        ctx.lineTo(19, -23 + walk * 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        break;
      }

      case 'boss_ent': {
        // Ente da Podridão Antiga: árvore-monstro ambulante com raízes, chifres de galhos e olhos verdes
        // Pernas-raízes
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-8, -4); ctx.lineTo(-12 - leg, 8);
        ctx.moveTo(0, -4); ctx.lineTo(0, 9);
        ctx.moveTo(8, -4); ctx.lineTo(12 + leg, 8);
        ctx.stroke();

        // Tronco monstruoso retorcido
        ctx.fillStyle = '#3f2e1d';
        ctx.beginPath();
        ctx.moveTo(-14, 3); ctx.lineTo(-16, -24); ctx.lineTo(0, -30); ctx.lineTo(15, -24); ctx.lineTo(13, 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1a2e05';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Galhos-chifres + copa tóxica
        ctx.strokeStyle = '#4d7c0f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-10, -25); ctx.lineTo(-22, -40);
        ctx.moveTo(10, -25); ctx.lineTo(22, -39);
        ctx.moveTo(0, -28); ctx.lineTo(2, -43);
        ctx.stroke();
        ctx.fillStyle = p2 ? '#a3e635' : '#65a30d';
        ctx.beginPath();
        ctx.arc(-18, -36, 7, 0, Math.PI * 2);
        ctx.arc(18, -35, 7, 0, Math.PI * 2);
        ctx.arc(0, -39, 8, 0, Math.PI * 2);
        ctx.fill();

        // Rosto oco brilhante na casca
        ctx.fillStyle = '#bef264';
        ctx.beginPath();
        ctx.arc(-4, -18, 2.8, 0, Math.PI * 2);
        ctx.arc(6, -18, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a2e05';
        ctx.beginPath();
        ctx.ellipse(1, -10, 6, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'boss_leech': {
        // Lorde Sanguessuga: abominação segmentada do pântano com bocarra dentada e pústulas
        const slither = Math.sin(nowSec * 6) * 3;
        // Segmentos traseiros
        for (let s = 3; s >= 0; s--) {
          const sx = -s * 8;
          const sy = -8 + Math.sin(nowSec * 6 - s) * 3;
          const sr = 12 - s * 1.4;
          ctx.fillStyle = s % 2 === 0 ? '#9d174d' : '#be185d';
          ctx.beginPath();
          ctx.ellipse(sx, sy, sr, sr * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#3b071e';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          // Pústulas brilhantes
          ctx.fillStyle = p2 ? '#fef08a' : '#f472b6';
          ctx.beginPath();
          ctx.arc(sx, sy - sr * 0.4, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // Cabeça erguida com bocarra circular cheia de dentes
        ctx.fillStyle = '#831843';
        ctx.beginPath();
        ctx.arc(11, -18 + slither * 0.4, 11, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1f0510';
        ctx.beginPath();
        ctx.arc(15, -17 + slither * 0.4, 6.2, 0, Math.PI * 2);
        ctx.fill();
        // Dentes brancos
        ctx.fillStyle = '#f8fafc';
        for (let t = 0; t < 6; t++) {
          const a = (t / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(15 + Math.cos(a) * 5, -17 + slither * 0.4 + Math.sin(a) * 5, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'boss_wolnir': {
        // Alto Lorde Wolnir: crânio gigante coroado emergindo de névoa abissal com braceletes dourados!
        // Névoa roxa abissal na base
        const mist = ctx.createRadialGradient(0, -4, 4, 0, -4, 26);
        mist.addColorStop(0, 'rgba(88, 28, 135, 0.85)');
        mist.addColorStop(1, 'rgba(15, 10, 25, 0)');
        ctx.fillStyle = mist;
        ctx.beginPath(); ctx.ellipse(0, -2, 26, 14, 0, 0, Math.PI * 2); ctx.fill();

        // Mãos esqueléticas com os 3 braceletes dourados!
        for (const side of [-1, 1]) {
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.ellipse(side * 16, -6 + walk * side * 2, 6, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(side * 14, -9 + walk * side * 2, 4.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crânio colossal
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(0, -20, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-8, -11, 16, 7); // mandíbula
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Coroa dourada de Wolnir
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(-12, -30); ctx.lineTo(-9, -42); ctx.lineTo(-3, -34);
        ctx.lineTo(0, -44); ctx.lineTo(3, -34); ctx.lineTo(9, -42); ctx.lineTo(12, -30);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Órbitas abissais brilhantes
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-4.5, -21, 3.6, 0, Math.PI * 2);
        ctx.arc(5.5, -21, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p2 ? '#f43f5e' : '#c084fc';
        ctx.beginPath();
        ctx.arc(-4.5, -21, 1.8, 0, Math.PI * 2);
        ctx.arc(5.5, -21, 1.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'boss_godrick': {
        // Godrick, o Enxertado: semideus gigante de manto real, múltiplos braços e Cabeça de Dragão na Fase 2!
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-16, 5); ctx.lineTo(-13, -24); ctx.lineTo(12, -24); ctx.lineTo(15, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Braços extras enxertados nas costas
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-11, -18); ctx.lineTo(-22, -25 + walk * 2);
        ctx.moveTo(-11, -12); ctx.lineTo(-23, -12 - walk * 2);
        ctx.stroke();

        // Cabeça branca com coroa dourada
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath(); ctx.arc(0, -29, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-7, -34); ctx.lineTo(-4, -43); ctx.lineTo(0, -36); ctx.lineTo(4, -43); ctx.lineTo(7, -34);
        ctx.closePath();
        ctx.fill();

        // Machado dourado de Godrick
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(25, -33); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(21, -29); ctx.lineTo(32, -33); ctx.lineTo(28, -19); ctx.lineTo(18, -22);
        ctx.closePath();
        ctx.fill();

        // FASE 2: Cabeça de Dragão enxertada cuspindo fogo!
        if (p2) {
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.ellipse(16, -8, 10, 6.5, 0.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(24, -8); ctx.lineTo(36, -13 + Math.sin(nowSec * 18) * 3); ctx.lineTo(34, -3);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }

      case 'boss_sulyvahn': {
        // Pontífice Sulyvahn: túnica escura real, coroa espinhosa e DUAS espadas (Fogo + Lua Roxa)!
        if (p2) {
          // Asas sombrias espectrais na Fase 2
          ctx.fillStyle = 'rgba(139, 92, 246, 0.45)';
          ctx.beginPath();
          ctx.moveTo(-4, -18); ctx.lineTo(-26, -34); ctx.lineTo(-18, -8); ctx.closePath();
          ctx.moveTo(4, -18); ctx.lineTo(26, -34); ctx.lineTo(18, -8); ctx.closePath();
          ctx.fill();
        }

        // Manto alto de Irithyll
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(-11, 6); ctx.lineTo(-8, -24); ctx.lineTo(8, -24); ctx.lineTo(11, 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Máscara e coroa de espinhos dourada
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(0, -29, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.8;
        for (let sp = -2; sp <= 2; sp++) {
          ctx.beginPath(); ctx.moveTo(sp * 2.5, -33); ctx.lineTo(sp * 4.5, -42); ctx.stroke();
        }

        // Espada Profana (Fogo Laranja — direita)
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(9, -15); ctx.lineTo(27, -29 + walk * 2); ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Espada do Julgamento (Azul/Roxo — esquerda)
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-9, -15); ctx.lineTo(-26, -24 - walk * 2); ctx.stroke();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        break;
      }

      case 'boss_rennala': {
        // Rennala, Rainha Lunar (VOADORA): levitando numa Lua Cheia com coroa alta e cetro cariano!
        const moonG = ctx.createRadialGradient(0, -18, 4, 0, -18, 28);
        moonG.addColorStop(0, 'rgba(224, 231, 255, 0.72)');
        moonG.addColorStop(0.55, 'rgba(129, 140, 248, 0.35)');
        moonG.addColorStop(1, 'rgba(129, 140, 248, 0)');
        ctx.fillStyle = moonG;
        ctx.beginPath(); ctx.arc(0, -18, 28, 0, Math.PI * 2); ctx.fill();

        // Vestes longas safira e ouro
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-12, 8); ctx.lineTo(-7, -20); ctx.lineTo(7, -20); ctx.lineTo(12, 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Cabeça + Coroa lunar altíssima da Rainha
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, -25, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(-5, -29); ctx.quadraticCurveTo(-2, -48, 6, -46);
        ctx.quadraticCurveTo(2, -37, 5, -29);
        ctx.closePath();
        ctx.fill();

        // Cetro Real Cariano + estrelas orbitando
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(11, 2); ctx.lineTo(15, -28); ctx.stroke();
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath(); ctx.arc(15, -31, 4.5, 0, Math.PI * 2); ctx.fill();

        for (let i = 0; i < 4; i++) {
          const a = nowSec * 2.5 + i * 1.57;
          ctx.fillStyle = '#e0e7ff';
          ctx.beginPath(); ctx.arc(Math.cos(a) * 20, -18 + Math.sin(a) * 8, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }

      case 'boss_rykard': {
        // Serpente Rykard: colossal serpente vulcânica enrolada com chifres, fogo e Lâmina Blasfema!
        const w = Math.sin(nowSec * 5) * 3;
        // Bobinas escamosas de serpente
        const coils = [
          { x: -15, y: -3, r: 12 },
          { x: -4, y: -8, r: 14 },
          { x: 8, y: -5, r: 13 }
        ];
        for (const c of coils) {
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        // Pescoço e cabeçorra dracônica-serpentina erguida
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.ellipse(6, -24 + w * 0.4, 13, 10, -0.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Mandíbula aberta em brasa
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(12, -23 + w * 0.4); ctx.lineTo(24, -27 + w * 0.4); ctx.lineTo(21, -18 + w * 0.4);
        ctx.closePath();
        ctx.fill();
        // Coroa de chifres
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -32); ctx.lineTo(-7, -43);
        ctx.moveTo(6, -33); ctx.lineTo(5, -45);
        ctx.stroke();
        // Lâmina Blasfema flamejante
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-27, -36); ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;
      }

      case 'boss_placidusax': {
        // Dragão Placidusax (VOADOR): Lorde Dragão antigo de 4 asas e DUAS cabeças com relâmpago!
        const flap = Math.sin(nowSec * 9.5) * 12;

        // 4 Asas majestosas dourado-escuras
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        for (const sign of [-1, 1]) {
          // Asa principal
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(sign * 34, -34 + flap);
          ctx.lineTo(sign * 28, -10 + flap * 0.5);
          ctx.lineTo(sign * 10, -6);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Asa secundária
          ctx.fillStyle = '#92400e';
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(sign * 25, -16 - flap * 0.6);
          ctx.lineTo(sign * 19, 2);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }

        // Corpo escamoso + cauda longa
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(0, -12, 13, 10, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-24, 4, -30, -4);
        ctx.stroke();

        // DUAS cabeças de dragão (marca registrada de Placidusax!)
        for (const hy of [-26, -15]) {
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(8, -14); ctx.quadraticCurveTo(16, hy, 22, hy - 3);
          ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.ellipse(24, hy - 3, 6.5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(26, hy - 4, 1.8, 0, Math.PI * 2); ctx.fill();
        }

        // Relâmpagos dourados/vermelhos crepitando
        if (p2 || Math.sin(nowSec * 14) > 0.3) {
          ctx.strokeStyle = p2 ? '#f43f5e' : '#fef08a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-18, -28); ctx.lineTo(-6, -20); ctx.lineTo(8, -32); ctx.lineTo(24, -22);
          ctx.stroke();
        }
        break;
      }

      case 'boss_radagon': {
        // Radagon da Ordem Áurea (Fase 10, Onda 5): semideus de pedra rachada com Grande Runa dourada e Martelo de Marika!
        const pulse = 0.8 + 0.2 * Math.sin(nowSec * 7);

        // Auréola geométrica da Ordem Áurea atrás de Radagon
        ctx.strokeStyle = p2 ? `rgba(254, 240, 138, ${0.72 * pulse})` : `rgba(234, 179, 8, ${0.42 * pulse})`;
        ctx.lineWidth = p2 ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.arc(0, -20, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -40); ctx.lineTo(0, 0);
        ctx.moveTo(-16, -20); ctx.lineTo(16, -20);
        ctx.stroke();

        // Cabelos longos ruivo-carmesim esvoaçando
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-4, -33);
        ctx.quadraticCurveTo(-20, -28 + walk * 2.5, -24, -10 + walk * 2);
        ctx.lineTo(-11, -14);
        ctx.quadraticCurveTo(-9, -24, -1, -28);
        ctx.closePath();
        ctx.fill();

        // Pernas esculpidas em pedra escura + saia/manto real rasgado
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-5, -2); ctx.lineTo(-6 - leg, 8);
        ctx.moveTo(5, -2); ctx.lineTo(6 + leg, 8);
        ctx.stroke();

        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.moveTo(-11, -8); ctx.lineTo(11, -8); ctx.lineTo(14, 7); ctx.lineTo(5, 3); ctx.lineTo(0, 8); ctx.lineTo(-6, 3); ctx.lineTo(-14, 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af5a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Torso divino de pedra obsidiana rachada
        const rg = ctx.createLinearGradient(-11, -26, 11, -6);
        rg.addColorStop(0, '#52525b');
        rg.addColorStop(0.55, '#27272a');
        rg.addColorStop(1, '#09090b');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-11, -24); ctx.lineTo(11, -24); ctx.lineTo(8, -7); ctx.lineTo(-8, -7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Grade dourada da Grande Runa (Elden Ring) brilhando dentro do peito rachado!
        ctx.strokeStyle = p2 ? '#fef9c3' : '#facc15';
        ctx.lineWidth = p2 ? 2.1 : 1.5;
        ctx.beginPath();
        ctx.arc(0, -16, 5.2, 0, Math.PI * 2);
        ctx.moveTo(-5, -21); ctx.lineTo(5, -11);
        ctx.moveTo(5, -21); ctx.lineTo(-5, -11);
        ctx.stroke();

        // Cabeça divina + olhos dourados ardentes
        ctx.fillStyle = '#3f3f46';
        ctx.beginPath(); ctx.arc(0, -30, 6.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.arc(-1, -32.5, 6.2, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(1.5, -31.5, 4.2, 1.9);

        // Martelo de Marika erguido com energia dourada!
        ctx.strokeStyle = '#78716c';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(10, -14); ctx.lineTo(25, -31 + walk * 2.2);
        ctx.stroke();

        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = p2 ? '#fef08a' : '#facc15';
        ctx.lineWidth = 2;
        ctx.save();
        ctx.translate(25, -31 + walk * 2.2);
        ctx.rotate(-0.65);
        ctx.fillRect(-8, -5.5, 16, 11);
        ctx.strokeRect(-8, -5.5, 16, 11);
        // Rachadura de luz no martelo
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(0, -3); ctx.lineTo(6, 1);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'boss_soul_of_cinder': {
        // Alma das Cinzas (BOSS FINAL): Cavaleiro da Primeira Chama com coroa fundida e Espada Espiralada!
        // Capa esfarrapada em brasa
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-6, -22); ctx.lineTo(-22, 4 + walk * 2); ctx.lineTo(-9, 7); ctx.lineTo(2, -16);
        ctx.closePath();
        ctx.fill();

        // Pernas de aço carbonizado
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-5, -3); ctx.lineTo(-6 - leg, 8);
        ctx.moveTo(5, -3); ctx.lineTo(6 + leg, 8);
        ctx.stroke();

        // Armadura escura com rachaduras de lava/brasa
        const sg = ctx.createLinearGradient(-12, -24, 12, 0);
        sg.addColorStop(0, '#64748b');
        sg.addColorStop(0.5, '#1e293b');
        sg.addColorStop(1, '#0f172a');
        ctx.fillStyle = sg;
        ctx.fillRect(-11, -24, 22, 21);
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = p2 ? 2.2 : 1.4;
        ctx.strokeRect(-11, -24, 22, 21);

        // Veias de brasa no peito
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-5, -18); ctx.lineTo(1, -12); ctx.lineTo(6, -17);
        ctx.moveTo(0, -12); ctx.lineTo(0, -5);
        ctx.stroke();

        // Elmo com coroa fundida (Firelink Helm)
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.arc(0, -30, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -34); ctx.lineTo(-5, -43); ctx.lineTo(-1, -36);
        ctx.lineTo(2, -45); ctx.lineTo(6, -35);
        ctx.stroke();
        // Olhos ardentes
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(1, -31.5, 4.5, 2);

        // Espada Espiralada em chamas (Coiled Greatsword)
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(10, -15); ctx.lineTo(31, -39 + walk * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, -15);
        ctx.quadraticCurveTo(18, -22, 21, -27);
        ctx.quadraticCurveTo(25, -31, 31, -39 + walk * 2);
        ctx.stroke();
        break;
      }

      default: {
        ctx.fillStyle = e.color || '#dc2626';
        ctx.beginPath(); ctx.arc(0, -14, e.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* ========================================================================
     5. GERADORES DE MINIATURAS / RETRATOS (Loja de Torres, Bestiário, Fases)
     ======================================================================== */
  art.renderTowerPortrait = function (canvas, towerId, level = 1, branch = null) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fundo radial temático sutil
    const def = TD.TOWERS[towerId];
    if (!def) return;
    const g = ctx.createRadialGradient(w * 0.5, h * 0.55, 2, w * 0.5, h * 0.55, w * 0.55);
    g.addColorStop(0, level >= 4 ? 'rgba(250,204,21,0.34)' : 'rgba(212,175,90,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const img = getLoadedTowerSprite(towerId, branch);
    if (img) {
      drawSoftShadow(ctx, w * 0.5, h * 0.87, w * 0.30, h * 0.10, 0.52);
      const pad = w * 0.05;
      ctx.drawImage(img, pad, pad, w - pad * 2, h - pad * 2);
      return;
    }

    art.onTowerSpriteLoaded(towerId, branch, () => art.renderTowerPortrait(canvas, towerId, level, branch));

    art.drawTower25D(
      ctx,
      { type: towerId, x: w * 0.5, y: h * 0.72, level, branch, angle: -0.35, recoil: 0, muzzleFlash: 0, id: 1 },
      1.2,
      { scale: w / 58, hidePips: true, staticPortrait: true }
    );
  };

  art.renderMonsterPortrait = function (canvas, defId, isBoss = false) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const base = isBoss ? TD.BOSSES[defId] : TD.ENEMIES[defId];
    if (!base) return;

    const g = ctx.createRadialGradient(w * 0.5, h * 0.52, 2, w * 0.5, h * 0.52, w * 0.58);
    g.addColorStop(0, isBoss ? 'rgba(212, 58, 52, 0.36)' : 'rgba(212, 175, 90, 0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spriteImg = getLoadedSprite(defId);
    if (spriteImg) {
      drawSoftShadow(ctx, w * 0.5, h * 0.89, w * 0.28, h * 0.08, 0.55);
      const pad = w * 0.04;
      ctx.drawImage(spriteImg, pad, pad, w - pad * 2, h - pad * 2);
      return;
    }

    // Re-renderiza automaticamente assim que o sprite PNG terminar de carregar
    if (SPRITE_CONFIG[defId]) {
      art.onSpriteLoaded(defId, () => art.renderMonsterPortrait(canvas, defId, isBoss));
    }

    const mock = {
      id: 1,
      defId,
      isBoss,
      x: w * 0.5,
      y: isBoss ? (base.flying ? h * 0.85 : h * 0.78) : (base.flying ? h * 0.88 : h * 0.76),
      radius: base.radius,
      color: base.color,
      accent: base.accent,
      flying: !!base.flying,
      facing: 1,
      walkPhase: 0.4,
      phase2Active: false,
      hp: base.hp,
      maxHp: base.hp,
      shield: 0,
      bleedMeter: 0,
      hitFlash: 0
    };

    const scale = isBoss ? w / 86 : w / 52;
    ctx.save();
    ctx.translate(mock.x, mock.y);
    ctx.scale(scale, scale);
    mock.x = 0;
    mock.y = 0;
    art.drawMonster25D(ctx, mock, 1.4, { hideBars: true, hideShadow: false, staticPortrait: true });
    ctx.restore();
  };

  art.renderStageThumbnail = function (canvas, stage) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const pal = stage.palette;
    const sx = w / 960;
    const sy = h / 580;

    const bgId = stage.bgStageId || stage.id;
    const bgImg = art.getStageBackground(bgId);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, w, h);
    } else {
      art.onBackgroundLoaded(bgId, () => art.renderStageThumbnail(canvas, stage));
      // Fundo fallback
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, pal.bg);
      grad.addColorStop(1, pal.bgAlt);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Estradas com relevo 2.5D
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const strokePaths = (lw, col, oy = 0) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        for (const pts of stage.paths) {
          ctx.beginPath();
          pts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x * sx, p.y * sy + oy);
            else ctx.lineTo(p.x * sx, p.y * sy + oy);
          });
          ctx.stroke();
        }
      };
      strokePaths(stage.pathWidth * sx + 4, 'rgba(0,0,0,0.55)', 2);
      strokePaths(stage.pathWidth * sx + 2, pal.pathEdge, 0);
      strokePaths(stage.pathWidth * sx, pal.path, 0);
    }

    // Mini props
    for (const p of stage.props) {
      ctx.save();
      ctx.translate(p.x * sx, p.y * sy);
      ctx.scale(sx * 1.15, sy * 1.15);
      if (art.GROUND_PROPS.has(p.type)) {
        art.drawGroundProp(ctx, Object.assign({}, p, { x: 0, y: 0 }), 1);
      } else {
        art.drawProp25D(ctx, Object.assign({}, p, { x: 0, y: 0 }), stage, 1);
      }
      ctx.restore();
    }

    // Fogueira
    const bx = stage.bonfire.x * sx;
    const by = stage.bonfire.y * sy;
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 14);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.5, 'rgba(249,115,22,0.6)');
    bg.addColorStop(1, 'rgba(249,115,22,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();

    // Vinheta escura nas bordas
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.35)');
    vig.addColorStop(0.5, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  };
})(window);
