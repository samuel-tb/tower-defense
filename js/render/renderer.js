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
        mode: 'cover', // 'cover' (full-bleed mobile), 'fit' (overview), 'custom' (pinched)
        scale: 1,
        fitScale: 1,
        coverScale: 1,
        minScale: 0.35,
        maxScale: 2.8,
        cx: this.width * 0.5,
        cy: this.height * 0.5,
        offsetX: 0,
        offsetY: 0,
        viewW: this.width,
        viewH: this.height,
        dpr: 1,
        isMobile: false,
        hudTop: 0,
        hudBottom: 0
      };
      this.buildNoisePattern();
    }

    isMobileViewport() {
      return window.innerWidth <= 960 || window.innerHeight <= 540;
    }

    setCameraHudInsets(topPx, bottomPx) {
      this.camera.hudTop = Math.max(0, topPx || 0);
      this.camera.hudBottom = Math.max(0, bottomPx || 0);
      this.clampCamera();
    }

    resetCamera(preferredMode = null) {
      const mobile = this.isMobileViewport();
      this.camera.isMobile = mobile;
      this.camera.mode = preferredMode || (mobile ? 'cover' : 'fit');
      this.camera.cx = this.width * 0.5;
      this.camera.cy = this.height * 0.5;
      this.syncViewport(true);
    }

    toggleCameraViewMode() {
      if (!this.isMobileViewport()) return this.camera.mode;
      const next = this.camera.mode === 'fit' ? 'cover' : 'fit';
      this.camera.mode = next;
      if (next === 'fit') {
        this.camera.cx = this.width * 0.5;
        this.camera.cy = this.height * 0.5;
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
      const mapW = this.width * c.scale;
      const mapH = this.height * c.scale;
      const clearH = Math.max(120, c.viewH - c.hudTop - c.hudBottom);
      return mapW > c.viewW + 2 || mapH > clearH + 2;
    }

    clampCamera() {
      const c = this.camera;
      const mapW = this.width * c.scale;
      const mapH = this.height * c.scale;
      const top = c.isMobile ? c.hudTop : 0;
      const bottom = c.isMobile ? c.hudBottom : 0;
      const clearH = Math.max(100, c.viewH - top - bottom);

      let ox = c.viewW * 0.5 - c.cx * c.scale;
      let oy = (top + clearH * 0.5) - c.cy * c.scale;

      if (mapW <= c.viewW) {
        ox = (c.viewW - mapW) * 0.5;
      } else {
        const minOx = c.viewW - mapW;
        const maxOx = 0;
        ox = Math.max(minOx, Math.min(maxOx, ox));
      }

      if (mapH <= clearH) {
        oy = top + (clearH - mapH) * 0.5;
      } else {
        const minOy = c.viewH - bottom - mapH;
        const maxOy = top;
        oy = Math.max(minOy, Math.min(maxOy, oy));
      }

      c.offsetX = ox;
      c.offsetY = oy;
      c.cx = (c.viewW * 0.5 - ox) / Math.max(0.001, c.scale);
      c.cy = ((top + clearH * 0.5) - oy) / Math.max(0.001, c.scale);
    }

    syncViewport(forceScale = false) {
      const c = this.camera;
      const viewW = Math.max(1, this.canvas.clientWidth || this.width);
      const viewH = Math.max(1, this.canvas.clientHeight || this.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const mobile = this.isMobileViewport();
      const targetBufW = Math.max(1, Math.round(viewW * dpr));
      const targetBufH = Math.max(1, Math.round(viewH * dpr));

      const sizeChanged =
        this.canvas.width !== targetBufW ||
        this.canvas.height !== targetBufH ||
        Math.abs(c.viewW - viewW) > 1 ||
        Math.abs(c.viewH - viewH) > 1 ||
        c.isMobile !== mobile;

      if (this.canvas.width !== targetBufW) this.canvas.width = targetBufW;
      if (this.canvas.height !== targetBufH) this.canvas.height = targetBufH;

      c.viewW = viewW;
      c.viewH = viewH;
      c.dpr = dpr;
      c.isMobile = mobile;

      const top = mobile ? c.hudTop : 0;
      const bottom = mobile ? c.hudBottom : 0;
      const clearH = Math.max(140, viewH - top - bottom);

      c.fitScale = mobile
        ? Math.min(viewW / this.width, clearH / this.height)
        : Math.min(viewW / this.width, viewH / this.height);
      c.coverScale = Math.max(viewW / this.width, viewH / this.height);
      c.minScale = c.fitScale;
      c.maxScale = Math.max(c.coverScale * 1.9, c.fitScale * 2.8);

      if (!mobile) {
        c.scale = c.fitScale;
        c.cx = this.width * 0.5;
        c.cy = this.height * 0.5;
      } else if (forceScale || sizeChanged || c.mode === 'cover' || c.mode === 'fit') {
        if (c.mode === 'fit') {
          c.scale = c.fitScale;
          c.cx = this.width * 0.5;
          c.cy = this.height * 0.5;
        } else if (c.mode === 'cover') {
          c.scale = c.coverScale;
          if (forceScale) {
            c.cx = this.width * 0.5;
            c.cy = this.height * 0.5;
          }
        } else {
          c.scale = Math.max(c.minScale, Math.min(c.maxScale, c.scale || c.coverScale));
        }
      }

      this.clampCamera();
    }

    panByScreenDelta(dx, dy) {
      const c = this.camera;
      if (!c.isMobile || !c.scale) return;
      c.cx -= dx / c.scale;
      c.cy -= dy / c.scale;
      this.clampCamera();
    }

    zoomAtScreenPoint(factor, localX, localY) {
      const c = this.camera;
      if (!c.isMobile || !c.scale || !factor || !Number.isFinite(factor)) return;
      const worldX = (localX - c.offsetX) / c.scale;
      const worldY = (localY - c.offsetY) / c.scale;
      const nextScale = Math.max(c.minScale, Math.min(c.maxScale, c.scale * factor));
      c.scale = nextScale;
      if (Math.abs(nextScale - c.minScale) < 0.015) {
        c.mode = 'fit';
      } else if (Math.abs(nextScale - c.coverScale) < 0.025) {
        c.mode = 'cover';
      } else {
        c.mode = 'custom';
      }
      const nextOx = localX - worldX * nextScale;
      const nextOy = localY - worldY * nextScale;
      const top = c.hudTop;
      const clearH = Math.max(100, c.viewH - top - c.hudBottom);
      c.cx = (c.viewW * 0.5 - nextOx) / nextScale;
      c.cy = ((top + clearH * 0.5) - nextOy) / nextScale;
      this.clampCamera();
    }

    screenToWorld(localX, localY) {
      const c = this.camera;
      if (!c.scale) return { x: -1, y: -1 };
      return {
        x: (localX - c.offsetX) / c.scale,
        y: (localY - c.offsetY) / c.scale
      };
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
        // Vinheta cinematográfica sutil para unificar cenário, props e entidades
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.38, w * 0.5, h * 0.5, w * 0.66);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(0.76, 'rgba(6,5,4,0.16)');
        vig.addColorStop(1, 'rgba(5,4,3,0.48)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);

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

      // 6. Vinheta cinematográfica escura nas bordas (Chiaroscuro Soulsborne)
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.36, w * 0.5, h * 0.5, w * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.75, 'rgba(5,4,8,0.22)');
      vig.addColorStop(1, 'rgba(4,3,7,0.62)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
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

      const dprScale = cam.scale * cam.dpr;
      ctx.setTransform(
        dprScale,
        0,
        0,
        dprScale,
        (cam.offsetX + sx * cam.scale) * cam.dpr,
        (cam.offsetY + sy * cam.scale) * cam.dpr
      );

      ctx.beginPath();
      ctx.rect(0, 0, this.width, this.height);
      ctx.clip();

      // 1. Terreno estático 2.5D cacheado
      ctx.drawImage(this.bgCache, 0, 0);

      // 2. Efeitos de cenário animados no solo (círculos arcanos, vórtices, lagoas de podridão/lava)
      this.drawAnimatedBiomeFloor(ctx, stage, nowSec);
      for (const gp of this.groundProps) {
        TD.art.drawGroundProp(ctx, gp, nowSec);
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

      // 5. Auras no chão de Santuários + Alcance da torre selecionada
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

      // 5B. Retículo de seleção do inimigo inspecionado
      if (engine.selectedEnemy && engine.selectedEnemy.hp > 0) {
        this.drawSelectedEnemyReticle(ctx, engine.selectedEnemy, nowSec);
      }

      // 6. LISTA DE RENDERIZAÇÃO COM Y-SORTING (Profundidade 2.5D Real!)
      // Props altos, Torres, Espíritos, Fogueira e Inimigos Terrestres são ordenados por Y
      const renderables = [];

      for (const prop of this.tallProps) {
        renderables.push({ y: prop.y, kind: 'prop', obj: prop });
      }
      for (const t of engine.towers) {
        renderables.push({ y: t.y, kind: 'tower', obj: t });
      }
      for (const s of engine.summons) {
        renderables.push({ y: s.y, kind: 'summon', obj: s });
      }
      renderables.push({ y: stage.bonfire.y, kind: 'bonfire', obj: stage.bonfire });

      const airEnemies = [];
      for (const e of engine.enemies) {
        if (e.flying) airEnemies.push(e);
        else renderables.push({ y: e.y, kind: 'enemy', obj: e });
      }

      renderables.sort((a, b) => a.y - b.y);

      for (const item of renderables) {
        if (item.kind === 'prop') {
          TD.art.drawProp25D(ctx, item.obj, stage, nowSec);
        } else if (item.kind === 'tower') {
          const t = item.obj;
          TD.art.drawTower25D(ctx, t, nowSec, {
            selected: engine.selectedTower === t,
            buffed: t.buffed || engine.goldenVowTimer > 0
          });
        } else if (item.kind === 'summon') {
          TD.art.drawSummon25D(ctx, item.obj, nowSec);
        } else if (item.kind === 'bonfire') {
          this.drawBonfire(ctx, item.obj, engine.lives, engine.maxLives, nowSec);
        } else if (item.kind === 'enemy') {
          TD.art.drawMonster25D(ctx, item.obj, nowSec);
        }
      }

      // 7. Inimigos Voadores (sempre acima das torres/estruturas, ordenados por Y)
      airEnemies.sort((a, b) => a.y - b.y);
      for (const e of airEnemies) {
        TD.art.drawMonster25D(ctx, e, nowSec);
      }

      // 8. Projéteis, Raios, Telegrafia do Colosso & Partículas de Impacto
      for (const e of engine.enemies) {
        if (e.hp > 0 && e.smashTarget && e.smashCharge > 0) {
          const tgt = e.smashTarget;
          const pct = Math.min(1, e.smashCharge / Math.max(0.1, e.smashWindup || 0.8));
          ctx.save();
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + pct * 0.65})`;
          ctx.lineWidth = 2 + pct * 3.5;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.y - 38);
          ctx.lineTo(tgt.x, tgt.y - 14);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = `rgba(254, 215, 102, ${0.45 + pct * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(tgt.x, tgt.y - 8, 30 * (1 - pct * 0.55), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      for (const p of engine.projectiles) {
        this.drawProjectile(ctx, p);
      }
      for (const fx of engine.effects) {
        this.drawEffect(ctx, fx);
      }
      if (engine.particles) {
        for (const pt of engine.particles) {
          const a = Math.max(0, Math.min(1, pt.life / pt.maxLife));
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 9. Atmosfera Cinematográfica Soulsborne: Névoa Volumétrica, Raios de Luz, Iluminação Dinâmica e Clima
      this.drawAtmosphericFog(ctx, engine.paused ? 0 : 0.016);
      this.drawGodRays(ctx, stage, nowSec);
      this.drawDynamicLighting(ctx, engine, stage, nowSec);
      this.drawWeather(ctx, stage, engine.paused ? 0 : 0.016, nowSec);

      if (engine.globalFrostTimer > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(0, 0, this.width, this.height);
      }
      if (engine.goldenVowTimer > 0) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, this.width - 6, this.height - 6);
      }

      // 10. Textos Flutuantes (Tipografia serifada de fantasia sombria)
      for (const ft of engine.floatingTexts) {
        const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = ft.bold ? '700 12px "Cinzel", Georgia, serif' : '600 11px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(6, 5, 4, 0.88)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      // 11. Fantasma 2.5D de construção, mira de habilidade ou Ponto de Vigília (Mouse ou Prévia por Toque)
      const previewPt = engine.touchPreview
        ? engine.touchPreview
        : (engine.mouse.inside ? engine.mouse : null);

      if (previewPt) {
        const px = previewPt.x;
        const py = previewPt.y;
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
          const blockingProp = engine.getBlockingPropAt ? engine.getBlockingPropAt(px, py) : null;
          const ok = engine.canPlaceTower(px, py) && (isInf || engine.runes >= preset.directCost);
          const stroke = ok ? 'rgba(191, 160, 90, 0.84)' : 'rgba(196, 59, 67, 0.88)';
          const fill = ok ? 'rgba(191, 160, 90, 0.11)' : 'rgba(138, 29, 36, 0.17)';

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

          this.drawRangeCircle(ctx, px, py, preset.stats.range, stroke, fill);

          ctx.save();
          ctx.globalAlpha = ok ? 0.9 : 0.48;
          TD.art.drawTower25D(
            ctx,
            {
              type: def.id,
              x: px,
              y: py,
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
          ctx.globalAlpha = 0.96;
          ctx.font = '600 10.5px "Cinzel", Georgia, serif';
          ctx.textAlign = 'center';
          const tag = isInf ? `${preset.badge} • ∞` : `${preset.badge} • ${preset.directCost} Runas`;
          const tw = ctx.measureText(tag).width + 14;
          ctx.fillStyle = 'rgba(12, 10, 8, 0.92)';
          ctx.fillRect(px - tw / 2, py + 18, tw, 18);
          ctx.strokeStyle = ok ? '#bfa05a' : '#c43b43';
          ctx.lineWidth = 1;
          ctx.strokeRect(px - tw / 2, py + 18, tw, 18);
          ctx.fillStyle = ok ? '#e4cb8d' : '#e4a4a8';
          ctx.fillText(tag, px, py + 30.5);

          if (!ok) {
            ctx.strokeStyle = '#c43b43';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(px - 13, py - 13);
            ctx.lineTo(px + 13, py + 13);
            ctx.moveTo(px + 13, py - 13);
            ctx.lineTo(px - 13, py + 13);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      ctx.restore();
    }

    drawRallyMarker(ctx, tower, rx, ry, isValid, nowSec, isPreview) {
      const col = isValid ? '#34d399' : '#f87171';
      const glow = isValid ? 'rgba(52, 211, 153, 0.32)' : 'rgba(248, 113, 113, 0.30)';
      const wave = Math.sin(nowSec * 5.2) * 2.5;
      ctx.save();

      // Linha pontilhada ligando o Santuário ao Ponto de Vigília
      ctx.strokeStyle = isValid ? 'rgba(52, 211, 153, 0.58)' : 'rgba(248, 113, 113, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(tower.x, tower.y - 8);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.setLineDash([]);

      // Halo no solo
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 14, 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Haste e flâmula espectral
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

      ctx.restore();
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

      const diff = newR - curR;
      const label = diff > 0 ? `+${diff} Alcance` : `${diff} Alcance`;
      ctx.font = '700 10.5px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      const ly = Math.max(18, y - newR - 6);
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(10, 9, 8, 0.9)';
      ctx.fillRect(x - tw / 2, ly - 12, tw, 16);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - tw / 2, ly - 12, tw, 16);
      ctx.fillStyle = isExpand ? '#8ce8b9' : '#9ad0eb';
      ctx.fillText(label, x, ly);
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

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.85 + 0.15 * Math.sin(nowSec * 0.9);
      ctx.globalAlpha = pulse;
      for (let i = 0; i < 3; i++) {
        const ox = cfg.x + (i - 1) * 115;
        const spread = cfg.dir === -1 ? -190 : cfg.dir === 1 ? 180 : (i - 1) * 90;
        const grad = ctx.createLinearGradient(ox, 0, ox + spread, this.height * 0.88);
        grad.addColorStop(0, cfg.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - 26, 0);
        ctx.lineTo(ox + 34, 0);
        ctx.lineTo(ox + spread + 95, this.height);
        ctx.lineTo(ox + spread - 75, this.height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawDynamicLighting(ctx, engine, stage, nowSec) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Fogueira irradia calor suave no ambiente
      const bf = stage.bonfire;
      const bfFlick = 0.9 + 0.1 * Math.sin(nowSec * 10);
      const bfGrad = ctx.createRadialGradient(bf.x, bf.y - 10, 4, bf.x, bf.y - 10, 115 * bfFlick);
      bfGrad.addColorStop(0, 'rgba(255, 175, 70, 0.18)');
      bfGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.07)');
      bfGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bfGrad;
      ctx.beginPath();
      ctx.arc(bf.x, bf.y - 10, 115 * bfFlick, 0, Math.PI * 2);
      ctx.fill();

      // Luz dramática de Boss ativo
      for (const e of engine.enemies) {
        if (!e.isBoss || e.hp <= 0) continue;
        const r = e.phase2Active ? 105 : 74;
        const g = ctx.createRadialGradient(e.x, e.y - 12, 4, e.x, e.y - 12, r);
        g.addColorStop(0, e.phase2Active ? 'rgba(255, 160, 50, 0.22)' : 'rgba(220, 45, 55, 0.14)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(e.x, e.y - 12, r, 0, Math.PI * 2);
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
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.kind === 'mortar') {
        const arc = p.arcOffset || 0;
        // Sombra no solo
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.ellipse(0, 4, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Projétil elevado no arco 2.5D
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
        ctx.rotate(p.angle);
        // Rastro luminoso da lança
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
        // Virote de Besta com rastro e ponta metálica
        ctx.rotate(p.angle);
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

      ctx.restore();
    }

    drawEffect(ctx, fx) {
      const t = 1 - fx.life / fx.maxLife;
      ctx.save();
      if (fx.type === 'ring') {
        const r = fx.startR + (fx.endR - fx.startR) * t;
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = fx.lineWidth || 3;
        ctx.beginPath();
        ctx.ellipse(fx.x, fx.y, r, r * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (fx.fill) {
          ctx.fillStyle = fx.fill;
          ctx.globalAlpha = Math.max(0, (1 - t) * 0.34);
          ctx.fill();
        }
      } else if (fx.type === 'lightning') {
        ctx.globalAlpha = Math.max(0, 1 - t);
        // Halo colorido + núcleo branco brilhante
        const drawBolt = (lw, col) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          fx.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y - 12);
            else {
              const jx = (Math.random() - 0.5) * 9;
              const jy = (Math.random() - 0.5) * 9;
              ctx.lineTo(pt.x + jx, pt.y + jy - 8);
            }
          });
          ctx.stroke();
        };
        drawBolt(5, fx.color || '#f43f5e');
        drawBolt(1.8, '#fff1f2');
      } else if (fx.type === 'beam') {
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = fx.color || '#38bdf8';
        ctx.lineWidth = 6 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(fx.x1, fx.y1 - 12);
        ctx.lineTo(fx.x2, fx.y2 - 12);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * (1 - t * 0.5);
        ctx.stroke();
      } else if (fx.type === 'eclipse_smash') {
        ctx.globalAlpha = Math.max(0, 1 - t);
        // Raio cataclísmico do Eclipse que esmaga a torre!
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 11 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.moveTo(fx.x1, fx.y1 - 36);
        ctx.lineTo((fx.x1 + fx.x2) * 0.5 + (Math.random() - 0.5) * 14, (fx.y1 + fx.y2) * 0.5 - 26);
        ctx.lineTo(fx.x2, fx.y2 - 10);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.6 * (1 - t * 0.6);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawWeather(ctx, stage, dt, nowSec) {
      const type = stage.weather;
      ctx.save();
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

        if (type === 'rain') {
          ctx.strokeStyle = 'rgba(186, 214, 240, 0.3)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + 11);
          ctx.stroke();
        } else if (type === 'snow') {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'embers') {
          ctx.fillStyle = 'rgba(251, 146, 60, 0.82)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'eclipse') {
          ctx.fillStyle = p.phase > 3.14 ? 'rgba(239, 68, 68, 0.82)' : 'rgba(254, 215, 102, 0.78)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.05, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'goldPetals') {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 1.5, p.size * 0.65, nowSec + p.phase, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'spores') {
          ctx.fillStyle = 'rgba(134, 239, 172, 0.5)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'rot') {
          ctx.fillStyle = 'rgba(244, 114, 182, 0.54)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'arcane') {
          ctx.fillStyle = 'rgba(165, 180, 252, 0.62)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'wind' || type === 'storm') {
          ctx.strokeStyle = type === 'storm' ? 'rgba(253, 224, 71, 0.28)' : 'rgba(226, 232, 240, 0.24)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 15, p.y + 1);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(203, 213, 225, 0.36)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  TD.GameRenderer = GameRenderer;
})(window);
