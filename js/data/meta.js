/* ==========================================================================
   data/meta.js — Altar das Cinzas (Relíquias de Velkar & Juramentos)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  TD.MAX_EQUIPPED_RELICS = 2;

  TD.RELICS = [
    {
      id: 'wayfarer_seal',
      name: 'Selo do Viajante',
      icon: 'rune',
      starsRequired: 0,
      shortEffect: '+35 Runas iniciais',
      desc: 'Inicia cada província com +35 Runas adicionais para erguer a primeira linha de defesa.',
      effects: { startRunes: 35 }
    },
    {
      id: 'smith_ash',
      name: 'Cinza do Ferreiro',
      icon: 'anvil',
      starsRequired: 3,
      shortEffect: '-10% custo de upgrades',
      desc: 'Reduz em 10% o custo em Runas de todos os aprimoramentos e ascensões de torres.',
      effects: { upgradeDiscount: 0.10 }
    },
    {
      id: 'vesperia_eye',
      name: 'Olho de Vesperia',
      icon: 'frost',
      starsRequired: 6,
      shortEffect: '+10% alcance (Geada/Balista)',
      desc: 'Amplia em 10% o alcance do Obelisco da Geada e da Balista Caça-Dragões.',
      effects: { rangeBonusTypes: { frost: 0.10, ballista: 0.10 } }
    },
    {
      id: 'oathbound_blade',
      name: 'Lâmina dos Cinza-Jurados',
      icon: 'swords',
      starsRequired: 10,
      shortEffect: '+15% dano contra Lordes',
      desc: 'Concede +15% de dano em todas as torres e espíritos contra Senhores Caídos (Bosses).',
      effects: { bossDamageBonus: 0.15 }
    },
    {
      id: 'pyre_hourglass',
      name: 'Ampulheta da Pira',
      icon: 'sigil',
      starsRequired: 15,
      shortEffect: '-18% recarga de Encantamentos',
      desc: 'Reduz em 18% o tempo de recarga de todos os Encantamentos ativos (Q, W, E, R).',
      effects: { abilityCooldownReduction: 0.18 }
    },
    {
      id: 'aurelian_ember',
      name: 'Brasa de Aurelian',
      icon: 'flame',
      starsRequired: 22,
      shortEffect: '+12% Runas • +3 Brasas',
      desc: 'Concede +12% de Runas ao abater inimigos e +3 Brasas extras na Pira de Vigília.',
      effects: { killRuneBonus: 0.12, extraLives: 3 }
    }
  ];

  TD.OATHS = [
    {
      id: 'eclipse_hp',
      name: 'Juramento do Eclipse',
      icon: 'eclipse',
      tag: 'Inimigos +35% HP',
      desc: 'Todos os inimigos e Lordes despertam com +35% de vida máxima.',
      effects: { enemyHpMult: 1.35 }
    },
    {
      id: 'one_ember',
      name: 'Chama Única',
      icon: 'flame',
      tag: '1 Brasa na Pira',
      desc: 'A Pira de Vigília arde com apenas 1 Brasa. Qualquer criatura que passar encerra a vigília.',
      effects: { forceMaxLives: 1 }
    },
    {
      id: 'no_abilities',
      name: 'Voto de Silêncio',
      icon: 'lock',
      tag: 'Sem Encantamentos',
      desc: 'Os quatro Encantamentos permanecem selados durante toda a batalha.',
      effects: { disableAbilities: true }
    }
  ];

  TD.REACTIONS = [
    {
      id: 'shatter',
      name: 'Estilhaçar',
      icon: 'frost',
      combo: 'Geada / Congelado + Balista ou Morteiro',
      color: '#7dd3fc',
      desc: 'Atingir um alvo sob Geada ou Congelado com Balista ou Morteiro causa +35% de dano e projeta estilhaços de gelo em área.'
    },
    {
      id: 'thermal_shock',
      name: 'Choque Térmico',
      icon: 'flame',
      combo: 'Queimadura + Geada',
      color: '#fb923c',
      desc: 'Combinar fogo e gelo no mesmo inimigo rompe 35% de sua armadura por 6 segundos e dispara um golpe de vapor escaldante.'
    },
    {
      id: 'corrupt_blood',
      name: 'Sangue Corrupto',
      icon: 'blood',
      combo: 'Podridão Escarlate + Hemorragia',
      color: '#f43f5e',
      desc: 'A Podridão acelera em +45% o acúmulo de Hemorragia e amplifica em +25% a explosão de sangue em alvos corrompidos.'
    },
    {
      id: 'conductivity',
      name: 'Condutividade',
      icon: 'bolt',
      combo: 'Geada + Raio Arcano em Cadeia',
      color: '#a78bfa',
      desc: 'Raios do Altar Arcano sobre alvos sob Geada ganham +2 saltos adicionais na cadeia e +25% de dano elétrico.'
    }
  ];

  TD.ACHIEVEMENTS = [
    {
      id: 'first_vigil',
      name: 'Primeira Vigília',
      icon: 'flame',
      category: 'Campanha',
      desc: 'Restaure a Pira da Vila dos Esquecidos (Reino I).',
      titleReward: 'Vigia da Vila'
    },
    {
      id: 'flawless_realm',
      name: 'Guardião Imaculado',
      icon: 'shield',
      category: 'Combate',
      desc: 'Conclua qualquer província sem perder nenhuma Brasa da Pira.',
      titleReward: 'Guardião Imaculado'
    },
    {
      id: 'mid_campaign',
      name: 'Bastião de Vento-Férreo',
      icon: 'swords',
      category: 'Campanha',
      desc: 'Derrote Aldric, o Enxertado, nas Muralhas de Vento-Férreo (Reino V).',
      titleReward: null
    },
    {
      id: 'throne_restored',
      name: 'Restaurador da Pira',
      icon: 'crown',
      category: 'Campanha',
      desc: 'Vença as 10 ondas do Trono da Árvore-Pira e abata o Soberano das Cinzas.',
      titleReward: 'Restaurador da Pira'
    },
    {
      id: 'flawless_throne',
      name: 'Chama Inextinguível',
      icon: 'sun',
      category: 'Maestria',
      desc: 'Conclua o Trono da Árvore-Pira (Reino X) sem perder nenhuma Brasa.',
      titleReward: 'Chama Inextinguível'
    },
    {
      id: 'eclipse_slayer',
      name: 'Quebra-Eclipse',
      icon: 'eclipse',
      category: 'Maestria',
      desc: 'Abata Valkor, o Colosso do Eclipse, na Fase Extra XI.',
      titleReward: 'Quebra-Eclipse'
    },
    {
      id: 'boss_rush_clear',
      name: 'Regicida da Corte',
      icon: 'skull',
      category: 'Arena',
      desc: 'Sobreviva a todos os 10 Senhores Caídos no modo Corte dos Senhores (Boss Rush).',
      titleReward: 'Regicida da Corte'
    },
    {
      id: 'oath_initiate',
      name: 'Sangue do Juramento',
      icon: 'altar',
      category: 'Juramentos',
      desc: 'Conclua qualquer província com pelo menos 1 Juramento de Desafio ativo.',
      titleReward: null
    },
    {
      id: 'oath_master',
      name: 'Mestre dos Juramentos',
      icon: 'medal',
      category: 'Juramentos',
      desc: 'Conclua qualquer província com os 3 Juramentos de Desafio ativos ao mesmo tempo.',
      titleReward: 'Mestre dos Juramentos'
    },
    {
      id: 'forge_apprentice',
      name: 'Aprendiz de Aurelian',
      icon: 'anvil',
      category: 'Forja',
      desc: 'Grave 10 projetos de torres na Forja Persistente.',
      titleReward: null
    },
    {
      id: 'forge_master',
      name: 'Forjador de Velkar',
      icon: 'anvil',
      category: 'Forja',
      desc: 'Desbloqueie todos os 30 projetos da Forja Persistente.',
      titleReward: 'Forjador de Velkar'
    },
    {
      id: 'star_collector',
      name: 'Vigília Brilhante',
      icon: 'star',
      category: 'Campanha',
      desc: 'Acumule 20 Estrelas de Vigília ao longo da campanha.',
      titleReward: null
    },
    {
      id: 'star_sovereign',
      name: 'Estrela de Aurelian',
      icon: 'star',
      category: 'Maestria',
      desc: 'Acumule 30 Estrelas de Vigília nos Reinos de Velkar.',
      titleReward: 'Estrela de Aurelian'
    },
    {
      id: 'endless_survivor',
      name: 'Vigília Interminável',
      icon: 'auto',
      category: 'NG+',
      desc: 'Alcance a Onda 15 no Modo Infinito (NG+).',
      titleReward: null
    },
    {
      id: 'endless_legend',
      name: 'Senhor do NG+',
      icon: 'trophy',
      category: 'NG+',
      desc: 'Alcance a Onda 20 no Modo Infinito (NG+).',
      titleReward: 'Senhor do NG+'
    },
    {
      id: 'elemental_alchemist',
      name: 'Alquimista Elemental',
      icon: 'bolt',
      category: 'Combate',
      desc: 'Acione todas as 4 Reações Elementais (Estilhaçar, Choque Térmico, Sangue Corrupto e Condutividade).',
      titleReward: 'Alquimista Elemental'
    },
    {
      id: 'soul_reaper',
      name: 'Ceifador de Cinzas',
      icon: 'swords',
      category: 'Combate',
      desc: 'Abata 1.000 inimigos no total ao longo de suas partidas.',
      titleReward: 'Ceifador de Cinzas'
    },
    {
      id: 'tactician_rally',
      name: 'Comandante Espectral',
      icon: 'flag',
      category: 'Combate',
      desc: 'Reposicione o Ponto de Vigília dos Cavaleiros Espectrais de um Santuário.',
      titleReward: null
    }
  ];

  TD.getAchievementById = function (id) {
    return TD.ACHIEVEMENTS.find((a) => a.id === id) || null;
  };

  TD.getRelicById = function (id) {
    return TD.RELICS.find((r) => r.id === id) || null;
  };

  TD.getOathById = function (id) {
    return TD.OATHS.find((o) => o.id === id) || null;
  };

  TD.computeRelicBonuses = function (equippedIds) {
    const out = {
      startRunes: 0,
      upgradeDiscount: 0,
      bossDamageBonus: 0,
      abilityCooldownReduction: 0,
      killRuneBonus: 0,
      extraLives: 0,
      rangeBonusTypes: {}
    };
    if (!Array.isArray(equippedIds)) return out;
    for (const id of equippedIds) {
      const r = TD.getRelicById(id);
      if (!r || !r.effects) continue;
      const fx = r.effects;
      if (fx.startRunes) out.startRunes += fx.startRunes;
      if (fx.upgradeDiscount) out.upgradeDiscount += fx.upgradeDiscount;
      if (fx.bossDamageBonus) out.bossDamageBonus += fx.bossDamageBonus;
      if (fx.abilityCooldownReduction) out.abilityCooldownReduction += fx.abilityCooldownReduction;
      if (fx.killRuneBonus) out.killRuneBonus += fx.killRuneBonus;
      if (fx.extraLives) out.extraLives += fx.extraLives;
      if (fx.rangeBonusTypes) {
        for (const k of Object.keys(fx.rangeBonusTypes)) {
          out.rangeBonusTypes[k] = (out.rangeBonusTypes[k] || 0) + fx.rangeBonusTypes[k];
        }
      }
    }
    return out;
  };

  TD.computeOathModifiers = function (activeOathIds) {
    const out = {
      enemyHpMult: 1,
      forceMaxLives: 0,
      disableAbilities: false,
      count: 0,
      list: []
    };
    if (!Array.isArray(activeOathIds)) return out;
    for (const id of activeOathIds) {
      const o = TD.getOathById(id);
      if (!o || !o.effects) continue;
      out.count += 1;
      out.list.push(o);
      if (o.effects.enemyHpMult) out.enemyHpMult *= o.effects.enemyHpMult;
      if (o.effects.forceMaxLives) out.forceMaxLives = o.effects.forceMaxLives;
      if (o.effects.disableAbilities) out.disableAbilities = true;
    }
    return out;
  };

  /* ==================== PONTOS DE TERRENO ESTRATÉGICOS ==================== */
  TD.TERRAIN_SPOT_TYPES = {
    high_ground: {
      id: 'high_ground',
      name: 'Terreno Elevado',
      shortLabel: '+15% Alcance',
      desc: 'Posição elevada no relevo: concede +15% de alcance à torre erguida aqui.',
      icon: 'mountain',
      color: '#d8b45c',
      accent: '#f5df9c',
      glow: 'rgba(216, 180, 92, 0.24)',
      fill: 'rgba(216, 180, 92, 0.12)',
      stroke: 'rgba(232, 200, 114, 0.84)',
      rangeBonus: 0.15
    },
    ancient_altar: {
      id: 'ancient_altar',
      name: 'Altar Antigo',
      shortLabel: '+15% Dano Mágico',
      desc: 'Runa arcana ancestral: concede +15% de dano a Altar Arcano, Obelisco da Geada e espíritos do Santuário (+8% nas demais torres).',
      icon: 'sigil',
      color: '#a88ef5',
      accent: '#ddd0ff',
      glow: 'rgba(148, 114, 245, 0.26)',
      fill: 'rgba(148, 114, 245, 0.13)',
      stroke: 'rgba(182, 158, 255, 0.86)',
      magicDamageBonus: 0.15,
      otherDamageBonus: 0.08,
      magicTypes: ['arcane', 'frost', 'shrine']
    },
    ruined_forge: {
      id: 'ruined_forge',
      name: 'Forja em Ruínas',
      shortLabel: '-15% Upgrade',
      desc: 'Brasas de uma forja esquecida: reduz em 15% o custo de todos os aprimoramentos desta torre.',
      icon: 'anvil',
      color: '#e68a45',
      accent: '#ffd0a1',
      glow: 'rgba(234, 110, 42, 0.26)',
      fill: 'rgba(234, 110, 42, 0.13)',
      stroke: 'rgba(244, 154, 82, 0.86)',
      upgradeDiscount: 0.15
    }
  };

  TD.getTerrainSpotDef = function (type) {
    return TD.TERRAIN_SPOT_TYPES[type] || null;
  };

  TD.getTerrainSpotBonusLabel = function (type, towerType) {
    const def = TD.TERRAIN_SPOT_TYPES[type];
    if (!def) return '';
    if (type === 'ancient_altar' && towerType) {
      const isMagic = Array.isArray(def.magicTypes) && def.magicTypes.includes(towerType);
      return isMagic ? '+15% Dano Mágico' : '+8% Dano';
    }
    return def.shortLabel;
  };

  /* ==================== PROVAÇÃO DIÁRIA (SEED POR DATA LOCAL) ==================== */
  TD.DAILY_MODIFIERS = [
    {
      id: 'arcane_frost_only',
      name: 'Selo Elemental',
      shortTag: 'Apenas Arcano, Geada e Santuário • +18% dano',
      desc: 'Somente Altar Arcano, Obelisco da Geada e Santuário da Graça podem ser erguidos, mas todas recebem +18% de dano.',
      icon: 'frost',
      allowedTowers: ['arcane', 'frost', 'shrine'],
      towerDamageBonus: 0.18
    },
    {
      id: 'haste_rich',
      name: 'Marcha Febril',
      shortTag: 'Inimigos +20% vel. • +40% Runas por abate',
      desc: 'As hordas marcham 20% mais depressa, porém cada criatura abatida concede +40% de Runas adicionais.',
      icon: 'bolt',
      enemySpeedMult: 1.20,
      killRuneBonus: 0.40
    },
    {
      id: 'iron_bastion',
      name: 'Bastilha de Ferro',
      shortTag: 'Apenas Besta, Balista e Morteiro • +15% cadência',
      desc: 'Somente torres marciais (Besta, Balista e Morteiro) são permitidas, recebendo +15% de velocidade de ataque.',
      icon: 'swords',
      allowedTowers: ['crossbow', 'ballista', 'mortar'],
      towerRateBonus: 0.15
    },
    {
      id: 'blood_moon',
      name: 'Lua Carmesim',
      shortTag: 'Inimigos +20% HP • +30% dano em Crítico/Sangue',
      desc: 'Sob a Lua Carmesim, inimigos têm +20% de vida máxima, mas Críticos e Hemorragia causam +30% de dano.',
      icon: 'blood',
      enemyHpMult: 1.20,
      critBleedBonus: 0.30
    },
    {
      id: 'frugal_forge',
      name: 'Forja Austera',
      shortTag: '-25% Runas iniciais • -20% custo de upgrades',
      desc: 'Inicie a provação com 25% menos Runas, mas todos os aprimoramentos de torres custam 20% menos.',
      icon: 'anvil',
      startRunesMult: 0.75,
      upgradeDiscount: 0.20
    },
    {
      id: 'pyre_surge',
      name: 'Maré das Cinzas',
      shortTag: 'Ondas +20% inimigos • Encantamentos -30% recarga',
      desc: 'Hordas mais numerosas (+20% inimigos), mas seus Encantamentos recarregam 30% mais depressa para conter a avalanche.',
      icon: 'spark',
      extraEnemyMult: 1.20,
      abilityCdReduction: 0.30
    }
  ];

  function hashSeedStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function makeSeededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  TD.getLocalDateKey = function (dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  TD.formatDateKeyBR = function (dateKey) {
    const parts = String(dateKey || '').split('-');
    if (parts.length !== 3) return dateKey;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  TD.getDailyTrial = function (dateObj = new Date()) {
    const dateKey = TD.getLocalDateKey(dateObj);
    const rng = makeSeededRng(hashSeedStr('VELKAR_DAILY_' + dateKey));

    // Escolhe fase entre 1 e 10
    const stageId = 1 + Math.floor(rng() * 10);
    const stage = (TD.STAGES && TD.STAGES.find((s) => s.id === stageId)) || null;

    // Escolhe 1 modificador especial
    const modIdx = Math.floor(rng() * TD.DAILY_MODIFIERS.length);
    const modifier = TD.DAILY_MODIFIERS[modIdx];

    // Escolhe 1 ou 2 Juramentos (evita combinar "Chama Única" com fase 10 em dias normais para manter justo, ou sorteia 1-2)
    const oathPool = TD.OATHS.map((o) => o.id);
    // Shuffle determinístico
    for (let i = oathPool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = oathPool[i];
      oathPool[i] = oathPool[j];
      oathPool[j] = tmp;
    }
    const oathCount = rng() < 0.65 ? 1 : 2;
    const oathIds = oathPool.slice(0, oathCount);
    const oaths = oathIds.map((id) => TD.getOathById(id)).filter(Boolean);

    return {
      dateKey,
      dateLabel: TD.formatDateKeyBR(dateKey),
      stageId,
      stage,
      modifier,
      oathIds,
      oaths
    };
  };

  TD.formatDailyShareText = function (trial, res) {
    if (!trial || !res) return '';
    const stage = trial.stage || (TD.STAGES && TD.STAGES.find((s) => s.id === trial.stageId));
    const stageTitle = stage ? `Reino ${stage.roman}: ${stage.name}` : `Reino ${trial.stageId}`;
    const oathsText = trial.oaths && trial.oaths.length > 0
      ? trial.oaths.map((o) => o.name).join(' + ')
      : 'Nenhum';
    const starIcons = res.victory ? '★'.repeat(res.stars || 1) + '☆'.repeat(Math.max(0, 3 - (res.stars || 1))) : '✖';
    const statusStr = res.victory
      ? `VITÓRIA ${starIcons}`
      : `DERROTA (Onda ${res.wave || 1})`;
    const dmgVal = res.totalDamage >= 1000
      ? `${(res.totalDamage / 1000).toFixed(1).replace('.', ',')}k`
      : String(res.totalDamage || 0);
    return [
      `🔥 Bastião das Cinzas — Provação Diária (${trial.dateLabel})`,
      `🏰 ${stageTitle}`,
      `⚔️ Modificador: ${trial.modifier.name} (${trial.modifier.shortTag})`,
      `🌑 Juramentos: ${oathsText}`,
      `⭐ Resultado: ${statusStr} • ${res.lives}/${res.maxLives} Brasas • ${res.kills} Abates • ${dmgVal} Dano`
    ].join('\n');
  };
})(window);
