/* ==========================================================================
   renderer.js — Renderizador 2.5D Dark Fantasy / Soulsborne (Y-Sorting + Luz)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  class GameRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 960;
      this.height = 580;
      this.bgCache = document.createElement('canvas');
      this.bgCache.width = this.width;
      this.bgCache.height = this.height;
      this.cachedStageId = null;
      this.weatherParticles = [];
      this.fogBanks = [];
      this.groundProps = [];
      this.tallProps = [];
      this.noisePattern = null;
      this.camera = {
        mode: 'full', // 'full' (1x mapa inteiro preenchendo a arena/tela), 'zoom' (1.6x mobile), 'custom' (pinch/wheel)
        rotated: false, // true no celular em retrato: mapa vertical 580x960 (sprites sempre em pé!)
        zoom: 1,
        zoomLevel: 1.6,
        minZoom: 1,
        maxZoom: 2.6,
        baseScaleX: 1,
        baseScaleY: 1,
        scaleX: 1,
        scaleY: 1,
        spriteScale: 1,
        scale: 1,
        fitScale: 1,
        mapW: this.width,
        mapH: this.height,
        fillX: 0,
        fillY: 0,
        fillW: this.width,
        fillH: this.height,
        cx: this.width * 0.5,
        cy: this.height * 0.5,
        offsetX: 0,
        offsetY: 0,
        drawOx: 0,
        drawOy: 0,
        viewW: this.width,
        viewH: this.height,
        dpr: 1,
        isMobile: false,
        hudTop: 0,
        hudBottom: 0,
        hudBarTop: 0,
        dockBarBottom: 0
      };
      this.buildNoisePattern();
    }

    isMobileViewport() {
      return window.innerWidth <= 960 || window.innerHeight <= 540;
    }

    setCameraHudInsets(topPx, bottomPx, barTopPx, dockBottomPx) {
      this.camera.hudTop = Math.max(0, topPx || 0);
      this.camera.hudBottom = Math.max(0, bottomPx || 0);
      if (typeof barTopPx === 'number') this.camera.hudBarTop = Math.max(0, barTopPx);
      if (typeof dockBottomPx === 'number') this.camera.dockBarBottom = Math.max(0, dockBottomPx);
      this.syncViewport(false);
    }

    resetCamera(preferredMode = null) {
      const mobile = this.isMobileViewport();
      this.camera.isMobile = mobile;
      this.camera.mode = preferredMode || 'full';
      this.camera.zoom = 1;
      this.syncViewport(true);
    }

    toggleCameraViewMode() {
      if (!this.isMobileViewport()) return this.camera.mode;
      if (this.camera.mode === 'full') {
        this.camera.mode = 'zoom';
        this.camera.zoom = this.camera.zoomLevel;
      } else {
        this.camera.mode = 'full';
        this.camera.zoom = 1;
        this.camera.cx = this.camera.mapW * 0.5;
        this.camera.cy = this.camera.mapH * 0.5;
      }
      this.syncViewport(true);
      return this.camera.mode;
    }

    getCameraMode() {
      return this.camera.mode;
    }

    canPanCamera() {
      if (!this.camera.isMobile) return false;
      const c = this.camera;
      const mapScreenW = c.mapW * c.scaleX;
      const mapScreenH = c.mapH * c.scaleY;
      return mapScreenW > c.fillW + 2 || mapScreenH > c.fillH + 2;
    }

    clampCamera() {
      const c = this.camera;
      const mapScreenW = c.mapW * c.scaleX;
      const mapScreenH = c.mapH * c.scaleY;
      const refCenterX = c.fillX + c.fillW * 0.5;
      const refCenterY = c.fillY + c.fillH * 0.5;

      let ox = refCenterX - c.cx * c.scaleX;
      let oy = refCenterY - c.cy * c.scaleY;

      if (mapScreenW <= c.fillW + 0.5) {
        ox = c.fillX + (c.fillW - mapScreenW) * 0.5;
      } else {
        ox = Math.max(c.fillX + c.fillW - mapScreenW, Math.min(c.fillX, ox));
      }

      if (mapScreenH <= c.fillH + 0.5) {
        oy = c.fillY + (c.fillH - mapScreenH) * 0.5;
      } else {
        oy = Math.max(c.fillY + c.fillH - mapScreenH, Math.min(c.fillY, oy));
      }

      c.offsetX = ox;
      c.offsetY = oy;
      c.drawOx = ox;
      c.drawOy = oy;
      c.cx = (refCenterX - ox) / Math.max(0.001, c.scaleX);
      c.cy = (refCenterY - oy) / Math.max(0.001, c.scaleY);
    }

    syncViewport(forceScale = false) {
      const c = this.camera;
      const viewW = Math.max(1, this.canvas.clientWidth || this.width);
      const viewH = Math.max(1, this.canvas.clientHeight || this.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const mobile = this.isMobileViewport();
      const rotated = mobile && viewH > viewW;
      const targetBufW = Math.max(1, Math.round(viewW * dpr));
      const targetBufH = Math.max(1, Math.round(viewH * dpr));

      const orientChanged = c.rotated !== rotated || c.isMobile !== mobile;
      const sizeChanged =
        this.canvas.width !== targetBufW ||
        this.canvas.height !== targetBufH ||
        Math.abs(c.viewW - viewW) > 1 ||
        Math.abs(c.viewH - viewH) > 1 ||
        orientChanged;

      if (this.canvas.width !== targetBufW) this.canvas.width = targetBufW;
      if (this.canvas.height !== targetBufH) this.canvas.height = targetBufH;

      c.viewW = viewW;
      c.viewH = viewH;
      c.dpr = dpr;
      c.isMobile = mobile;
      c.rotated = rotated;
      c.mapW = rotated ? this.height : this.width;
      c.mapH = rotated ? this.width : this.height;
      c.fitScale = Math.min(viewW / this.width, viewH / this.height);

      if (!mobile) {
        c.mode = 'full';
        c.zoom = 1;
        c.fillX = 0;
        c.fillY = 0;
        c.fillW = viewW;
        c.fillH = viewH;
        c.baseScaleX = c.fillW / c.mapW;
        c.baseScaleY = c.fillH / c.mapH;
      } else {
        if (c.mode === 'fit' || c.mode === 'cover') c.mode = 'full';

        if (rotated) {
          // Retrato: mapa vertical 580x960 preenche 100% da área útil entre o HUD superior e o dock inferior
          const topBar = Math.min(viewH * 0.16, Math.max(0, c.hudBarTop || 0));
          const botBar = Math.min(viewH * 0.22, Math.max(0, c.dockBarBottom || 0));
          c.fillX = 0;
          c.fillW = viewW;
          c.fillY = topBar;
          c.fillH = Math.max(140, viewH - topBar - botBar);
        } else {
          // Paisagem: mapa horizontal 960x580 preenche toda a tela; margens naturais de grama encaixam sob HUD/dock
          const topBar = Math.min(viewH * 0.18, Math.max(0, c.hudBarTop || 0));
          const botBar = Math.min(viewH * 0.25, Math.max(0, c.dockBarBottom || 0));
          const topBleed = Math.min(topBar * 0.65, 22);
          const botBleed = botBar > 0 ? Math.min(botBar * 0.55, 34) : 0;
          c.fillX = 0;
          c.fillW = viewW;
          c.fillY = Math.max(0, topBar - topBleed);
          c.fillH = Math.max(140, viewH - c.fillY - Math.max(0, botBar - botBleed));
        }

        c.baseScaleX = c.fillW / c.mapW;
        c.baseScaleY = c.fillH / c.mapH;

        if (forceScale || orientChanged || c.mode === 'full') {
          if (c.mode === 'zoom') {
            c.zoom = c.zoomLevel;
          } else if (c.mode === 'full') {
            c.zoom = 1;
          } else {
            c.zoom = Math.max(c.minZoom, Math.min(c.maxZoom, c.zoom || 1));
          }
        } else if (c.mode === 'zoom') {
          c.zoom = c.zoomLevel;
        } else {
          c.zoom = Math.max(c.minZoom, Math.min(c.maxZoom, c.zoom || 1));
        }
      }

      c.scaleX = c.baseScaleX * c.zoom;
      c.scaleY = c.baseScaleY * c.zoom;
      c.spriteScale =
        Math.abs(c.scaleX - c.scaleY) < 0.001
          ? c.scaleX
          : Math.min(c.scaleX, c.scaleY) * 0.55 + Math.sqrt(c.scaleX * c.scaleY) * 0.45;
      c.scale = c.spriteScale;

      if (!mobile || forceScale || orientChanged || c.mode === 'full') {
        c.cx = c.mapW * 0.5;
        c.cy = c.mapH * 0.5;
      } else if (sizeChanged) {
        c.cx = Math.max(0, Math.min(c.mapW, c.cx));
        c.cy = Math.max(0, Math.min(c.mapH, c.cy));
      }

      this.clampCamera();
    }

    panByScreenDelta(dx, dy) {
      const c = this.camera;
      if (!c.isMobile || !c.scaleX || !c.scaleY) return;
      c.cx -= dx / c.scaleX;
      c.cy -= dy / c.scaleY;
      this.clampCamera();
    }

    zoomAtScreenPoint(factor, localX, localY) {
      const c = this.camera;
      if (!c.isMobile || !c.scaleX || !c.scaleY || !factor || !Number.isFinite(factor)) return;
      const mx = (localX - c.offsetX) / c.scaleX;
      const my = (localY - c.offsetY) / c.scaleY;
      const nextZoom = Math.max(c.minZoom, Math.min(c.maxZoom, c.zoom * factor));
      c.zoom = nextZoom;
      c.scaleX = c.baseScaleX * nextZoom;
      c.scaleY = c.baseScaleY * nextZoom;
      c.spriteScale =
        Math.abs(c.scaleX - c.scaleY) < 0.001
          ? c.scaleX
          : Math.min(c.scaleX, c.scaleY) * 0.55 + Math.sqrt(c.scaleX * c.scaleY) * 0.45;
      c.scale = c.spriteScale;

      if (nextZoom <= 1.02) {
        c.zoom = 1;
        c.scaleX = c.baseScaleX;
        c.scaleY = c.baseScaleY;
        c.spriteScale =
          Math.abs(c.scaleX - c.scaleY) < 0.001
            ? c.scaleX
            : Math.min(c.scaleX, c.scaleY) * 0.55 + Math.sqrt(c.scaleX * c.scaleY) * 0.45;
        c.scale = c.spriteScale;
        c.mode = 'full';
      } else if (Math.abs(nextZoom - c.zoomLevel) < 0.04) {
        c.mode = 'zoom';
      } else {
        c.mode = 'custom';
      }

      const nextOx = localX - mx * c.scaleX;
      const nextOy = localY - my * c.scaleY;
      const refCenterX = c.fillX + c.fillW * 0.5;
      const refCenterY = c.fillY + c.fillH * 0.5;
      c.cx = (refCenterX - nextOx) / Math.max(0.001, c.scaleX);
      c.cy = (refCenterY - nextOy) / Math.max(0.001, c.scaleY);
      this.clampCamera();
    }

    worldToScreen(wx, wy, withShake = false) {
      const c = this.camera;
      const ox = withShake ? c.drawOx : c.offsetX;
      const oy = withShake ? c.drawOy : c.offsetY;
      if (c.rotated) {
        return {
          x: ox + (this.height - wy) * c.scaleX,
          y: oy + wx * c.scaleY
        };
      }
      return {
        x: ox + wx * c.scaleX,
        y: oy + wy * c.scaleY
      };
    }

    screenToWorld(localX, localY) {
      const c = this.camera;
      if (!c.scaleX || !c.scaleY) return { x: -1, y: -1 };
      const mx = (localX - c.offsetX) / c.scaleX;
      const my = (localY - c.offsetY) / c.scaleY;
      if (c.rotated) {
        return {
          x: my,
          y: this.height - mx
        };
      }
      return {
        x: mx,
        y: my
      };
    }

    worldAngleToScreen(angle) {
      const c = this.camera;
      const dx = Math.cos(angle || 0);
      const dy = Math.sin(angle || 0);
      if (c.rotated) {
        return Math.atan2(dx * c.scaleY, -dy * c.scaleX);
      }
      return Math.atan2(dy * c.scaleY, dx * c.scaleX);
    }

    applyWorldTransform(ctx, drawOx, drawOy) {
      const c = this.camera;
      const dpr = c.dpr;
      if (c.rotated) {
        ctx.setTransform(
          0,
          c.scaleY * dpr,
          -c.scaleX * dpr,
          0,
          (drawOx + this.height * c.scaleX) * dpr,
          drawOy * dpr
        );
      } else {
        ctx.setTransform(
          c.scaleX * dpr,
          0,
          0,
          c.scaleY * dpr,
          drawOx * dpr,
          drawOy * dpr
        );
      }
    }

    withUprightAt(ctx, wx, wy, drawFn) {
      const c = this.camera;
      const sp = this.worldToScreen(wx, wy, true);
      const s = c.spriteScale * c.dpr;
      ctx.save();
      ctx.setTransform(
        s,
        0,
        0,
        s,
        (sp.x - wx * c.spriteScale) * c.dpr,
        (sp.y - wy * c.spriteScale) * c.dpr
      );
      drawFn(ctx);
      ctx.restore();
    }

    drawHudEdgeBleed(ctx, drawOx, drawOy) {
      const c = this.camera;
      const dpr = c.dpr;
      const mapScreenW = c.mapW * c.scaleX;
      const mapScreenH = c.mapH * c.scaleY;

      if (!c.isMobile) {
        // No desktop, preenche eventuais frestas de screen shake ou arredondamento de DPR sem nunca expor borda preta
        const canvasCssW = this.canvas.width / Math.max(0.001, dpr);
        const canvasCssH = this.canvas.height / Math.max(0.001, dpr);
        const leftGap = Math.max(0, drawOx);
        const rightStart = drawOx + mapScreenW;
        const rightGap = Math.max(0, canvasCssW - rightStart);
        const topGap = Math.max(0, drawOy);
        const botStart = drawOy + mapScreenH;
        const botGap = Math.max(0, canvasCssH - botStart);
        if (leftGap <= 0.01 && rightGap <= 0.01 && topGap <= 0.01 && botGap <= 0.01) return;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (topGap > 0.01) {
          ctx.drawImage(this.bgCache, 0, 0, this.width, 4, 0, 0, canvasCssW, topGap + 1.5);
        }
        if (botGap > 0.01) {
          ctx.drawImage(this.bgCache, 0, this.height - 4, this.width, 4, 0, botStart - 1.5, canvasCssW, botGap + 2);
        }
        if (leftGap > 0.01) {
          ctx.drawImage(this.bgCache, 0, 0, 4, this.height, 0, 0, leftGap + 1.5, canvasCssH);
        }
        if (rightGap > 0.01) {
          ctx.drawImage(this.bgCache, this.width - 4, 0, 4, this.height, rightStart - 1.5, 0, rightGap + 2, canvasCssH);
        }
        ctx.restore();
        return;
      }

      // Extensão discreta apenas atrás das barras foscas do HUD superior e dock inferior
      const topGap = drawOy;
      const botStart = drawOy + mapScreenH;
      const botGap = c.viewH - botStart;
      if (topGap <= 0.5 && botGap <= 0.5) return;

      ctx.save();
      if (c.rotated) {
        if (topGap > 0.5) {
          ctx.save();
          ctx.setTransform(
            0,
            (topGap / 4) * dpr,
            -c.scaleX * dpr,
            0,
            (drawOx + this.height * c.scaleX) * dpr,
            0
          );
          ctx.drawImage(this.bgCache, 0, 0, 4, this.height, 0, 0, 4, this.height);
          ctx.restore();
        }
        if (botGap > 0.5) {
          ctx.save();
          ctx.setTransform(
            0,
            (botGap / 4) * dpr,
            -c.scaleX * dpr,
            0,
            (drawOx + this.height * c.scaleX) * dpr,
            botStart * dpr
          );
          ctx.drawImage(this.bgCache, this.width - 4, 0, 4, this.height, 0, 0, 4, this.height);
          ctx.restore();
        }
      } else {
        if (topGap > 0.5) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.drawImage(this.bgCache, 0, 0, this.width, 4, drawOx, 0, mapScreenW, topGap + 1);
        }
        if (botGap > 0.5) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.drawImage(this.bgCache, 0, this.height - 4, this.width, 4, drawOx, botStart - 1, mapScreenW, botGap + 1);
        }
      }
      ctx.restore();
    }

    buildNoisePattern() {
      const size = 128;
      const nc = document.createElement('canvas');
      nc.width = size;
      nc.height = size;
      const nctx = nc.getContext('2d');
      const img = nctx.createImageData(size, size);
      const data = img.data;
      let s = 133791;
      const rnd = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(rnd() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = Math.min(255, v + 8);
        data[i + 3] = 20;
      }
      nctx.putImageData(img, 0, 0);
      this.noisePattern = this.ctx.createPattern(nc, 'repeat');
    }

    initStage(stage) {
      this.cachedStageId = stage.id;
      this.groundProps = stage.props.filter((p) => TD.art.GROUND_PROPS.has(p.type));
      this.tallProps = stage.props.filter((p) => !TD.art.GROUND_PROPS.has(p.type));
      this.buildBackgroundCache(stage);
      this.initWeather(stage);
      this.initFogBanks(stage);
    }

    initFogBanks(stage) {
      this.fogBanks = [];
      const tintMap = {
        1: '180, 190, 200',
        2: '110, 170, 125',
        3: '185, 70, 110',
        4: '125, 110, 165',
        5: '175, 165, 155',
        6: '175, 220, 250',
        7: '130, 150, 245',
        8: '230, 105, 45',
        9: '210, 185, 130',
        10: '245, 205, 110',
        11: '220, 62, 42',
        12: '240, 145, 78'
      };
      const rgb = tintMap[stage.id] || tintMap[stage.bgStageId] || '180, 175, 165';
      for (let i = 0; i < 6; i++) {
        this.fogBanks.push({
          x: (i / 6) * (this.width + 260) - 130,
          y: 70 + ((i * 97) % (this.height - 140)),
          rx: 150 + (i % 3) * 55,
          ry: 65 + (i % 2) * 32,
          speed: 5 + (i % 3) * 3.2,
          alpha: 0.042 + (i % 2) * 0.018,
          rgb
        });
      }
    }

    initWeather(stage) {
      this.weatherParticles = [];
      const count = stage.weather === 'rain' ? 75 : stage.weather === 'snow' ? 62 : 44;
      for (let i = 0; i < count; i++) {
        this.weatherParticles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: 1.2 + Math.random() * 2.6,
          speed: 25 + Math.random() * 58,
          drift: (Math.random() - 0.5) * 32,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    buildBackgroundCache(stage) {
      const ctx = this.bgCache.getContext('2d');
      const w = this.width;
      const h = this.height;
      const pal = stage.palette;

      // 0. Se o mapa PBR normal-mapped pintado da fase estiver carregado, usa-o diretamente!
      const bgId = stage.bgStageId || stage.id;
      const paintedBg = TD.art && TD.art.getStageBackground ? TD.art.getStageBackground(bgId) : null;
      if (paintedBg) {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(paintedBg, 0, 0, w, h);

        // Marcadores rúnicos sutis de direção da marcha ao longo de cada trecho
        ctx.save();
        for (const pts of stage.paths) {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const b = pts[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= 80) continue;
            const angle = Math.atan2(dy, dx);
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(angle);
            ctx.strokeStyle = pal.accent;
            ctx.globalAlpha = 0.36;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-7, -6);
            ctx.lineTo(3, 0);
            ctx.lineTo(-7, 6);
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
        return;
      }

      // Garante upgrade automático assim que o PNG do cenário terminar de carregar
      if (TD.art && TD.art.onBackgroundLoaded) {
        TD.art.onBackgroundLoaded(bgId, () => {
          if (this.cachedStageId === stage.id) {
            this.buildBackgroundCache(stage);
          }
        });
      }

      // Gerador determinístico por fase (fallback procedural)
      let seed = stage.id * 9301 + 49297;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      // 1. Gradiente direcional atmosférico (luz difusa topo-esquerda -> penumbra profunda)
      const baseGrad = ctx.createLinearGradient(0, 0, w, h);
      baseGrad.addColorStop(0, pal.bg);
      baseGrad.addColorStop(0.52, pal.bg);
      baseGrad.addColorStop(1, pal.bgAlt);
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // 1B. Camada orgânica de variação tonal do solo (elimina cor chapada)
      for (let i = 0; i < 65; i++) {
        const bx = rand() * w;
        const by = rand() * h;
        const br = 45 + rand() * 115;
        const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
        const light = rand() > 0.52;
        g.addColorStop(0, light ? 'rgba(255,245,225,0.04)' : 'rgba(0,0,0,0.2)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Texturas arquitetônicas / naturais exclusivas por bioma
      if (stage.id === 4 || stage.id === 5 || stage.id === 6 || stage.id === 7 || stage.id === 10) {
        // Lajotas de pedra / mármore esculpido em perspectiva 2.5D com desgaste e rachaduras
        const tw = stage.id === 7 ? 52 : 58;
        const th = stage.id === 7 ? 34 : 38;
        for (let row = 0; row * th < h + th; row++) {
          const offset = (row % 2) * (tw * 0.5);
          for (let col = -1; col * tw < w + tw; col++) {
            const tx = col * tw + offset;
            const ty = row * th;
            const shade = (rand() - 0.5) * 0.085;
            ctx.fillStyle = shade > 0 ? `rgba(255,248,235,${shade})` : `rgba(0,0,0,${-shade * 2.4})`;
            ctx.fillRect(tx + 1, ty + 1, tw - 2, th - 2);
            // Chanfro superior iluminado + junta profunda
            ctx.strokeStyle = stage.id === 10 ? 'rgba(250,215,130,0.075)' : 'rgba(255,255,255,0.05)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tx + 1, ty + th - 2);
            ctx.lineTo(tx + 1, ty + 1);
            ctx.lineTo(tx + tw - 2, ty + 1);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(0,0,0,0.38)';
            ctx.beginPath();
            ctx.moveTo(tx + tw - 1, ty + 1);
            ctx.lineTo(tx + tw - 1, ty + th - 1);
            ctx.lineTo(tx + 1, ty + th - 1);
            ctx.stroke();

            // Rachaduras naturais em algumas lajes
            if (rand() < 0.24) {
              ctx.strokeStyle = 'rgba(0,0,0,0.34)';
              ctx.lineWidth = 0.9;
              const cx = tx + 10 + rand() * (tw - 20);
              const cy = ty + 8 + rand() * (th - 16);
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + (rand() - 0.5) * 18, cy + (rand() - 0.5) * 12);
              ctx.lineTo(cx + (rand() - 0.5) * 24, cy + (rand() - 0.5) * 16);
              ctx.stroke();
            }
          }
        }
      } else {
        // Biomas orgânicos (Vila, Floresta, Pântano, Vulcão, Tempestade): relevo, musgo, pedras, relva
        for (let i = 0; i < 230; i++) {
          const px = rand() * w;
          const py = rand() * h;
          const rx = 10 + rand() * 38;
          const ry = rx * (0.42 + rand() * 0.25);
          ctx.fillStyle = rand() > 0.48 ? 'rgba(255,245,220,0.028)' : 'rgba(0,0,0,0.19)';
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Tufos de grama seca / pedrinhas realistas
        if (stage.id === 1 || stage.id === 2 || stage.id === 3) {
          ctx.lineWidth = 1.25;
          for (let i = 0; i < 150; i++) {
            const gx = rand() * w;
            const gy = rand() * h;
            ctx.strokeStyle = stage.id === 2
              ? `rgba(82, 168, 96, ${0.14 + rand() * 0.14})`
              : stage.id === 3
                ? `rgba(130, 88, 95, ${0.14 + rand() * 0.12})`
                : `rgba(136, 142, 92, ${0.14 + rand() * 0.14})`;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx - 3.5, gy - 6 - rand() * 3);
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + 0.5, gy - 7 - rand() * 3);
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + 3.5, gy - 5 - rand() * 2);
            ctx.stroke();
          }
        }
        // Pedregulhos espalhados no solo
        for (let i = 0; i < 75; i++) {
          const sx = rand() * w;
          const sy = rand() * h;
          const sr = 1.8 + rand() * 3.5;
          ctx.fillStyle = 'rgba(0,0,0,0.38)';
          ctx.beginPath();
          ctx.ellipse(sx + 1.5, sy + 1.5, sr * 1.1, sr * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(155, 148, 138, 0.24)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, sr, sr * 0.65, rand(), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Fissuras de lava no Monte Gelmir
      if (stage.id === 8) {
        ctx.save();
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          let fx = rand() * w;
          let fy = rand() * h;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          for (let s = 0; s < 5; s++) {
            fx += (rand() - 0.5) * 55;
            fy += (rand() - 0.5) * 35;
            ctx.lineTo(fx, fy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Neve acumulada nas bordas de Irithyll
      if (stage.id === 6) {
        for (let i = 0; i < 45; i++) {
          const sx = rand() * w;
          const sy = rand() * h;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.06)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 22 + rand() * 34, 10 + rand() * 14, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Desenhar Estradas 2.5D com profundidade (sombra projetada, meio-fio 3D, leito e detalhes)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const strokePaths = (width, color, offsetY = 0) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        for (const pts of stage.paths) {
          ctx.beginPath();
          pts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y + offsetY);
            else ctx.lineTo(p.x, p.y + offsetY);
          });
          ctx.stroke();
        }
      };

      // Sombra projetada / oclusão ambiental profunda sob a estrada
      strokePaths(stage.pathWidth + 24, 'rgba(0,0,0,0.34)', 6);
      strokePaths(stage.pathWidth + 16, 'rgba(0,0,0,0.58)', 4);
      // Parede lateral / borda de pedra gótica chanfrada
      strokePaths(stage.pathWidth + 10, '#0a080c', 2.5);
      strokePaths(stage.pathWidth + 8, pal.pathEdge, 0);
      // Superfície principal da estrada
      strokePaths(stage.pathWidth - 2, pal.path, 0);
      // Sulcos desgastados de carroças/marcha
      strokePaths(stage.pathWidth * 0.72, 'rgba(0,0,0,0.14)', 0);
      // Faixa central levemente iluminada pela luz superior
      strokePaths(stage.pathWidth * 0.46, 'rgba(255,244,220,0.065)', -1.5);

      // 4. Detalhes sobre a estrada (paralelepípedos, tábuas da ponte no pântano, runas, setas)
      ctx.save();
      for (const pts of stage.paths) {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const step = stage.id === 3 ? 13 : 22;

          for (let d = 12; d < dist - 8; d += step) {
            const px = a.x + (dx / dist) * d;
            const py = a.y + (dy / dist) * d;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);

            if (stage.id === 3) {
              // Tábuas de madeira 3D da passarela do Pântano + estacas laterais
              ctx.fillStyle = '#4a2e22';
              ctx.fillRect(-4, -stage.pathWidth * 0.44, 8, stage.pathWidth * 0.88);
              ctx.fillStyle = 'rgba(0,0,0,0.35)';
              ctx.fillRect(3, -stage.pathWidth * 0.44, 2, stage.pathWidth * 0.88);
              if (Math.floor(d / step) % 4 === 0) {
                ctx.fillStyle = '#291710';
                ctx.fillRect(-3, -stage.pathWidth * 0.54, 6, 5);
                ctx.fillRect(-3, stage.pathWidth * 0.42, 6, 5);
              }
            } else {
              // Pedras / lajes desgastadas em alto-relevo 2.5D + cascalho nas margens
              const stoneShade = 0.22 + (Math.sin(d * 0.37 + i) * 0.08);
              ctx.fillStyle = pal.pathDetail;
              ctx.globalAlpha = stoneShade;
              ctx.fillRect(-7, -stage.pathWidth * 0.34, 12, 6);
              ctx.fillRect(-3, stage.pathWidth * 0.1, 11, 6);
              ctx.fillRect(-5, -stage.pathWidth * 0.09, 9, 5);
              ctx.fillStyle = 'rgba(0,0,0,0.34)';
              ctx.fillRect(-7, -stage.pathWidth * 0.34 + 5, 12, 1.8);
              ctx.fillRect(-3, stage.pathWidth * 0.1 + 5, 11, 1.8);
              // Borda com pedrinhas de meio-fio
              ctx.globalAlpha = 0.45;
              ctx.fillStyle = pal.pathEdge;
              ctx.fillRect(-4, -stage.pathWidth * 0.52, 8, 3);
              ctx.fillRect(-4, stage.pathWidth * 0.44, 8, 3);
              // Filete dourado gasto no Trono da Árvore Dourada
              if (stage.id === 10 && Math.floor(d / step) % 3 === 0) {
                ctx.globalAlpha = 0.24;
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 1;
                ctx.strokeRect(-6, -stage.pathWidth * 0.3, 12, stage.pathWidth * 0.6);
              }
            }
            ctx.restore();
          }

          // Marcador rúnico sutil de direção no meio do trecho
          if (dist > 75) {
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(angle);
            ctx.strokeStyle = pal.accent;
            ctx.globalAlpha = 0.32;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-7, -6);
            ctx.lineTo(3, 0);
            ctx.lineTo(-7, 6);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      ctx.restore();

      // 5. Iluminação ambiente especial da fase 10 (Árvore Dourada)
      if (stage.id === 10) {
        const g = ctx.createRadialGradient(892, 290, 20, 892, 290, 340);
        g.addColorStop(0, 'rgba(254, 232, 130, 0.34)');
        g.addColorStop(0.55, 'rgba(212, 160, 42, 0.14)');
        g.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(500, 0, 460, h);
      }

      // 5B. Textura fina de grão pictórico (dá aspecto realista de pintura / pedra!)
      if (this.noisePattern) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = this.noisePattern;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }

    render(engine, nowSec) {
      const ctx = this.ctx;
      const stage = engine.stage;
      if (!stage) return;

      if (this.cachedStageId !== stage.id) {
        this.initStage(stage);
      }

      this.syncViewport(false);
      const cam = this.camera;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#060504';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      ctx.save();
      let sx = 0;
      let sy = 0;
      if (engine.shakeTime > 0 && engine.shakeDuration > 0) {
        const ratio = Math.min(1, engine.shakeTime / engine.shakeDuration);
        const mag = engine.shakeIntensity * ratio;
        sx = (Math.random() * 2 - 1) * mag;
        sy = (Math.random() * 2 - 1) * mag;
      }

      const dpr = cam.dpr;
      let drawOx = cam.offsetX + sx * cam.spriteScale;
      let drawOy = cam.offsetY + sy * cam.spriteScale;
      const mapScreenW = cam.mapW * cam.scaleX;
      const mapScreenH = cam.mapH * cam.scaleY;
      if (cam.isMobile) {
        if (mapScreenW > cam.viewW + 1) drawOx = Math.max(cam.viewW - mapScreenW, Math.min(0, drawOx));
        else drawOx = cam.offsetX;
        if (mapScreenH > cam.viewH + 1) drawOy = Math.max(cam.viewH - mapScreenH, Math.min(0, drawOy));
      }
      cam.drawOx = drawOx;
      cam.drawOy = drawOy;

      // Extensão discreta apenas atrás das barras translúcidas do HUD superior e dock inferior
      this.drawHudEdgeBleed(ctx, drawOx, drawOy);

      // Clip exato na área do mapa (em pixels de tela, mantido entre transformações de terreno e sprites em pé)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      ctx.rect(drawOx * dpr, drawOy * dpr, mapScreenW * dpr, mapScreenH * dpr);
      ctx.clip();

      // 1. Terreno estático 2.5D cacheado + elementos ancorados no solo (espaço do mundo)
      this.applyWorldTransform(ctx, drawOx, drawOy);

      ctx.drawImage(this.bgCache, 0, 0);

      // 2. Efeitos de cenário animados no solo (círculos arcanos, vórtices, lagoas de podridão/lava)
      this.drawAnimatedBiomeFloor(ctx, stage, nowSec);
      for (const gp of this.groundProps) {
        TD.art.drawGroundProp(ctx, gp, nowSec);
      }

      // 2A. Pontos de Terreno Estratégicos (Terreno Elevado, Altar Antigo, Forja em Ruínas)
      if (stage.terrainSpots && stage.terrainSpots.length > 0) {
        this.drawTerrainSpots(ctx, engine, stage, nowSec);
      }

      // 2B. Prévia animada das rotas antes da Onda 1 (mostra de onde vêm as hordas!)
      if (engine.waveIndex === 0 && engine.pathData && engine.pathData.length > 0) {
        this.drawPreWaveRouteHints(ctx, engine, stage, nowSec);
      }

      // 3. Portais de Névoa (Fog Gates) nas entradas das rotas
      this.drawFogGates(ctx, stage, nowSec);

      // 4. Poças de Lava de torres (Morteiro Ramo A) & Crateras de torres destruídas pelo Boss
      for (const z of engine.zones) {
        this.drawGroundZone(ctx, z, nowSec);
      }
      if (engine.craters && engine.craters.length > 0) {
        for (const c of engine.craters) {
          const frac = Math.max(0, Math.min(1, c.life / c.maxLife));
          ctx.save();
          ctx.translate(c.x, c.y);
          const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          cg.addColorStop(0, `rgba(239, 68, 68, ${0.42 * frac})`);
          cg.addColorStop(0.55, `rgba(24, 12, 16, ${0.72 * frac})`);
          cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(0, 3, 26, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(251, 146, 60, ${0.65 * frac})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 3, 18, 11, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Auras no chão de Santuários + Alcance da torre selecionada (em espaço do mundo = alcance real)
      for (const t of engine.towers) {
        if (t.type === 'shrine') {
          const pulse = 0.075 + 0.035 * Math.sin(nowSec * 3);
          ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, engine.getTowerEffectiveRange(t), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (engine.selectedTower) {
        const curRange = engine.getTowerEffectiveRange(engine.selectedTower);
        this.drawRangeCircle(
          ctx,
          engine.selectedTower.x,
          engine.selectedTower.y,
          curRange,
          'rgba(244, 216, 140, 0.72)',
          'rgba(212, 175, 90, 0.1)'
        );
        if (engine.previewUpgradeRange && engine.previewUpgradeRange !== curRange) {
          this.drawUpgradePreviewCircle(
            ctx,
            engine.selectedTower.x,
            engine.selectedTower.y,
            engine.previewUpgradeRange,
            curRange
          );
        }
        // Estandarte do Ponto de Vigília do Santuário selecionado
        if (engine.selectedTower.type === 'shrine' && engine.selectedTower.rallyPoint) {
          this.drawRallyMarker(ctx, engine.selectedTower, engine.selectedTower.rallyPoint.x, engine.selectedTower.rallyPoint.y, true, nowSec, false);
        }
      }

      // 5B. Retículo de seleção do inimigo inspecionado (sempre em pé e 1:1)
      if (engine.selectedEnemy && engine.selectedEnemy.hp > 0) {
        this.withUprightAt(ctx, engine.selectedEnemy.x, engine.selectedEnemy.y, () => {
          this.drawSelectedEnemyReticle(ctx, engine.selectedEnemy, nowSec);
        });
      }

      // 6. LISTA DE RENDERIZAÇÃO COM Y-SORTING (Profundidade 2.5D Real — no retrato ordena por X = vertical da tela!)
      const renderables = [];
      const depthKey = (obj) => (cam.rotated ? obj.x : obj.y);

      for (const prop of this.tallProps) {
        renderables.push({ y: depthKey(prop), kind: 'prop', obj: prop });
      }
      for (const t of engine.towers) {
        renderables.push({ y: depthKey(t), kind: 'tower', obj: t });
      }
      for (const s of engine.summons) {
        renderables.push({ y: depthKey(s), kind: 'summon', obj: s });
      }
      renderables.push({ y: depthKey(stage.bonfire), kind: 'bonfire', obj: stage.bonfire });

      const airEnemies = [];
      for (const e of engine.enemies) {
        if (e.flying) airEnemies.push(e);
        else renderables.push({ y: depthKey(e), kind: 'enemy', obj: e });
      }

      renderables.sort((a, b) => a.y - b.y);

      const drawEnemyUpright = (e) => {
        const origFacing = e.facing;
        if (cam.rotated) {
          const sinA = Math.sin(e.moveAngle || 0);
          if (Math.abs(sinA) > 0.2) e.facing = sinA > 0 ? -1 : 1;
        }
        this.withUprightAt(ctx, e.x, e.y, () => {
          TD.art.drawMonster25D(ctx, e, nowSec);
        });
        e.facing = origFacing;
      };

      for (const item of renderables) {
        if (item.kind === 'prop') {
          this.withUprightAt(ctx, item.obj.x, item.obj.y, () => {
            TD.art.drawProp25D(ctx, item.obj, stage, nowSec);
          });
        } else if (item.kind === 'tower') {
          const t = item.obj;
          const origAngle = t.angle;
          if (cam.rotated) t.angle = (origAngle || 0) + Math.PI * 0.5;
          this.withUprightAt(ctx, t.x, t.y, () => {
            TD.art.drawTower25D(ctx, t, nowSec, {
              selected: engine.selectedTower === t,
              buffed: t.buffed || engine.goldenVowTimer > 0
            });
          });
          t.angle = origAngle;
        } else if (item.kind === 'summon') {
          this.withUprightAt(ctx, item.obj.x, item.obj.y, () => {
            TD.art.drawSummon25D(ctx, item.obj, nowSec);
          });
        } else if (item.kind === 'bonfire') {
          this.withUprightAt(ctx, item.obj.x, item.obj.y, () => {
            this.drawBonfire(ctx, item.obj, engine.lives, engine.maxLives, nowSec);
          });
        } else if (item.kind === 'enemy') {
          drawEnemyUpright(item.obj);
        }
      }

      // 7. Inimigos Voadores (sempre acima das torres/estruturas)
      airEnemies.sort((a, b) => depthKey(a) - depthKey(b));
      for (const e of airEnemies) {
        drawEnemyUpright(e);
      }

      // 8. Projéteis, Raios, Telegrafia do Colosso & Partículas de Impacto (em tela, 1:1 sem distorcer)
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ss = cam.spriteScale;
      for (const e of engine.enemies) {
        if (e.hp > 0 && e.smashTarget && e.smashCharge > 0) {
          const tgt = e.smashTarget;
          const pct = Math.min(1, e.smashCharge / Math.max(0.1, e.smashWindup || 0.8));
          const p1 = this.worldToScreen(e.x, e.y, true);
          const p2 = this.worldToScreen(tgt.x, tgt.y, true);
          ctx.save();
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + pct * 0.65})`;
          ctx.lineWidth = (2 + pct * 3.5) * ss;
          ctx.setLineDash([7 * ss, 5 * ss]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y - 38 * ss);
          ctx.lineTo(p2.x, p2.y - 14 * ss);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = `rgba(254, 215, 102, ${0.45 + pct * 0.55})`;
          ctx.lineWidth = 2 * ss;
          ctx.beginPath();
          ctx.arc(p2.x, p2.y - 8 * ss, 30 * (1 - pct * 0.55) * ss, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();

      for (const p of engine.projectiles) {
        this.drawProjectile(ctx, p);
      }
      for (const fx of engine.effects) {
        this.drawEffect(ctx, fx);
      }
      if (engine.particles && engine.particles.length > 0) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const pt of engine.particles) {
          const a = Math.max(0, Math.min(1, pt.life / pt.maxLife));
          const sp = this.worldToScreen(pt.x, pt.y, true);
          ctx.globalAlpha = a;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, pt.size * ss, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (engine.globalFrostTimer > 0 || engine.goldenVowTimer > 0) {
        this.applyWorldTransform(ctx, drawOx, drawOy);
        if (engine.globalFrostTimer > 0) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.fillRect(0, 0, this.width, this.height);
        }
        if (engine.goldenVowTimer > 0) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, this.width - 6, this.height - 6);
        }
      }

      // 9B. Placas de hover dos Pontos de Terreno Estratégicos (acima de props/torres para nunca serem cortadas)
      if (stage.terrainSpots && stage.terrainSpots.length > 0) {
        this.drawTerrainSpotHoverPlaque(ctx, engine, stage);
      }

      // 10. Textos Flutuantes (sempre em pé e legíveis)
      for (const ft of engine.floatingTexts) {
        const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        this.withUprightAt(ctx, ft.x, ft.y, () => {
          ctx.globalAlpha = alpha;
          ctx.font = ft.bold ? '700 12px "Cinzel", Georgia, serif' : '600 11px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(6, 5, 4, 0.88)';
          ctx.strokeText(ft.text, ft.x, ft.y);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, ft.x, ft.y);
        });
      }

      // 11. Fantasma 2.5D de construção, mira de habilidade ou Ponto de Vigília (Mouse ou Prévia por Toque)
      const previewPt = engine.touchPreview
        ? engine.touchPreview
        : (engine.mouse.inside ? engine.mouse : null);

      if (previewPt) {
        const px = previewPt.x;
        const py = previewPt.y;
        this.applyWorldTransform(ctx, drawOx, drawOy);
        if (engine.settingRallyTower) {
          const rt = engine.settingRallyTower;
          const res = engine.resolveRallyPoint(rt, px, py);
          const maxR = engine.getTowerEffectiveRange(rt) + 75;
          this.drawRangeCircle(ctx, rt.x, rt.y, maxR, 'rgba(52, 211, 153, 0.65)', 'rgba(16, 185, 129, 0.08)');
          this.drawRallyMarker(ctx, rt, res.ok ? res.x : px, res.ok ? res.y : py, res.ok, nowSec, true);
        } else if (engine.targetingAbilityId) {
          const ab = TD.ABILITIES.find((a) => a.id === engine.targetingAbilityId);
          if (ab) {
            this.drawRangeCircle(ctx, px, py, ab.radius, 'rgba(249, 115, 22, 0.92)', 'rgba(249, 115, 22, 0.22)');
          }
        } else if (engine.placingTowerId) {
          const def = TD.TOWERS[engine.placingTowerId];
          const preset = engine.getPlacingPresetInfo() || TD.getTowerPresetInfo(engine.placingTowerId, 1, null);
          const isInf = !!(engine.stage && engine.stage.infiniteRunes);
          const resolved = engine.resolvePlacementCoords ? engine.resolvePlacementCoords(px, py) : { x: px, y: py, spot: null };
          const gx = resolved.x;
          const gy = resolved.y;
          const spot = resolved.spot;
          const spotDef = spot && TD.getTerrainSpotDef ? TD.getTerrainSpotDef(spot.type) : null;
          const blockingProp = engine.getBlockingPropAt ? engine.getBlockingPropAt(gx, gy) : null;
          const ok = engine.canPlaceTower(gx, gy) && engine.isTowerAllowed(engine.placingTowerId) && (isInf || engine.hasEnoughRunes(preset.directCost));
          const stroke = ok ? (spotDef ? spotDef.stroke : 'rgba(191, 160, 90, 0.84)') : 'rgba(196, 59, 67, 0.88)';
          const fill = ok ? (spotDef ? spotDef.fill : 'rgba(191, 160, 90, 0.11)') : 'rgba(138, 29, 36, 0.17)';

          // Destaca a área bloqueada do obstáculo se o jogador estiver tentando construir sobre ele
          if (blockingProp && TD.getPropBlockingZones) {
            ctx.save();
            ctx.strokeStyle = 'rgba(196, 59, 67, 0.82)';
            ctx.fillStyle = 'rgba(138, 29, 36, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 4]);
            for (const z of TD.getPropBlockingZones(blockingProp)) {
              ctx.beginPath();
              ctx.ellipse(z.x, z.y, z.rx, z.ry, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          const previewRange = spot && spot.type === 'high_ground'
            ? Math.round(preset.stats.range * 1.15)
            : preset.stats.range;
          this.drawRangeCircle(ctx, gx, gy, previewRange, stroke, fill);

          this.withUprightAt(ctx, gx, gy, () => {
            ctx.globalAlpha = ok ? 0.9 : 0.48;
            TD.art.drawTower25D(
              ctx,
              {
                type: def.id,
                x: gx,
                y: gy,
                level: preset.level,
                branch: preset.branch,
                angle: 0,
                recoil: 0,
                muzzleFlash: 0,
                id: 0
              },
              nowSec,
              { hidePips: preset.level === 1 }
            );
            ctx.globalAlpha = 0.98;
            const tag = isInf ? `${preset.badge} • ∞` : `${preset.badge} • ${preset.directCost} Runas`;
            this.drawGothicPlaque(ctx, gx, gy + 28, tag, {
              borderColor: ok ? (spotDef ? spotDef.color : '#bfa05a') : '#c43b43',
              textColor: ok ? '#efe0b4' : '#f1b3b7',
              font: '600 10px "Cinzel", Georgia, serif',
              padX: 10,
              height: 19
            });

            if (spotDef && ok) {
              const bonusLbl = TD.getTerrainSpotBonusLabel
                ? TD.getTerrainSpotBonusLabel(spot.type, def.id)
                : spotDef.shortLabel;
              this.drawGothicPlaque(ctx, gx, gy - 44, `${spotDef.name} • ${bonusLbl}`, {
                borderColor: spotDef.color,
                textColor: spotDef.accent || spotDef.color,
                font: '700 9.5px "Cinzel", Georgia, serif',
                padX: 10,
                height: 18,
                glowColor: spotDef.glow
              });
            }

            if (!ok) {
              ctx.strokeStyle = '#c43b43';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(gx - 13, gy - 13);
              ctx.lineTo(gx + 13, gy + 13);
              ctx.moveTo(gx + 13, gy - 13);
              ctx.lineTo(gx - 13, gy + 13);
              ctx.stroke();
            }
          });
        }
      }

      // 12. Atmosfera na arena (névoa no mundo; raios de luz, iluminação da Pira e clima em tela para sempre caírem/subirem na vertical!)
      this.applyWorldTransform(ctx, drawOx, drawOy);
      this.drawAtmosphericFog(ctx, engine.paused ? 0 : 0.016);
      this.drawGodRays(ctx, stage, nowSec);
      this.drawDynamicLighting(ctx, engine, stage, nowSec);
      this.drawWeather(ctx, stage, engine.paused ? 0 : 0.016, nowSec);

      ctx.restore();

      // 13. Vinheta cinematográfica unificada em toda a viewport (Chiaroscuro Soulsborne)
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const diagR = Math.hypot(cw, ch) * 0.56;
      const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.36, cw * 0.5, ch * 0.5, diagR);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.76, 'rgba(6,5,4,0.16)');
      vig.addColorStop(1, 'rgba(4,3,3,0.44)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }

    drawRallyMarker(ctx, tower, rx, ry, isValid, nowSec, isPreview) {
      const col = isValid ? '#34d399' : '#f87171';
      const glow = isValid ? 'rgba(52, 211, 153, 0.32)' : 'rgba(248, 113, 113, 0.30)';
      const wave = Math.sin(nowSec * 5.2) * 2.5;
      const cam = this.camera;
      const dpr = cam.dpr;
      const ss = cam.spriteScale;
      const tp = this.worldToScreen(tower.x, tower.y, true);
      const rp = this.worldToScreen(rx, ry, true);

      // Linha pontilhada ligando o Santuário ao Ponto de Vigília em espaço de tela
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = isValid ? 'rgba(52, 211, 153, 0.58)' : 'rgba(248, 113, 113, 0.55)';
      ctx.lineWidth = 1.6 * ss;
      ctx.setLineDash([5 * ss, 5 * ss]);
      ctx.beginPath();
      ctx.moveTo(tp.x, tp.y - 8 * ss);
      ctx.lineTo(rp.x, rp.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Halo, estandarte e rótulo sempre em pé e 1:1
      this.withUprightAt(ctx, rx, ry, () => {
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(rx, ry + 2, 16, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(rx, ry + 2, 14, 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#f3ead8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx, ry + 1);
        ctx.lineTo(rx, ry - 26);
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(rx, ry - 25);
        ctx.lineTo(rx + 17, ry - 20 + wave * 0.45);
        ctx.lineTo(rx + 12, ry - 15 + wave * 0.25);
        ctx.lineTo(rx, ry - 12);
        ctx.closePath();
        ctx.fill();

        if (isPreview) {
          ctx.font = '700 10px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          const lbl = isValid ? 'PONTO DE VIGÍLIA' : 'FORA DA ROTA / ALCANCE';
          const tw = ctx.measureText(lbl).width + 12;
          ctx.fillStyle = 'rgba(10, 9, 8, 0.92)';
          ctx.fillRect(rx - tw / 2, ry + 12, tw, 16);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.strokeRect(rx - tw / 2, ry + 12, tw, 16);
          ctx.fillStyle = isValid ? '#a7f3d0' : '#fca5a5';
          ctx.fillText(lbl, rx, ry + 23.5);
        }
      });
    }

    drawPreWaveRouteHints(ctx, engine, stage, nowSec) {
      ctx.save();
      const accent = (stage.palette && stage.palette.accent) || '#e4cb8d';
      for (let pi = 0; pi < engine.pathData.length; pi++) {
        const pd = engine.pathData[pi];
        if (!pd || pd.total < 20) continue;

        // Linha guia pontilhada sutil
        ctx.strokeStyle = 'rgba(228, 203, 141, 0.24)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 12]);
        ctx.lineDashOffset = -(nowSec * 46);
        ctx.beginPath();
        for (let i = 0; i < pd.pts.length; i++) {
          const pt = pd.pts[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Setas/brasas percorrendo a rota da entrada até a Pira
        const spacing = 115;
        const speed = 78;
        const offset = (nowSec * speed + pi * 40) % spacing;
        for (let d = offset; d < pd.total - 24; d += spacing) {
          const p0 = engine.samplePath(pi, d);
          const p1 = engine.samplePath(pi, Math.min(pd.total, d + 8));
          const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const edgeFade = Math.min(1, d / 40) * Math.min(1, (pd.total - d) / 48);
          ctx.save();
          ctx.translate(p0.x, p0.y);
          ctx.rotate(ang);
          ctx.globalAlpha = 0.72 * edgeFade;
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(-4, -4.5);
          ctx.lineTo(-1.5, 0);
          ctx.lineTo(-4, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawUpgradePreviewCircle(ctx, x, y, newR, curR) {
      const isExpand = newR > curR;
      const stroke = isExpand ? 'rgba(94, 214, 152, 0.92)' : 'rgba(130, 196, 224, 0.85)';
      const fill = isExpand ? 'rgba(94, 214, 152, 0.08)' : 'rgba(130, 196, 224, 0.06)';
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, newR, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Etiqueta de alcance sempre em pé em espaço de tela
      const cam = this.camera;
      const sp = this.worldToScreen(x, y, true);
      const topR = newR * cam.scaleY;
      const ss = cam.spriteScale;
      const dpr = cam.dpr;
      const diff = newR - curR;
      const label = diff > 0 ? `+${diff} Alcance` : `${diff} Alcance`;
      ctx.save();
      ctx.setTransform(ss * dpr, 0, 0, ss * dpr, 0, 0);
      const sx = sp.x / Math.max(0.001, ss);
      const sy = Math.max(18, (sp.y - topR) / Math.max(0.001, ss) - 6);
      ctx.font = '700 10.5px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(10, 9, 8, 0.9)';
      ctx.fillRect(sx - tw / 2, sy - 12, tw, 16);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - tw / 2, sy - 12, tw, 16);
      ctx.fillStyle = isExpand ? '#8ce8b9' : '#9ad0eb';
      ctx.fillText(label, sx, sy);
      ctx.restore();
    }

    drawSelectedEnemyReticle(ctx, e, nowSec) {
      const r = Math.max(18, (e.radius || 14) + (e.isBoss ? 12 : 6));
      const pulse = 1 + Math.sin(nowSec * 6.5) * 0.07;
      ctx.save();
      ctx.translate(e.x, e.y + 2);
      ctx.strokeStyle = e.isBoss ? 'rgba(232, 108, 114, 0.92)' : 'rgba(228, 203, 141, 0.92)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * pulse, r * 0.56 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawAnimatedBiomeFloor(ctx, stage, nowSec) {
      if (stage.id === 7) {
        // Raya Lucaria: círculo rúnico arcano girando lentamente no cruzamento central
        ctx.save();
        ctx.translate(460, 290);
        ctx.rotate(nowSec * 0.25);
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.34)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, 96, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 74, Math.sin(a) * 74);
          ctx.lineTo(Math.cos(a + 2.09) * 74, Math.sin(a + 2.09) * 74);
          ctx.stroke();
        }
        ctx.restore();
      } else if (stage.id === 9) {
        // Farum Azula: vórtice do ciclone girando ao fundo
        ctx.save();
        ctx.translate(this.width * 0.52, this.height * 0.48);
        ctx.rotate(nowSec * 0.18);
        ctx.strokeStyle = 'rgba(212, 175, 90, 0.1)';
        ctx.lineWidth = 2.2;
        for (let r = 80; r <= 440; r += 52) {
          ctx.beginPath();
          ctx.arc(0, 0, r, r * 0.02, r * 0.02 + Math.PI * 1.25);
          ctx.stroke();
        }
        ctx.restore();
      } else if (stage.id === 11) {
        // O Eclipse Primordial: grande selo do Eclipse girando sob a arena
        ctx.save();
        ctx.translate(475, 290);
        const pulse = 0.72 + 0.28 * Math.sin(nowSec * 1.8);
        ctx.rotate(nowSec * 0.1);
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.18 * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 195, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([14, 10]);
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.16 * pulse})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 212, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    drawRangeCircle(ctx, x, y, r, stroke, fill) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Anel interno sutil e marcas cardeais de cartografia medieval
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(4, r - 4), 0, Math.PI * 2);
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI * 0.5);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5));
        ctx.lineTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFogGates(ctx, stage, nowSec) {
      for (const pts of stage.paths) {
        const p0 = pts[0];
        const p1 = pts[1];
        const gx = Math.max(14, Math.min(this.width - 14, p0.x < 0 ? 12 : p0.x));
        const gy = Math.max(14, Math.min(this.height - 14, p0.y < 0 ? 12 : p0.y));
        const pulse = 0.72 + 0.28 * Math.sin(nowSec * 3.4);

        const grad = ctx.createRadialGradient(gx, gy, 3, gx, gy, 32);
        grad.addColorStop(0, `rgba(239, 68, 86, ${0.55 * pulse})`);
        grad.addColorStop(0.55, `rgba(185, 28, 28, ${0.22 * pulse})`);
        grad.addColorStop(1, 'rgba(239, 68, 86, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, 32, 0, Math.PI * 2);
        ctx.fill();

        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(ang);
        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-4, -6);
        ctx.lineTo(-1, 0);
        ctx.lineTo(-4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    drawBonfire(ctx, pos, lives, maxLives, nowSec) {
      const ratio = Math.max(0.15, lives / Math.max(1, maxLives));
      const flicker = Math.sin(nowSec * 11.5) * 2.2 + Math.cos(nowSec * 7.8) * 1.6;

      ctx.save();
      ctx.translate(pos.x, pos.y);

      // Luz quente da Fogueira da Graça espalhada no chão
      const glowR = (58 + flicker * 2.5) * (0.65 + 0.35 * ratio);
      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, glowR);
      grad.addColorStop(0, 'rgba(255, 244, 195, 0.62)');
      grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.28)');
      grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 2, glowR, glowR * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sprite 3D PBR pintado da Fogueira + Espada Espiralada + faíscas vivas!
      const bfSprite = TD.art && TD.art.getPropSprite ? TD.art.getPropSprite('bonfire') : null;
      if (bfSprite) {
        // Sombra projetada suave + oclusão ambiental justa sob a base hexagonal de pedra (ancorada no solo)
        if (TD.art && TD.art.drawSoftShadow) {
          TD.art.drawSoftShadow(ctx, 5, 7, 32, 13.5, 0.38);
          TD.art.drawSoftShadow(ctx, 0, 3.5, 27, 11.5, 0.82);
          TD.art.drawSoftShadow(ctx, 0, 6, 23, 8, 0.65);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.52)';
          ctx.beginPath();
          ctx.ellipse(0, 4, 26, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        const sz = 72;
        ctx.drawImage(bfSprite, -sz * 0.5, -sz * 0.80, sz, sz);

        // Chama viva pulsante alinhada ao cone de fogo + faíscas subindo
        const sway = Math.sin(nowSec * 8.5) * 2.0;
        const flH = (22 + flicker * 0.8) * (0.55 + 0.45 * ratio);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
        ctx.beginPath();
        ctx.moveTo(-7, -8);
        ctx.quadraticCurveTo(-5 + sway * 0.5, -8 - flH, sway, -14 - flH);
        ctx.quadraticCurveTo(5 + sway * 0.5, -8 - flH, 7, -8);
        ctx.closePath();
        ctx.fill();

        for (let sp = 0; sp < 5; sp++) {
          const life = (nowSec * 1.25 + sp * 0.37) % 1;
          const sx = Math.sin(nowSec * 4.2 + sp * 2.1) * 11;
          const sy = -14 - life * 44;
          ctx.fillStyle = `rgba(255, 226, 138, ${Math.max(0, 1 - life)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.6 * (1 - life * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // Base de pedra circular 2.5D + monte de ossos/cinzas
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath();
      ctx.ellipse(4, 9, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.ellipse(0, 5, 25, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4af5a';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Monte de cinzas e ossos cruzados (Dark Souls!)
      ctx.fillStyle = '#3f3a36';
      ctx.beginPath();
      ctx.moveTo(-18, 6);
      ctx.quadraticCurveTo(0, -11, 18, 6);
      ctx.closePath();
      ctx.fill();

      // Ossos carbonizados na base
      ctx.strokeStyle = '#d6d0c4';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 6); ctx.lineTo(6, -1);
      ctx.moveTo(11, 6); ctx.lineTo(-7, -1);
      ctx.stroke();

      // Brasas vivas pulsantes
      ctx.fillStyle = 'rgba(251, 146, 60, 0.88)';
      for (let e = -2; e <= 2; e++) {
        ctx.beginPath();
        ctx.arc(e * 4.5, 2 + Math.sin(nowSec * 9 + e) * 1.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chama multicamada realista com língua fluida
      const flameH = (32 + flicker) * (0.5 + 0.5 * ratio);
      const sway = Math.sin(nowSec * 8.5) * 2.4;
      ctx.fillStyle = 'rgba(220, 60, 12, 0.9)';
      ctx.beginPath();
      ctx.moveTo(-13, 4);
      ctx.bezierCurveTo(-14, -flameH * 0.45, -5 + sway, -flameH * 0.8, sway * 0.8, -flameH);
      ctx.bezierCurveTo(6 + sway, -flameH * 0.78, 14, -flameH * 0.45, 13, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-9, 4);
      ctx.bezierCurveTo(-9, -flameH * 0.4, -3 + sway * 0.6, -flameH * 0.65, sway * 0.4, -flameH * 0.82);
      ctx.bezierCurveTo(4 + sway * 0.6, -flameH * 0.65, 9, -flameH * 0.4, 9, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.quadraticCurveTo(-4, -flameH * 0.42, 0, -flameH * 0.58);
      ctx.quadraticCurveTo(4, -flameH * 0.42, 5, 4);
      ctx.closePath();
      ctx.fill();

      // Faíscas subindo da Fogueira
      for (let sp = 0; sp < 4; sp++) {
        const life = (nowSec * 1.2 + sp * 0.41) % 1;
        const sx = Math.sin(nowSec * 4 + sp * 2.1) * 10;
        const sy = -8 - life * 44;
        ctx.fillStyle = `rgba(255, 226, 138, ${Math.max(0, 1 - life)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 * (1 - life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Espada Espiralada (Coiled Sword) cravada com brilho metálico e reflexo quente
      ctx.strokeStyle = '#1f1c20';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(4, -5, -1, -18, 4, -34);
      ctx.stroke();

      const bladeGrad = ctx.createLinearGradient(0, 6, 4, -34);
      bladeGrad.addColorStop(0, '#fb923c');
      bladeGrad.addColorStop(0.4, '#cbd5e1');
      bladeGrad.addColorStop(1, '#f8fafc');
      ctx.strokeStyle = bladeGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(4, -5, -1, -18, 4, -34);
      ctx.stroke();
      // Guarda-mão ornamentada da Espada Espiralada
      ctx.strokeStyle = '#d4af5a';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.quadraticCurveTo(3, -24, 12, -23);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(4.5, -35, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawAtmosphericFog(ctx, dt) {
      if (!this.fogBanks || this.fogBanks.length === 0) return;
      ctx.save();
      for (const f of this.fogBanks) {
        if (dt > 0) {
          f.x += f.speed * dt;
          if (f.x - f.rx > this.width + 60) {
            f.x = -f.rx - 40;
          }
        }
        const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        g.addColorStop(0, `rgba(${f.rgb}, ${f.alpha})`);
        g.addColorStop(0.6, `rgba(${f.rgb}, ${f.alpha * 0.4})`);
        g.addColorStop(1, `rgba(${f.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawGodRays(ctx, stage, nowSec) {
      const rayConfigs = {
        1: { x: 140, color: 'rgba(185, 200, 220, 0.045)', dir: 1 },
        2: { x: 220, color: 'rgba(150, 220, 145, 0.055)', dir: 1 },
        6: { x: 760, color: 'rgba(185, 225, 255, 0.075)', dir: -1 },
        7: { x: 460, color: 'rgba(145, 165, 255, 0.07)', dir: 0 },
        8: { x: 455, color: 'rgba(255, 130, 50, 0.055)', dir: 0 },
        9: { x: 780, color: 'rgba(250, 215, 130, 0.065)', dir: -1 },
        10: { x: 920, color: 'rgba(255, 222, 118, 0.11)', dir: -1 },
        11: { x: 475, color: 'rgba(239, 68, 68, 0.085)', dir: 0 }
      };
      const cfg = rayConfigs[stage.id];
      if (!cfg) return;

      const cam = this.camera;
      const dpr = cam.dpr;
      const vw = cam.viewW;
      const vh = cam.viewH;
      const baseFrac = cfg.x / this.width;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.85 + 0.15 * Math.sin(nowSec * 0.9);
      ctx.globalAlpha = pulse;
      for (let i = 0; i < 3; i++) {
        const ox = baseFrac * vw + (i - 1) * (vw * 0.12);
        const spread = cfg.dir === -1 ? -vw * 0.2 : cfg.dir === 1 ? vw * 0.19 : (i - 1) * (vw * 0.09);
        const grad = ctx.createLinearGradient(ox, 0, ox + spread, vh * 0.92);
        grad.addColorStop(0, cfg.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - vw * 0.035, 0);
        ctx.lineTo(ox + vw * 0.042, 0);
        ctx.lineTo(ox + spread + vw * 0.11, vh);
        ctx.lineTo(ox + spread - vw * 0.09, vh);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawDynamicLighting(ctx, engine, stage, nowSec) {
      const cam = this.camera;
      const dpr = cam.dpr;
      const ss = cam.spriteScale;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';

      // Fogueira irradia calor suave no ambiente
      const bf = stage.bonfire;
      const bfp = this.worldToScreen(bf.x, bf.y, true);
      const bfFlick = 0.9 + 0.1 * Math.sin(nowSec * 10);
      const bfR = 115 * bfFlick * ss;
      const bfGrad = ctx.createRadialGradient(bfp.x, bfp.y - 10 * ss, 4 * ss, bfp.x, bfp.y - 10 * ss, bfR);
      bfGrad.addColorStop(0, 'rgba(255, 175, 70, 0.18)');
      bfGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.07)');
      bfGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bfGrad;
      ctx.beginPath();
      ctx.arc(bfp.x, bfp.y - 10 * ss, bfR, 0, Math.PI * 2);
      ctx.fill();

      // Luz dramática de Boss ativo
      for (const e of engine.enemies) {
        if (!e.isBoss || e.hp <= 0) continue;
        const ep = this.worldToScreen(e.x, e.y, true);
        const r = (e.phase2Active ? 105 : 74) * ss;
        const g = ctx.createRadialGradient(ep.x, ep.y - 12 * ss, 4 * ss, ep.x, ep.y - 12 * ss, r);
        g.addColorStop(0, e.phase2Active ? 'rgba(255, 160, 50, 0.22)' : 'rgba(220, 45, 55, 0.14)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y - 12 * ss, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    drawGroundZone(ctx, z, nowSec) {
      const alpha = Math.min(1, z.life / 0.8);
      ctx.save();
      ctx.globalAlpha = 0.65 * alpha;
      const r = z.radius + Math.sin(nowSec * 6.5) * 2;
      const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#f97316');
      g.addColorStop(0.8, '#b91c1c');
      g.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y, r, r * 0.76, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawProjectile(ctx, p) {
      const screenAngle = this.worldAngleToScreen(p.angle);
      this.withUprightAt(ctx, p.x, p.y, () => {
        ctx.translate(p.x, p.y);

        if (p.kind === 'mortar') {
          const arc = p.arcOffset || 0;
          // Sombra no solo
          ctx.fillStyle = 'rgba(0,0,0,0.38)';
          ctx.beginPath();
          ctx.ellipse(0, 4, 7, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          // Projétil elevado no arco 2.5D (sempre sobe na vertical da tela!)
          ctx.translate(0, -arc);
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 11);
          g.addColorStop(0, '#fffbeb');
          g.addColorStop(0.45, p.color || '#f97316');
          g.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#292524';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(-1, -1, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'ballista') {
          ctx.rotate(screenAngle);
          const trail = ctx.createLinearGradient(-26, 0, 10, 0);
          trail.addColorStop(0, 'rgba(255,255,255,0)');
          trail.addColorStop(1, p.color || '#fef08a');
          ctx.strokeStyle = trail;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-26, 0);
          ctx.lineTo(10, 0);
          ctx.stroke();

          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.moveTo(15, 0);
          ctx.lineTo(6, -4);
          ctx.lineTo(8, 0);
          ctx.lineTo(6, 4);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'arcane') {
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 9);
          g.addColorStop(0, '#fff');
          g.addColorStop(0.45, p.color || '#c084fc');
          g.addColorStop(1, 'rgba(192,132,252,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(screenAngle);
          ctx.strokeStyle = p.color || '#facc15';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(7, 0);
          ctx.stroke();
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(5, -2.5);
          ctx.lineTo(5, 2.5);
          ctx.closePath();
          ctx.fill();
        }
      });
    }

    drawEffect(ctx, fx) {
      const t = 1 - fx.life / fx.maxLife;
      const cam = this.camera;
      const dpr = cam.dpr;
      const ss = cam.spriteScale;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fx.type === 'ring') {
        const sp = this.worldToScreen(fx.x, fx.y, true);
        const r = (fx.startR + (fx.endR - fx.startR) * t) * ss;
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = (fx.lineWidth || 3) * ss;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r, r * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (fx.fill) {
          ctx.fillStyle = fx.fill;
          ctx.globalAlpha = Math.max(0, (1 - t) * 0.34);
          ctx.fill();
        }
      } else if (fx.type === 'lightning') {
        ctx.globalAlpha = Math.max(0, 1 - t);
        const drawBolt = (lw, col) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw * ss;
          ctx.beginPath();
          fx.points.forEach((pt, idx) => {
            const sp = this.worldToScreen(pt.x, pt.y, true);
            if (idx === 0) ctx.moveTo(sp.x, sp.y - 12 * ss);
            else {
              const jx = (Math.random() - 0.5) * 9 * ss;
              const jy = (Math.random() - 0.5) * 9 * ss;
              ctx.lineTo(sp.x + jx, sp.y + jy - 8 * ss);
            }
          });
          ctx.stroke();
        };
        drawBolt(5, fx.color || '#f43f5e');
        drawBolt(1.8, '#fff1f2');
      } else if (fx.type === 'beam') {
        const p1 = this.worldToScreen(fx.x1, fx.y1, true);
        const p2 = this.worldToScreen(fx.x2, fx.y2, true);
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = fx.color || '#38bdf8';
        ctx.lineWidth = 6 * (1 - t * 0.5) * ss;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 12 * ss);
        ctx.lineTo(p2.x, p2.y - 12 * ss);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * (1 - t * 0.5) * ss;
        ctx.stroke();
      } else if (fx.type === 'eclipse_smash') {
        const p1 = this.worldToScreen(fx.x1, fx.y1, true);
        const p2 = this.worldToScreen(fx.x2, fx.y2, true);
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 11 * (1 - t * 0.6) * ss;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 36 * ss);
        ctx.lineTo((p1.x + p2.x) * 0.5 + (Math.random() - 0.5) * 14 * ss, (p1.y + p2.y) * 0.5 - 26 * ss);
        ctx.lineTo(p2.x, p2.y - 10 * ss);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.6 * (1 - t * 0.6) * ss;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawWeather(ctx, stage, dt, nowSec) {
      const type = stage.weather;
      const cam = this.camera;
      const dpr = cam.dpr;
      const vw = cam.viewW;
      const vh = cam.viewH;
      const ss = cam.spriteScale;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of this.weatherParticles) {
        if (dt > 0) {
          if (type === 'embers' || type === 'spores' || type === 'arcane' || type === 'eclipse') {
            p.y -= p.speed * 0.6 * dt;
            p.x += Math.sin(nowSec * 2 + p.phase) * 20 * dt;
          } else if (type === 'rain') {
            p.y += p.speed * 4.2 * dt;
            p.x -= 48 * dt;
          } else if (type === 'wind' || type === 'storm') {
            p.x += p.speed * 2.5 * dt;
            p.y += Math.sin(nowSec * 3 + p.phase) * 20 * dt;
          } else {
            p.y += p.speed * 0.78 * dt;
            p.x += (p.drift + Math.sin(nowSec * 2 + p.phase) * 14) * dt;
          }

          if (p.y > this.height + 10) p.y = -10;
          if (p.y < -10) p.y = this.height + 10;
          if (p.x > this.width + 10) p.x = -10;
          if (p.x < -10) p.x = this.width + 10;
        }

        const sx = (p.x / this.width) * vw;
        const sy = (p.y / this.height) * vh;
        const ps = p.size * ss;

        if (type === 'rain') {
          ctx.strokeStyle = 'rgba(186, 214, 240, 0.3)';
          ctx.lineWidth = 1.1 * ss;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 4 * ss, sy + 11 * ss);
          ctx.stroke();
        } else if (type === 'snow') {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'embers') {
          ctx.fillStyle = 'rgba(251, 146, 60, 0.82)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'eclipse') {
          ctx.fillStyle = p.phase > 3.14 ? 'rgba(239, 68, 68, 0.82)' : 'rgba(254, 215, 102, 0.78)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps * 1.05, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'goldPetals') {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, ps * 1.5, ps * 0.65, nowSec + p.phase, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'spores') {
          ctx.fillStyle = 'rgba(134, 239, 172, 0.5)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'rot') {
          ctx.fillStyle = 'rgba(244, 114, 182, 0.54)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'arcane') {
          ctx.fillStyle = 'rgba(165, 180, 252, 0.62)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'wind' || type === 'storm') {
          ctx.strokeStyle = type === 'storm' ? 'rgba(253, 224, 71, 0.28)' : 'rgba(226, 232, 240, 0.24)';
          ctx.lineWidth = 1.2 * ss;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 15 * ss, sy + 1 * ss);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(203, 213, 225, 0.36)';
          ctx.beginPath();
          ctx.arc(sx, sy, ps * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawGothicPlaque(ctx, cx, cy, text, opts = {}) {
      const font = opts.font || '700 8.8px "Cinzel", Georgia, serif';
      const subText = opts.subText || '';
      const subFont = opts.subFont || '700 8.5px "Cinzel", Georgia, serif';
      const padX = opts.padX !== undefined ? opts.padX : 9;
      const borderColor = opts.borderColor || '#bfa05a';
      const textColor = opts.textColor || '#e8d5a3';
      const subColor = opts.subColor || borderColor;
      const alpha = opts.alpha !== undefined ? opts.alpha : 1;

      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = font;
      let w = ctx.measureText(text).width;
      if (subText) {
        ctx.font = subFont;
        w = Math.max(w, ctx.measureText(subText).width);
      }
      const boxW = Math.ceil(w + padX * 2);
      const boxH = opts.height || (subText ? 30 : 17);
      const x0 = cx - boxW * 0.5;
      const y0 = cy - boxH * 0.5;
      const ch = 4;

      // Sombra suave da placa sobre o terreno
      ctx.fillStyle = 'rgba(4, 3, 2, 0.56)';
      ctx.beginPath();
      ctx.moveTo(x0 + ch + 1, y0 + 2);
      ctx.lineTo(x0 + boxW - ch + 1, y0 + 2);
      ctx.lineTo(x0 + boxW + 1, y0 + ch + 2);
      ctx.lineTo(x0 + boxW + 1, y0 + boxH - ch + 2);
      ctx.lineTo(x0 + boxW - ch + 1, y0 + boxH + 2);
      ctx.lineTo(x0 + ch + 1, y0 + boxH + 2);
      ctx.lineTo(x0 + 1, y0 + boxH - ch + 2);
      ctx.lineTo(x0 + 1, y0 + ch + 2);
      ctx.closePath();
      ctx.fill();

      // Corpo chanfrado de obsidiana com gradiente sutil
      const bg = ctx.createLinearGradient(0, y0, 0, y0 + boxH);
      bg.addColorStop(0, 'rgba(22, 18, 15, 0.92)');
      bg.addColorStop(1, 'rgba(9, 7, 6, 0.95)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(x0 + ch, y0);
      ctx.lineTo(x0 + boxW - ch, y0);
      ctx.lineTo(x0 + boxW, y0 + ch);
      ctx.lineTo(x0 + boxW, y0 + boxH - ch);
      ctx.lineTo(x0 + boxW - ch, y0 + boxH);
      ctx.lineTo(x0 + ch, y0 + boxH);
      ctx.lineTo(x0, y0 + boxH - ch);
      ctx.lineTo(x0, y0 + ch);
      ctx.closePath();
      ctx.fill();

      if (opts.glowColor) {
        const tg = ctx.createLinearGradient(0, y0, 0, y0 + boxH);
        tg.addColorStop(0, opts.glowColor);
        tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = tg;
        ctx.fill();
      }

      // Moldura fina + brilho superior
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.95;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 244, 214, 0.14)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x0 + ch + 1, y0 + 1);
      ctx.lineTo(x0 + boxW - ch - 1, y0 + 1);
      ctx.stroke();

      // Pequenos losangos góticos nas extremidades laterais
      ctx.fillStyle = borderColor;
      const drawPip = (px, py) => {
        ctx.beginPath();
        ctx.moveTo(px, py - 2.1);
        ctx.lineTo(px + 2.1, py);
        ctx.lineTo(px, py + 2.1);
        ctx.lineTo(px - 2.1, py);
        ctx.closePath();
        ctx.fill();
      };
      drawPip(x0 + 0.5, cy);
      drawPip(x0 + boxW - 0.5, cy);

      // Texto com sombra de leitura
      if (subText) {
        ctx.font = font;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillText(text, cx, cy - 5.2);
        ctx.fillStyle = textColor;
        ctx.fillText(text, cx, cy - 6);

        ctx.font = subFont;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillText(subText, cx, cy + 6.8);
        ctx.fillStyle = subColor;
        ctx.fillText(subText, cx, cy + 6);
      } else {
        ctx.font = font;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillText(text, cx, cy + 1.1);
        ctx.fillStyle = textColor;
        ctx.fillText(text, cx, cy + 0.3);
      }

      ctx.restore();
    }

    drawTerrainSpots(ctx, engine, stage, nowSec) {
      if (!stage.terrainSpots || !TD.getTerrainSpotDef) return;
      const placing = !!engine.placingTowerId;
      const pointerPt = engine.touchPreview
        ? engine.touchPreview
        : (engine.mouse.inside ? engine.mouse : null);

      let snappedSpot = null;
      if (placing && pointerPt && engine.resolvePlacementCoords) {
        snappedSpot = engine.resolvePlacementCoords(pointerPt.x, pointerPt.y).spot;
      }

      const drawOctPath = (cx, cy, rx, ry) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const px = cx + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * ry;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      const drawExtrudedOct = (cx, cy, rx, ry, h, topA, topB, sideL, sideR, rimCol) => {
        const pts = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
        }
        // Paredes frontais 2.5D (faces visíveis voltadas para baixo)
        for (let i = 0; i < 8; i++) {
          const p1 = pts[i];
          const p2 = pts[(i + 1) % 8];
          if ((p1.y + p2.y) * 0.5 < cy - ry * 0.15) continue;
          const midX = (p1.x + p2.x) * 0.5 - cx;
          ctx.fillStyle = midX < -rx * 0.15 ? sideL : sideR;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y - h);
          ctx.lineTo(p2.x, p2.y - h);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(6, 5, 4, 0.58)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
        // Face superior chanfrada
        const tg = ctx.createRadialGradient(cx - rx * 0.3, cy - h - ry * 0.3, 2, cx, cy - h, rx * 1.15);
        tg.addColorStop(0, topA);
        tg.addColorStop(1, topB);
        ctx.fillStyle = tg;
        drawOctPath(cx, cy - h, rx, ry);
        ctx.fill();
        ctx.strokeStyle = rimCol || 'rgba(10, 8, 7, 0.78)';
        ctx.lineWidth = 1.05;
        ctx.stroke();

        // Brilho especular suave na aresta superior esquerda
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[4].x, pts[4].y - h);
        ctx.lineTo(pts[5].x, pts[5].y - h);
        ctx.lineTo(pts[6].x, pts[6].y - h);
        ctx.stroke();
      };

      const drawRunestone = (x, y, h, glowAlpha) => {
        // Sombra do pequeno obelisco rúnico
        ctx.fillStyle = 'rgba(4, 3, 6, 0.48)';
        ctx.beginPath();
        ctx.ellipse(x + 1.5, y + 1.2, 3.6, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Corpo de obsidiana esculpido
        const sg = ctx.createLinearGradient(x - 3, y - h, x + 3, y);
        sg.addColorStop(0, '#4a4361');
        sg.addColorStop(0.5, '#272336');
        sg.addColorStop(1, '#12101a');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(x - 2.6, y);
        ctx.lineTo(x - 1.8, y - h);
        ctx.lineTo(x, y - h - 2.2);
        ctx.lineTo(x + 1.8, y - h);
        ctx.lineTo(x + 2.6, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(10, 8, 16, 0.85)';
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Gema / glifo aceso na face da pedra
        ctx.fillStyle = `rgba(216, 198, 255, ${glowAlpha})`;
        ctx.beginPath();
        ctx.moveTo(x, y - h - 0.5);
        ctx.lineTo(x + 1.1, y - h * 0.55);
        ctx.lineTo(x, y - h * 0.25);
        ctx.lineTo(x - 1.1, y - h * 0.55);
        ctx.closePath();
        ctx.fill();
      };

      for (const spot of stage.terrainSpots) {
        const def = TD.getTerrainSpotDef(spot.type);
        if (!def) continue;
        const occupied = engine.towers.some((t) => Math.hypot(t.x - spot.x, t.y - spot.y) < 28);
        const isSnapped = !occupied && snappedSpot === spot;
        const isHovered = !occupied && !placing && !!pointerPt && Math.hypot(pointerPt.x - spot.x, pointerPt.y - spot.y) < 30;
        const activeBoost = isSnapped ? 1 : (isHovered ? 0.75 : (placing && !occupied ? 0.55 : 0));
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * 2.4 + spot.x * 0.035 + spot.y * 0.02);

        this.withUprightAt(ctx, spot.x, spot.y, () => {
          ctx.save();
          ctx.translate(spot.x, spot.y);

          // Sombra de oclusão ambiental ancorando a arquitetura de pedra no terreno
          if (TD.art && TD.art.drawSoftShadow) {
            TD.art.drawSoftShadow(ctx, 2, 7.5, 33, 20, 0.52);
            TD.art.drawSoftShadow(ctx, 0, 5, 29, 17.5, 0.42);
          }

          // Aura sutil no solo quando livre em modo construção/hover ou quando ocupada
          if (activeBoost > 0 || occupied) {
            const auraR = occupied ? 31 : 33 + activeBoost * 4;
            const ag = ctx.createRadialGradient(0, 3, 6, 0, 3, auraR);
            const auraAlpha = isSnapped ? 0.34 : (occupied ? 0.16 : 0.14 + activeBoost * 0.12);
            ag.addColorStop(0, def.glow);
            ag.addColorStop(0.6, def.fill);
            ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.save();
            ctx.globalAlpha = auraAlpha * (0.85 + 0.15 * pulse);
            ctx.fillStyle = ag;
            ctx.beginPath();
            ctx.ellipse(0, 3, auraR, auraR * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          if (spot.type === 'high_ground') {
            /* === TERRENO ELEVADO: Platô Octogonal Escalonado de Vigia === */
            // Saia rochosa / base inferior encrustada no solo
            const baseRx = occupied ? 30.5 : 28.5;
            const baseRy = occupied ? 18.4 : 17.2;
            drawExtrudedOct(0, 6.5, baseRx, baseRy, 4.2, '#3c372f', '#25211c', '#2b2620', '#171411', 'rgba(10, 9, 7, 0.85)');

            // Segundo degrau elevado (sensação real de altitude em 2.5D)
            const topH = occupied ? 4.2 : 5.4;
            drawExtrudedOct(0, 2.2, occupied ? 25.0 : 23.2, occupied ? 15.0 : 14.0, topH, '#5a5244', '#37322a', '#443d32', '#231f1a', 'rgba(14, 12, 9, 0.85)');

            const topY = 2.2 - topH;

            // Juntas sutis de cantaria no piso superior
            ctx.strokeStyle = 'rgba(12, 10, 8, 0.35)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(-14, topY - 1); ctx.lineTo(14, topY + 1.5);
            ctx.moveTo(-4, topY - 9); ctx.lineTo(2, topY + 9);
            ctx.stroke();

            // Aro dourado envelhecido incrustado na pedra + 4 marcas cardeais de alcance
            const goldAlpha = occupied ? 0.56 : (0.52 + 0.22 * pulse + activeBoost * 0.28);
            ctx.strokeStyle = `rgba(222, 188, 102, ${Math.min(1, goldAlpha)})`;
            ctx.lineWidth = isSnapped ? 1.85 : 1.25;
            ctx.beginPath();
            ctx.ellipse(0, topY, 17.8, 10.6, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Marcas cardeais gravadas
            ctx.strokeStyle = `rgba(245, 223, 156, ${Math.min(1, goldAlpha * 0.9)})`;
            ctx.lineWidth = 1.2;
            const ticks = [[0, -10.6, 0, -13.4], [0, 10.6, 0, 13.4], [-17.8, 0, -21.2, 0], [17.8, 0, 21.2, 0]];
            for (const [x1, y1, x2, y2] of ticks) {
              ctx.beginPath();
              ctx.moveTo(x1, topY + y1);
              ctx.lineTo(x2, topY + y2);
              ctx.stroke();
            }

            // Emblema gravado em perspectiva 2.5D no centro do platô quando livre
            if (!occupied) {
              ctx.save();
              ctx.translate(0, topY);
              ctx.scale(1, 0.62);
              // Sombra entalhada
              ctx.strokeStyle = 'rgba(10, 8, 6, 0.72)';
              ctx.lineWidth = 3.2;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(-7.5, 2); ctx.lineTo(0, -6.5); ctx.lineTo(7.5, 2);
              ctx.moveTo(-5.5, 8); ctx.lineTo(0, 1.5); ctx.lineTo(5.5, 8);
              ctx.stroke();

              // Filete dourado entalhado
              ctx.strokeStyle = `rgba(245, 223, 156, ${Math.min(1, 0.72 + 0.2 * pulse + activeBoost * 0.2)})`;
              ctx.lineWidth = 1.8;
              ctx.stroke();
              ctx.restore();

              // Partículas sutis de poeira dourada / vento elevado
              for (let i = 0; i < 3; i++) {
                const ph = (nowSec * 0.55 + i * 0.33 + spot.x * 0.01) % 1;
                const mx = Math.sin(nowSec * 1.4 + i * 2.4) * 12;
                const my = topY - 2 - ph * 18;
                ctx.fillStyle = `rgba(245, 223, 156, ${Math.sin(ph * Math.PI) * (0.45 + activeBoost * 0.35)})`;
                ctx.beginPath();
                ctx.arc(mx, my, 1.15, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          } else if (spot.type === 'ancient_altar') {
            /* === ALTAR ANTIGO: Laje de Obsidiana + 4 Pedras Rúnicas === */
            // Pedras rúnicas traseiras (profundidade 2.5D)
            const runeGlow = occupied ? 0.55 + 0.25 * pulse : 0.62 + 0.32 * pulse + activeBoost * 0.2;
            drawRunestone(-17.5, -6.5, 6.2, Math.min(1, runeGlow));
            drawRunestone(17.5, -6.5, 6.2, Math.min(1, runeGlow));

            // Laje circular esculpida de obsidiana/ardósia escura
            const aRx = occupied ? 29.8 : 27.5;
            const aRy = occupied ? 17.8 : 16.5;
            const sideG = ctx.createLinearGradient(-aRx, 0, aRx, 0);
            sideG.addColorStop(0, '#2a2538');
            sideG.addColorStop(0.5, '#191624');
            sideG.addColorStop(1, '#0e0c15');
            ctx.fillStyle = sideG;
            ctx.beginPath();
            ctx.ellipse(0, 5.5, aRx, aRy, 0, 0, Math.PI);
            ctx.lineTo(-aRx, 1.5);
            ctx.ellipse(0, 1.5, aRx, aRy, 0, Math.PI, 0, true);
            ctx.closePath();
            ctx.fill();

            const slabG = ctx.createRadialGradient(-8, -3, 2, 0, 1.5, aRx + 1);
            slabG.addColorStop(0, '#3a344c');
            slabG.addColorStop(0.6, '#231f31');
            slabG.addColorStop(1, '#14111d');
            ctx.fillStyle = slabG;
            ctx.beginPath();
            ctx.ellipse(0, 1.5, aRx, aRy, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(10, 8, 16, 0.88)';
            ctx.lineWidth = 1.1;
            ctx.stroke();

            // Rim-light frio lunar na borda superior-esquerda
            ctx.strokeStyle = 'rgba(216, 204, 255, 0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(0, 1.5, aRx - 1, aRy - 0.7, 0, Math.PI * 0.95, Math.PI * 1.75);
            ctx.stroke();

            // Juntas radiais das lajes de pedra
            ctx.strokeStyle = 'rgba(8, 6, 14, 0.45)';
            ctx.lineWidth = 0.85;
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * Math.PI * 2 + 0.25;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * 10, 1.5 + Math.sin(a) * 6);
              ctx.lineTo(Math.cos(a) * 26, 1.5 + Math.sin(a) * 15.5);
              ctx.stroke();
            }

            // Círculo rúnico astrolábico girando lentamente em perspectiva 2.5D
            ctx.save();
            ctx.translate(0, 1.5);
            ctx.scale(1, 0.6);
            const ringAlpha = occupied ? 0.54 : (0.58 + 0.25 * pulse + activeBoost * 0.28);

            // Brilho difuso interno do selo
            const coreG = ctx.createRadialGradient(0, 0, 1, 0, 0, 20);
            coreG.addColorStop(0, `rgba(182, 158, 255, ${occupied ? 0.14 : 0.24 + 0.1 * pulse})`);
            coreG.addColorStop(1, 'rgba(148, 114, 245, 0)');
            ctx.fillStyle = coreG;
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(nowSec * 0.24);
            ctx.strokeStyle = `rgba(182, 158, 255, ${Math.min(1, ringAlpha)})`;
            ctx.lineWidth = isSnapped ? 1.9 : 1.35;
            ctx.beginPath();
            ctx.arc(0, 0, 20.5, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(221, 208, 255, ${Math.min(1, ringAlpha * 0.72)})`;
            ctx.lineWidth = 0.95;
            ctx.beginPath();
            ctx.arc(0, 0, 15.8, 0, Math.PI * 2);
            ctx.stroke();

            // 8 glifos/marcas rúnicas gravadas entre os dois anéis
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * 16.2, Math.sin(a) * 16.2);
              ctx.lineTo(Math.cos(a) * 20.2, Math.sin(a) * 20.2);
              ctx.stroke();
            }

            // Estrela arcana de 8 pontas gravada no centro quando livre
            if (!occupied) {
              ctx.rotate(-nowSec * 0.48);
              ctx.fillStyle = `rgba(221, 208, 255, ${Math.min(1, 0.72 + 0.22 * pulse + activeBoost * 0.18)})`;
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                const r = i % 2 === 0 ? 10.5 : 3.4;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            // Pedras rúnicas frontais
            drawRunestone(-19.5, 10.2, 5.2, Math.min(1, runeGlow));
            drawRunestone(19.5, 10.2, 5.2, Math.min(1, runeGlow));

            // Fagulhas arcanas suaves subindo
            const wispCount = occupied ? 2 : 3;
            for (let i = 0; i < wispCount; i++) {
              const ph = (nowSec * 0.62 + i * 0.34 + spot.y * 0.01) % 1;
              const wx = Math.cos(nowSec * 1.6 + i * 2.1) * (occupied ? 20 : 12);
              const wy = 0 - ph * 22;
              ctx.fillStyle = `rgba(216, 198, 255, ${Math.sin(ph * Math.PI) * (0.52 + activeBoost * 0.32)})`;
              ctx.beginPath();
              ctx.arc(wx, wy, 1.3 * (1 - ph * 0.3), 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            /* === FORJA EM RUÍNAS: Lareira de Basalto Carbonizado + Fissuras de Brasa === */
            // Borda da lareira de basalto escuro
            const fRx = occupied ? 29.8 : 27.5;
            const fRy = occupied ? 17.9 : 16.6;
            const fSide = ctx.createLinearGradient(-fRx, 0, fRx, 0);
            fSide.addColorStop(0, '#36261f');
            fSide.addColorStop(0.5, '#1e1512');
            fSide.addColorStop(1, '#0f0a08');
            ctx.fillStyle = fSide;
            ctx.beginPath();
            ctx.ellipse(0, 5.8, fRx, fRy, 0, 0, Math.PI);
            ctx.lineTo(-fRx, 1.8);
            ctx.ellipse(0, 1.8, fRx, fRy, 0, Math.PI, 0, true);
            ctx.closePath();
            ctx.fill();

            // Face superior carbonizada
            const fTop = ctx.createRadialGradient(0, 1.8, 3, 0, 1.8, fRx);
            fTop.addColorStop(0, '#382219');
            fTop.addColorStop(0.55, '#251a16');
            fTop.addColorStop(1, '#16100d');
            ctx.fillStyle = fTop;
            ctx.beginPath();
            ctx.ellipse(0, 1.8, fRx, fRy, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(10, 7, 5, 0.88)';
            ctx.lineWidth = 1.1;
            ctx.stroke();

            // Meia-mureta traseira em ruínas (dá silhueta arquitetônica 2.5D sem tampar torres!)
            const wallBlocks = [
              { a0: Math.PI * 1.08, a1: Math.PI * 1.34, h: 6.5 },
              { a0: Math.PI * 1.37, a1: Math.PI * 1.64, h: 8.2 },
              { a0: Math.PI * 1.67, a1: Math.PI * 1.92, h: 5.5 }
            ];
            for (const blk of wallBlocks) {
              const x0 = Math.cos(blk.a0) * 25.5;
              const y0 = 1.8 + Math.sin(blk.a0) * 15.2;
              const x1 = Math.cos(blk.a1) * 25.5;
              const y1 = 1.8 + Math.sin(blk.a1) * 15.2;
              const xm = Math.cos((blk.a0 + blk.a1) * 0.5) * 25.5;
              const ym = 1.8 + Math.sin((blk.a0 + blk.a1) * 0.5) * 15.2;
              ctx.fillStyle = '#332823';
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.quadraticCurveTo(xm, ym, x1, y1);
              ctx.lineTo(x1, y1 - blk.h);
              ctx.quadraticCurveTo(xm, ym - blk.h - 1.2, x0, y0 - blk.h);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = 'rgba(10, 7, 5, 0.85)';
              ctx.lineWidth = 0.85;
              ctx.stroke();
              // Topo iluminado quente
              ctx.strokeStyle = 'rgba(244, 174, 114, 0.25)';
              ctx.beginPath();
              ctx.moveTo(x0, y0 - blk.h);
              ctx.quadraticCurveTo(xm, ym - blk.h - 1.2, x1, y1 - blk.h);
              ctx.stroke();
            }

            // Brilho interno das brasas nas fissuras do piso
            const emberPulse = 0.62 + 0.38 * Math.sin(nowSec * 3.4 + spot.x * 0.05);
            const emberG = ctx.createRadialGradient(0, 2, 1, 0, 2, 20);
            emberG.addColorStop(0, `rgba(251, 146, 60, ${occupied ? 0.24 : 0.38 * emberPulse})`);
            emberG.addColorStop(0.55, `rgba(217, 78, 22, ${occupied ? 0.12 : 0.18 * emberPulse})`);
            emberG.addColorStop(1, 'rgba(180, 50, 12, 0)');
            ctx.fillStyle = emberG;
            ctx.beginPath();
            ctx.ellipse(0, 2, 21, 12.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Fissuras incandescentes radiais nas pedras da forja
            ctx.strokeStyle = `rgba(248, 152, 72, ${Math.min(1, (occupied ? 0.48 : 0.56) * emberPulse + activeBoost * 0.35)})`;
            ctx.lineWidth = isSnapped ? 1.55 : 1.1;
            const cracks = [
              [[-6, 1], [-14, -2], [-21, 0]],
              [[6, 1], [15, -1], [22, 2]],
              [[-3, 5], [-9, 9], [-14, 11]],
              [[4, 5], [11, 8], [15, 10]],
              [[0, -4], [-3, -9], [2, -12]]
            ];
            for (const pts of cracks) {
              ctx.beginPath();
              ctx.moveTo(pts[0][0], pts[0][1] + 1.5);
              ctx.lineTo(pts[1][0], pts[1][1] + 1.5);
              ctx.lineTo(pts[2][0], pts[2][1] + 1.5);
              ctx.stroke();
            }

            // Aro metálico forjado
            ctx.strokeStyle = `rgba(234, 138, 69, ${Math.min(1, (occupied ? 0.42 : 0.48 + 0.18 * pulse) + activeBoost * 0.36)})`;
            ctx.lineWidth = isSnapped ? 1.85 : 1.2;
            ctx.beginPath();
            ctx.ellipse(0, 1.8, 20.5, 12.2, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Silhueta esculpida de bigorna sobre brasas quando livre
            if (!occupied) {
              ctx.save();
              ctx.translate(0, 1.2);
              // Sombra da bigorna
              ctx.fillStyle = 'rgba(8, 5, 4, 0.78)';
              ctx.beginPath();
              ctx.moveTo(-9, -3); ctx.lineTo(9, -3); ctx.lineTo(5.5, 1.2);
              ctx.lineTo(7.5, 5.5); ctx.lineTo(-7.5, 5.5); ctx.lineTo(-5.5, 1.2);
              ctx.closePath();
              ctx.fill();

              // Corpo metálico aquecido
              const anvG = ctx.createLinearGradient(0, -4, 0, 5);
              anvG.addColorStop(0, '#ffd4a3');
              anvG.addColorStop(0.45, '#e68a45');
              anvG.addColorStop(1, '#7c3214');
              ctx.fillStyle = anvG;
              ctx.beginPath();
              ctx.moveTo(-8, -3.6); ctx.lineTo(8, -3.6); ctx.lineTo(4.6, 0.6);
              ctx.lineTo(6.6, 4.5); ctx.lineTo(-6.6, 4.5); ctx.lineTo(-4.6, 0.6);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }

            // Faíscas vivas de brasa subindo da forja
            const sparkCount = occupied ? 2 : 4;
            for (let i = 0; i < sparkCount; i++) {
              const ph = (nowSec * 0.85 + i * 0.27 + spot.x * 0.02) % 1;
              const sx = Math.sin(nowSec * 3.1 + i * 1.9) * (occupied ? 18 : 11);
              const sy = 1 - ph * 24;
              ctx.fillStyle = `rgba(255, 198, 120, ${Math.sin(ph * Math.PI) * (0.68 + activeBoost * 0.25)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, 1.35 * (1 - ph * 0.45), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Anel luminoso de encaixe magnético quando o fantasma da torre trava neste ponto
          if (isSnapped) {
            const snapR = 29 + 2 * Math.sin(nowSec * 7);
            ctx.strokeStyle = def.accent || def.color;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.ellipse(0, 2, snapR, snapR * 0.61, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();

          // Placa gótica discreta sob o terreno livre (hover vai no passe superior para nunca ficar atrás de torres)
          if (!occupied && !isSnapped && !isHovered && (placing || engine.waveIndex === 0)) {
            const badgeLbl = placing && engine.placingTowerId && TD.getTerrainSpotBonusLabel
              ? TD.getTerrainSpotBonusLabel(spot.type, engine.placingTowerId)
              : def.shortLabel;
            this.drawGothicPlaque(ctx, spot.x, spot.y + 27, badgeLbl, {
              borderColor: def.color,
              textColor: def.accent || def.color,
              glowColor: placing ? def.glow : null,
              font: '700 8.4px "Cinzel", Georgia, serif',
              padX: 8,
              height: 16,
              alpha: placing ? 0.92 : 0.76
            });
          }
        });
      }
    }

    drawTerrainSpotHoverPlaque(ctx, engine, stage) {
      if (!stage.terrainSpots || !TD.getTerrainSpotDef) return;
      if (engine.placingTowerId) return;
      const pointerPt = engine.touchPreview
        ? engine.touchPreview
        : (engine.mouse.inside ? engine.mouse : null);
      if (!pointerPt) return;

      for (const spot of stage.terrainSpots) {
        const def = TD.getTerrainSpotDef(spot.type);
        if (!def) continue;
        const occupied = engine.towers.some((t) => Math.hypot(t.x - spot.x, t.y - spot.y) < 28);
        if (occupied) continue;
        if (Math.hypot(pointerPt.x - spot.x, pointerPt.y - spot.y) < 30) {
          this.withUprightAt(ctx, spot.x, spot.y, () => {
            this.drawGothicPlaque(ctx, spot.x, spot.y - 34, def.name, {
              subText: def.shortLabel,
              borderColor: def.color,
              textColor: '#f2e4be',
              subColor: def.accent || def.color,
              glowColor: def.glow,
              padX: 11,
              alpha: 0.98
            });
          });
          break;
        }
      }
    }
  }

  TD.GameRenderer = GameRenderer;
})(window);
