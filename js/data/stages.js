/* ==========================================================================
   data/stages.js — 10 Fases Completamente Diferentes (5 Ondas + Boss Único)
   Espaço do Canvas: 960 x 580
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  TD.STAGES = [
    /* ==================== FASE 1: VILA DOS ESQUECIDOS ==================== */
    {
      id: 1,
      roman: 'I',
      name: 'Vila dos Esquecidos',
      biome: 'Vila Medieval em Ruínas',
      bossId: 'boss_executioner',
      desc: 'Casas incendiadas e estradas lamacentas onde os primeiros Vazios marcham sob chuva fina.',
      tip: 'Combine Bestas da Vigília (tiro rápido) com um Morteiro nas curvas da estrada.',
      startRunes: 235,
      lives: 20,
      waveBonus: 58,
      hpScale: 1.12,
      pathWidth: 44,
      weather: 'rain',
      cardGradient: 'linear-gradient(135deg, #2d241e 0%, #4b3828 50%, #1a1514 100%)',
      palette: {
        bg: '#22261d',
        bgAlt: '#1b1f17',
        path: '#5c4b37',
        pathEdge: '#3a2e20',
        pathDetail: '#76624a',
        accent: '#d4af5a'
      },
      paths: [
        [
          { x: -20, y: 150 },
          { x: 210, y: 150 },
          { x: 210, y: 420 },
          { x: 520, y: 420 },
          { x: 520, y: 175 },
          { x: 860, y: 175 }
        ]
      ],
      bonfire: { x: 878, y: 175 },
      props: [
        { type: 'house', x: 95, y: 62, r: 30 },
        { type: 'house', x: 365, y: 270, r: 32 },
        { type: 'house', x: 700, y: 78, r: 30 },
        { type: 'house', x: 740, y: 450, r: 32 },
        { type: 'deadTree', x: 80, y: 310, r: 18 },
        { type: 'deadTree', x: 110, y: 495, r: 18 },
        { type: 'deadTree', x: 350, y: 95, r: 18 },
        { type: 'grave', x: 640, y: 325, r: 14 },
        { type: 'grave', x: 678, y: 342, r: 14 },
        { type: 'grave', x: 658, y: 375, r: 14 },
        { type: 'torch', x: 255, y: 115, r: 10 },
        { type: 'torch', x: 565, y: 455, r: 10 }
      ],
      waves: [
        [{ id: 'hollow', count: 12, interval: 0.96 }],
        [
          { id: 'hollow', count: 10, interval: 0.85 },
          { id: 'hound', count: 8, interval: 0.6, delay: 1.8 }
        ],
        [
          { id: 'hollow', count: 9, interval: 0.8 },
          { id: 'knight', count: 4, interval: 1.65, delay: 2.0 },
          { id: 'hound', count: 8, interval: 0.55, delay: 3.8 }
        ],
        [
          { id: 'skeleton', count: 10, interval: 0.88 },
          { id: 'gargoyle', count: 6, interval: 1.15, delay: 2.2 },
          { id: 'knight', count: 4, interval: 1.55, delay: 4.5 }
        ],
        [
          { id: 'hollow', count: 12, interval: 0.65 },
          { id: 'knight', count: 5, interval: 1.35, delay: 1.8 },
          { id: 'hound', count: 8, interval: 0.5, delay: 4.2 },
          { id: 'boss_executioner', count: 1, interval: 1.0, delay: 3.0, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 2: FLORESTA DOS SUSSURROS ==================== */
    {
      id: 2,
      roman: 'II',
      name: 'Floresta dos Sussurros',
      biome: 'Bosque Amaldiçoado',
      bossId: 'boss_ent',
      desc: 'Árvores retorcidas e névoa esverdeada ocultam trilhas sinuosas e feras famintas.',
      tip: 'O Ente regenera vida! Evolua um Altar Arcano para Podridão Escarlate ou Besta para Sangue.',
      startRunes: 280,
      lives: 20,
      waveBonus: 66,
      hpScale: 1.32,
      pathWidth: 42,
      weather: 'spores',
      cardGradient: 'linear-gradient(135deg, #13251b 0%, #244028 55%, #0e1812 100%)',
      palette: {
        bg: '#132118',
        bgAlt: '#0e1912',
        path: '#3b4a33',
        pathEdge: '#232e1e',
        pathDetail: '#536847',
        accent: '#86efac'
      },
      paths: [
        [
          { x: -20, y: 470 },
          { x: 185, y: 470 },
          { x: 185, y: 110 },
          { x: 430, y: 110 },
          { x: 430, y: 465 },
          { x: 685, y: 465 },
          { x: 685, y: 225 },
          { x: 870, y: 225 }
        ]
      ],
      bonfire: { x: 888, y: 225 },
      props: [
        { type: 'tree', x: 75, y: 115, r: 24 },
        { type: 'tree', x: 85, y: 270, r: 24 },
        { type: 'tree', x: 305, y: 265, r: 26 },
        { type: 'tree', x: 310, y: 385, r: 22 },
        { type: 'tree', x: 560, y: 135, r: 26 },
        { type: 'tree', x: 558, y: 295, r: 24 },
        { type: 'tree', x: 805, y: 95, r: 24 },
        { type: 'tree', x: 815, y: 445, r: 26 },
        { type: 'deadTree', x: 295, y: 525, r: 18 },
        { type: 'deadTree', x: 670, y: 80, r: 18 },
        { type: 'ruinStone', x: 555, y: 525, r: 18 }
      ],
      waves: [
        [
          { id: 'hollow', count: 11, interval: 0.82 },
          { id: 'hound', count: 8, interval: 0.55, delay: 2.2 }
        ],
        [
          { id: 'skeleton', count: 12, interval: 0.82 },
          { id: 'cleric', count: 4, interval: 2.0, delay: 2.6 }
        ],
        [
          { id: 'gargoyle', count: 9, interval: 0.95 },
          { id: 'knight', count: 6, interval: 1.45, delay: 1.8 },
          { id: 'hound', count: 10, interval: 0.5, delay: 4.5 }
        ],
        [
          { id: 'troll', count: 4, interval: 2.5 },
          { id: 'cleric', count: 5, interval: 1.65, delay: 1.6 },
          { id: 'assassin', count: 7, interval: 1.05, delay: 4.0 }
        ],
        [
          { id: 'hound', count: 12, interval: 0.45 },
          { id: 'troll', count: 4, interval: 2.2, delay: 2.2 },
          { id: 'cleric', count: 4, interval: 1.6, delay: 3.6 },
          { id: 'boss_ent', count: 1, interval: 1.0, delay: 3.2, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 3: PÂNTANO DA PODRIDÃO ==================== */
    {
      id: 3,
      roman: 'III',
      name: 'Pântano da Podridão',
      biome: 'Pântano Tóxico Escarlate',
      bossId: 'boss_leech',
      desc: 'Passarelas apodrecidas cruzam lagoas venenosas em duas rotas que se fundem diante da Fogueira.',
      tip: 'Duas rotas se encontram à direita! Concentre Obeliscos de Geada e Morteiros na junção.',
      startRunes: 325,
      lives: 20,
      waveBonus: 74,
      hpScale: 1.52,
      pathWidth: 40,
      weather: 'rot',
      cardGradient: 'linear-gradient(135deg, #2d1424 0%, #5a1f36 55%, #190e15 100%)',
      palette: {
        bg: '#1f151b',
        bgAlt: '#171015',
        path: '#5c3c2e',
        pathEdge: '#321e16',
        pathDetail: '#7a5240',
        accent: '#f472b6'
      },
      paths: [
        [
          { x: -20, y: 140 },
          { x: 260, y: 140 },
          { x: 370, y: 215 },
          { x: 560, y: 215 },
          { x: 645, y: 295 },
          { x: 870, y: 295 }
        ],
        [
          { x: -20, y: 455 },
          { x: 260, y: 455 },
          { x: 370, y: 375 },
          { x: 560, y: 375 },
          { x: 645, y: 295 },
          { x: 870, y: 295 }
        ]
      ],
      bonfire: { x: 888, y: 295 },
      props: [
        { type: 'swampPool', x: 145, y: 295, r: 44 },
        { type: 'swampPool', x: 465, y: 88, r: 38 },
        { type: 'swampPool', x: 470, y: 500, r: 40 },
        { type: 'swampPool', x: 770, y: 120, r: 36 },
        { type: 'swampPool', x: 785, y: 475, r: 38 },
        { type: 'deadTree', x: 270, y: 295, r: 18 },
        { type: 'deadTree', x: 610, y: 120, r: 18 },
        { type: 'deadTree', x: 610, y: 475, r: 18 }
      ],
      waves: [
        [
          { id: 'hollow', count: 8, interval: 0.85, pathIndex: 0 },
          { id: 'hollow', count: 8, interval: 0.85, pathIndex: 1, delay: 0.5 }
        ],
        [
          { id: 'hound', count: 8, interval: 0.55, pathIndex: 0 },
          { id: 'skeleton', count: 8, interval: 0.85, pathIndex: 1, delay: 1.0 },
          { id: 'cleric', count: 3, interval: 2.0, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'gargoyle', count: 8, interval: 1.0, pathIndex: 0 },
          { id: 'knight', count: 5, interval: 1.5, pathIndex: 1, delay: 1.5 },
          { id: 'necromancer', count: 3, interval: 2.6, pathIndex: 0, delay: 3.5 }
        ],
        [
          { id: 'troll', count: 4, interval: 2.3, pathIndex: 1 },
          { id: 'assassin', count: 7, interval: 0.9, pathIndex: 0, delay: 1.8 },
          { id: 'cleric', count: 4, interval: 1.7, pathIndex: 1, delay: 3.0 }
        ],
        [
          { id: 'knight', count: 6, interval: 1.2, pathIndex: 0 },
          { id: 'troll', count: 3, interval: 2.2, pathIndex: 1, delay: 1.5 },
          { id: 'necromancer', count: 3, interval: 2.2, pathIndex: 0, delay: 3.5 },
          { id: 'boss_leech', count: 1, interval: 1.0, pathIndex: 1, delay: 3.5, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 4: CATACUMBAS DE OSSÁRIA ==================== */
    {
      id: 4,
      roman: 'IV',
      name: 'Catacumbas de Ossária',
      biome: 'Masmorra Subterrânea',
      bossId: 'boss_wolnir',
      desc: 'Corredores claustrofóbicos de calcário antigo iluminados por braseiros profanos.',
      tip: 'Alto Lorde Morvath é imune a Hemorragia. Invista em Balistas, Raio em Cadeia e Podridão.',
      startRunes: 360,
      lives: 20,
      waveBonus: 80,
      hpScale: 1.74,
      pathWidth: 40,
      weather: 'ash',
      cardGradient: 'linear-gradient(135deg, #1b1926 0%, #342f44 55%, #100e16 100%)',
      palette: {
        bg: '#17151f',
        bgAlt: '#111017',
        path: '#3b3746',
        pathEdge: '#23202b',
        pathDetail: '#534e63',
        accent: '#c084fc'
      },
      paths: [
        [
          { x: -20, y: 105 },
          { x: 760, y: 105 },
          { x: 760, y: 245 },
          { x: 160, y: 245 },
          { x: 160, y: 390 },
          { x: 760, y: 390 },
          { x: 760, y: 505 },
          { x: 875, y: 505 }
        ]
      ],
      bonfire: { x: 892, y: 505 },
      props: [
        { type: 'sarcophagus', x: 310, y: 175, r: 20 },
        { type: 'sarcophagus', x: 510, y: 175, r: 20 },
        { type: 'sarcophagus', x: 350, y: 318, r: 20 },
        { type: 'sarcophagus', x: 560, y: 318, r: 20 },
        { type: 'sarcophagus', x: 300, y: 480, r: 20 },
        { type: 'sarcophagus', x: 510, y: 480, r: 20 },
        { type: 'torch', x: 110, y: 175, r: 10 },
        { type: 'torch', x: 825, y: 175, r: 10 },
        { type: 'torch', x: 95, y: 320, r: 10 },
        { type: 'torch', x: 825, y: 320, r: 10 },
        { type: 'torch', x: 115, y: 470, r: 10 }
      ],
      waves: [
        [
          { id: 'skeleton', count: 14, interval: 0.78 },
          { id: 'hound', count: 6, interval: 0.55, delay: 3.0 }
        ],
        [
          { id: 'skeleton', count: 10, interval: 0.72 },
          { id: 'necromancer', count: 4, interval: 2.3, delay: 2.0 },
          { id: 'gargoyle', count: 6, interval: 1.0, delay: 4.0 }
        ],
        [
          { id: 'knight', count: 7, interval: 1.25 },
          { id: 'assassin', count: 8, interval: 0.85, delay: 2.0 },
          { id: 'cleric', count: 4, interval: 1.8, delay: 3.5 }
        ],
        [
          { id: 'troll', count: 4, interval: 2.2 },
          { id: 'necromancer', count: 4, interval: 2.0, delay: 1.5 },
          { id: 'skeleton', count: 12, interval: 0.65, delay: 3.5 }
        ],
        [
          { id: 'skeleton', count: 14, interval: 0.55 },
          { id: 'knight', count: 6, interval: 1.2, delay: 2.0 },
          { id: 'necromancer', count: 4, interval: 2.0, delay: 4.0 },
          { id: 'boss_wolnir', count: 1, interval: 1.0, delay: 3.5, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 5: MURALHAS DE VENTO-FÉRREO ==================== */
    {
      id: 5,
      roman: 'V',
      name: 'Muralhas de Vento-Férreo',
      biome: 'Castelo Medieval Fortificado',
      bossId: 'boss_godrick',
      desc: 'Dois portões da cidadela convergem para o pátio real cercado por torres e estandartes rasgados.',
      tip: 'Use o Santuário da Vigília no centro do pátio para fortalecer torres dos dois lados e segurar a ponte.',
      startRunes: 405,
      lives: 20,
      waveBonus: 88,
      hpScale: 1.98,
      pathWidth: 42,
      weather: 'wind',
      cardGradient: 'linear-gradient(135deg, #272320 0%, #4c4138 55%, #181615 100%)',
      palette: {
        bg: '#232226',
        bgAlt: '#1b1a1e',
        path: '#57524c',
        pathEdge: '#322f2b',
        pathDetail: '#756f68',
        accent: '#f59e0b'
      },
      paths: [
        [
          { x: -20, y: 110 },
          { x: 245, y: 110 },
          { x: 245, y: 240 },
          { x: 475, y: 240 },
          { x: 560, y: 290 },
          { x: 870, y: 290 }
        ],
        [
          { x: -20, y: 470 },
          { x: 245, y: 470 },
          { x: 245, y: 340 },
          { x: 475, y: 340 },
          { x: 560, y: 290 },
          { x: 870, y: 290 }
        ]
      ],
      bonfire: { x: 888, y: 290 },
      props: [
        { type: 'castleTower', x: 110, y: 290, r: 34 },
        { type: 'castleTower', x: 430, y: 95, r: 30 },
        { type: 'castleTower', x: 430, y: 485, r: 30 },
        { type: 'castleTower', x: 745, y: 115, r: 30 },
        { type: 'castleTower', x: 745, y: 465, r: 30 },
        { type: 'banner', x: 315, y: 175, r: 12 },
        { type: 'banner', x: 315, y: 405, r: 12 },
        { type: 'banner', x: 640, y: 215, r: 12 },
        { type: 'banner', x: 640, y: 365, r: 12 }
      ],
      waves: [
        [
          { id: 'knight', count: 5, interval: 1.5, pathIndex: 0 },
          { id: 'hollow', count: 12, interval: 0.7, pathIndex: 1, delay: 0.6 }
        ],
        [
          { id: 'gargoyle', count: 9, interval: 0.9, pathIndex: 0 },
          { id: 'hound', count: 10, interval: 0.5, pathIndex: 1, delay: 1.0 },
          { id: 'cleric', count: 4, interval: 1.8, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'crucible', count: 3, interval: 2.6, pathIndex: 0 },
          { id: 'knight', count: 6, interval: 1.3, pathIndex: 1, delay: 1.5 },
          { id: 'assassin', count: 7, interval: 0.85, pathIndex: 0, delay: 3.5 }
        ],
        [
          { id: 'troll', count: 5, interval: 2.1, pathIndex: 1 },
          { id: 'necromancer', count: 4, interval: 2.0, pathIndex: 0, delay: 1.5 },
          { id: 'gargoyle', count: 8, interval: 0.9, pathIndex: 1, delay: 3.5 }
        ],
        [
          { id: 'knight', count: 7, interval: 1.1, pathIndex: 0 },
          { id: 'crucible', count: 3, interval: 2.3, pathIndex: 1, delay: 2.0 },
          { id: 'cleric', count: 4, interval: 1.7, pathIndex: 0, delay: 3.5 },
          { id: 'boss_godrick', count: 1, interval: 1.0, pathIndex: 0, delay: 4.0, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 6: PONTE DE VESPERIA ==================== */
    {
      id: 6,
      roman: 'VI',
      name: 'Ponte de Vesperia',
      biome: 'Cidade Congelada sob a Lua',
      bossId: 'boss_sulyvahn',
      desc: 'Neve perpétua cobre a avenida lunar em espiral ao redor da praça gótica congelada.',
      tip: 'Pontífice Valerius avança rápido. Use Selo da Gravidade e Queda de Estrelas Negras para contê-lo.',
      startRunes: 445,
      lives: 20,
      waveBonus: 94,
      hpScale: 2.25,
      pathWidth: 42,
      weather: 'snow',
      cardGradient: 'linear-gradient(135deg, #102033 0%, #244566 55%, #0c1320 100%)',
      palette: {
        bg: '#132030',
        bgAlt: '#0e1824',
        path: '#3d5570',
        pathEdge: '#223447',
        pathDetail: '#6485a8',
        accent: '#7dd3fc'
      },
      paths: [
        [
          { x: -20, y: 290 },
          { x: 165, y: 290 },
          { x: 165, y: 95 },
          { x: 755, y: 95 },
          { x: 755, y: 485 },
          { x: 285, y: 485 },
          { x: 285, y: 290 },
          { x: 565, y: 290 }
        ]
      ],
      bonfire: { x: 585, y: 290 },
      props: [
        { type: 'lampPost', x: 215, y: 155, r: 12 },
        { type: 'lampPost', x: 475, y: 155, r: 12 },
        { type: 'lampPost', x: 700, y: 155, r: 12 },
        { type: 'lampPost', x: 700, y: 425, r: 12 },
        { type: 'lampPost', x: 355, y: 425, r: 12 },
        { type: 'ruinStone', x: 75, y: 115, r: 20 },
        { type: 'ruinStone', x: 75, y: 465, r: 22 },
        { type: 'ruinStone', x: 865, y: 140, r: 22 },
        { type: 'ruinStone', x: 865, y: 440, r: 22 },
        { type: 'crystal', x: 865, y: 290, r: 20 }
      ],
      waves: [
        [
          { id: 'assassin', count: 10, interval: 0.75 },
          { id: 'skeleton', count: 10, interval: 0.7, delay: 2.0 }
        ],
        [
          { id: 'gargoyle', count: 10, interval: 0.85 },
          { id: 'knight', count: 8, interval: 1.15, delay: 1.5 },
          { id: 'cleric', count: 4, interval: 1.7, delay: 3.5 }
        ],
        [
          { id: 'crucible', count: 4, interval: 2.1 },
          { id: 'assassin', count: 9, interval: 0.7, delay: 1.8 },
          { id: 'necromancer', count: 4, interval: 2.0, delay: 4.0 }
        ],
        [
          { id: 'troll', count: 5, interval: 1.9 },
          { id: 'gargoyle', count: 10, interval: 0.8, delay: 2.0 },
          { id: 'crucible', count: 4, interval: 2.0, delay: 4.5 }
        ],
        [
          { id: 'assassin', count: 10, interval: 0.6 },
          { id: 'knight', count: 7, interval: 1.0, delay: 2.0 },
          { id: 'crucible', count: 4, interval: 2.0, delay: 4.0 },
          { id: 'boss_sulyvahn', count: 1, interval: 1.0, delay: 3.5, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 7: CIDADELA DE CAELORA ==================== */
    {
      id: 7,
      roman: 'VII',
      name: 'Cidadela de Caelora',
      biome: 'Observatório de Cristais Estelares',
      bossId: 'boss_rennala',
      desc: 'Pátios de mármore azulado cortados por duas rotas cruzadas sob encantamentos lunares.',
      tip: 'Selene é uma Soberana alada. Erga Balistas Caça-Dragões e Bestas antes da Onda 5.',
      startRunes: 490,
      lives: 20,
      waveBonus: 102,
      hpScale: 2.55,
      pathWidth: 40,
      weather: 'arcane',
      cardGradient: 'linear-gradient(135deg, #171638 0%, #312e81 55%, #0f1024 100%)',
      palette: {
        bg: '#131428',
        bgAlt: '#0e0f1f',
        path: '#2e3561',
        pathEdge: '#1c2142',
        pathDetail: '#4f5ba3',
        accent: '#a5b4fc'
      },
      paths: [
        [
          { x: -20, y: 120 },
          { x: 220, y: 120 },
          { x: 460, y: 290 },
          { x: 675, y: 455 },
          { x: 875, y: 455 }
        ],
        [
          { x: -20, y: 455 },
          { x: 220, y: 455 },
          { x: 460, y: 290 },
          { x: 675, y: 120 },
          { x: 875, y: 120 }
        ]
      ],
      bonfire: { x: 888, y: 290 },
      extraBonfireLink: true,
      props: [
        { type: 'crystal', x: 110, y: 290, r: 24 },
        { type: 'crystal', x: 460, y: 95, r: 22 },
        { type: 'crystal', x: 460, y: 485, r: 22 },
        { type: 'crystal', x: 780, y: 290, r: 20 },
        { type: 'pillar', x: 290, y: 290, r: 16 },
        { type: 'pillar', x: 630, y: 290, r: 16 },
        { type: 'lampPost', x: 350, y: 140, r: 11 },
        { type: 'lampPost', x: 350, y: 440, r: 11 },
        { type: 'lampPost', x: 575, y: 140, r: 11 },
        { type: 'lampPost', x: 575, y: 440, r: 11 }
      ],
      waves: [
        [
          { id: 'gargoyle', count: 8, interval: 0.9, pathIndex: 0 },
          { id: 'skeleton', count: 10, interval: 0.75, pathIndex: 1, delay: 0.8 }
        ],
        [
          { id: 'necromancer', count: 4, interval: 2.0, pathIndex: 0 },
          { id: 'assassin', count: 10, interval: 0.7, pathIndex: 1, delay: 1.0 },
          { id: 'gargoyle', count: 8, interval: 0.85, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'knight', count: 7, interval: 1.1, pathIndex: 1 },
          { id: 'gargoyle', count: 10, interval: 0.8, pathIndex: 0, delay: 1.5 },
          { id: 'cleric', count: 5, interval: 1.6, pathIndex: 1, delay: 3.0 }
        ],
        [
          { id: 'crucible', count: 5, interval: 1.9, pathIndex: 0 },
          { id: 'troll', count: 4, interval: 2.0, pathIndex: 1, delay: 1.2 },
          { id: 'gargoyle', count: 10, interval: 0.75, pathIndex: 0, delay: 3.2 }
        ],
        [
          { id: 'gargoyle', count: 12, interval: 0.65, pathIndex: 0 },
          { id: 'necromancer', count: 4, interval: 1.8, pathIndex: 1, delay: 1.5 },
          { id: 'crucible', count: 4, interval: 1.9, pathIndex: 1, delay: 3.5 },
          { id: 'boss_rennala', count: 1, interval: 1.0, pathIndex: 0, delay: 3.5, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 8: FORJA DO MONTE BRASA ==================== */
    {
      id: 8,
      roman: 'VIII',
      name: 'Forja do Monte Brasa',
      biome: 'Fortaleza Vulcânica de Magma',
      bossId: 'boss_rykard',
      desc: 'Pontes de obsidiana cruzam rios de lava incandescente onde Malakor desperta em blasfêmia.',
      tip: 'Malakor possui vida colossal e regeneração. Combine Virotes de Sangue, Geada e Podridão Escarlate.',
      startRunes: 535,
      lives: 20,
      waveBonus: 110,
      hpScale: 2.88,
      pathWidth: 40,
      weather: 'embers',
      cardGradient: 'linear-gradient(135deg, #2b0f0c 0%, #7c2d12 55%, #180908 100%)',
      palette: {
        bg: '#1c1212',
        bgAlt: '#140c0c',
        path: '#443534',
        pathEdge: '#261b1b',
        pathDetail: '#694e4c',
        accent: '#fb923c'
      },
      paths: [
        [
          { x: -20, y: 290 },
          { x: 180, y: 290 },
          { x: 265, y: 125 },
          { x: 640, y: 125 },
          { x: 730, y: 290 },
          { x: 875, y: 290 }
        ],
        [
          { x: -20, y: 290 },
          { x: 180, y: 290 },
          { x: 265, y: 455 },
          { x: 640, y: 455 },
          { x: 730, y: 290 },
          { x: 875, y: 290 }
        ]
      ],
      bonfire: { x: 892, y: 290 },
      props: [
        { type: 'lavaPool', x: 455, y: 290, r: 58 },
        { type: 'lavaPool', x: 125, y: 115, r: 38 },
        { type: 'lavaPool', x: 125, y: 465, r: 38 },
        { type: 'lavaPool', x: 805, y: 115, r: 36 },
        { type: 'lavaPool', x: 805, y: 465, r: 36 },
        { type: 'torch', x: 205, y: 225, r: 10 },
        { type: 'torch', x: 205, y: 355, r: 10 },
        { type: 'torch', x: 700, y: 225, r: 10 },
        { type: 'torch', x: 700, y: 355, r: 10 }
      ],
      waves: [
        [
          { id: 'troll', count: 4, interval: 2.0, pathIndex: 0 },
          { id: 'hound', count: 14, interval: 0.45, pathIndex: 1, delay: 0.8 }
        ],
        [
          { id: 'knight', count: 8, interval: 1.0, pathIndex: 0 },
          { id: 'cleric', count: 5, interval: 1.5, pathIndex: 1, delay: 1.2 },
          { id: 'gargoyle', count: 9, interval: 0.8, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'crucible', count: 5, interval: 1.8, pathIndex: 1 },
          { id: 'necromancer', count: 5, interval: 1.8, pathIndex: 0, delay: 1.5 },
          { id: 'assassin', count: 10, interval: 0.65, pathIndex: 1, delay: 3.2 }
        ],
        [
          { id: 'troll', count: 6, interval: 1.7, pathIndex: 0 },
          { id: 'crucible', count: 5, interval: 1.8, pathIndex: 1, delay: 1.2 },
          { id: 'cleric', count: 5, interval: 1.5, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'troll', count: 5, interval: 1.7, pathIndex: 0 },
          { id: 'crucible', count: 5, interval: 1.7, pathIndex: 1, delay: 1.5 },
          { id: 'gargoyle', count: 10, interval: 0.7, pathIndex: 0, delay: 3.5 },
          { id: 'boss_rykard', count: 1, interval: 1.0, pathIndex: 1, delay: 4.0, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 9: RUÍNAS DE AETHEL-VÓRTICE ==================== */
    {
      id: 9,
      roman: 'IX',
      name: 'Ruínas de Aethel-Vórtice',
      biome: 'Templo Suspenso na Tempestade',
      bossId: 'boss_placidusax',
      desc: 'Colunas de mármore suspensas num ciclone imóvel onde o Lorde Dragão domina os céus.',
      tip: 'Vaelorax é um dragão alado. Priorize Lança do Sol (Balista A), Raio Antigo e Bestas Nv. 4.',
      startRunes: 585,
      lives: 20,
      waveBonus: 118,
      hpScale: 3.25,
      pathWidth: 40,
      weather: 'storm',
      cardGradient: 'linear-gradient(135deg, #27221d 0%, #63533d 55%, #161822 100%)',
      palette: {
        bg: '#1c1d24',
        bgAlt: '#15161c',
        path: '#6b6254',
        pathEdge: '#3e382e',
        pathDetail: '#948977',
        accent: '#fde047'
      },
      paths: [
        [
          { x: 140, y: -20 },
          { x: 140, y: 195 },
          { x: 420, y: 195 },
          { x: 420, y: 110 },
          { x: 690, y: 110 },
          { x: 690, y: 290 },
          { x: 875, y: 290 }
        ],
        [
          { x: -20, y: 420 },
          { x: 290, y: 420 },
          { x: 290, y: 310 },
          { x: 545, y: 310 },
          { x: 545, y: 465 },
          { x: 745, y: 465 },
          { x: 745, y: 290 },
          { x: 875, y: 290 }
        ]
      ],
      bonfire: { x: 892, y: 290 },
      props: [
        { type: 'floatingRock', x: 55, y: 145, r: 24 },
        { type: 'floatingRock', x: 55, y: 520, r: 24 },
        { type: 'floatingRock', x: 860, y: 105, r: 24 },
        { type: 'floatingRock', x: 860, y: 485, r: 24 },
        { type: 'pillar', x: 265, y: 105, r: 16 },
        { type: 'pillar', x: 555, y: 205, r: 16 },
        { type: 'pillar', x: 415, y: 425, r: 16 },
        { type: 'pillar', x: 635, y: 385, r: 16 }
      ],
      waves: [
        [
          { id: 'gargoyle', count: 12, interval: 0.72, pathIndex: 0 },
          { id: 'knight', count: 8, interval: 1.0, pathIndex: 1, delay: 0.8 }
        ],
        [
          { id: 'crucible', count: 5, interval: 1.7, pathIndex: 0 },
          { id: 'assassin', count: 12, interval: 0.6, pathIndex: 1, delay: 1.0 },
          { id: 'gargoyle', count: 10, interval: 0.7, pathIndex: 0, delay: 3.0 }
        ],
        [
          { id: 'troll', count: 5, interval: 1.8, pathIndex: 1 },
          { id: 'necromancer', count: 5, interval: 1.7, pathIndex: 0, delay: 1.2 },
          { id: 'cleric', count: 5, interval: 1.5, pathIndex: 1, delay: 3.0 }
        ],
        [
          { id: 'gargoyle', count: 14, interval: 0.6, pathIndex: 0 },
          { id: 'crucible', count: 6, interval: 1.6, pathIndex: 1, delay: 1.5 },
          { id: 'assassin', count: 10, interval: 0.6, pathIndex: 0, delay: 3.5 }
        ],
        [
          { id: 'gargoyle', count: 14, interval: 0.58, pathIndex: 0 },
          { id: 'crucible', count: 6, interval: 1.5, pathIndex: 1, delay: 1.5 },
          { id: 'cleric', count: 5, interval: 1.5, pathIndex: 1, delay: 3.5 },
          { id: 'boss_placidusax', count: 1, interval: 1.0, pathIndex: 0, delay: 4.0, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 10: TRONO DA ÁRVORE-PIRA (10 ONDAS + 2 BOSSES) ==================== */
    {
      id: 10,
      roman: 'X',
      name: 'Trono da Árvore-Pira',
      biome: 'Santuário do Sol de Latão',
      midBossId: 'boss_radagon',
      midBossWave: 5,
      bossId: 'boss_soul_of_cinder',
      desc: 'Santuário final de 10 ondas sob pétalas incandescentes: Solarius guarda a 5ª onda e o Soberano das Cinzas aguarda na 10ª.',
      tip: 'Dez ondas de cerco. Use projetos da Forja, detenha Solarius na Onda 5 e prepare suas Ascensões para o Soberano das Cinzas.',
      startRunes: 660,
      lives: 20,
      waveBonus: 125,
      hpScale: 3.65,
      pathWidth: 42,
      weather: 'goldPetals',
      cardGradient: 'linear-gradient(135deg, #35230b 0%, #8f6218 50%, #1c100d 100%)',
      palette: {
        bg: '#1c1714',
        bgAlt: '#14100d',
        path: '#6b5735',
        pathEdge: '#3b2e19',
        pathDetail: '#a6874e',
        accent: '#facc15'
      },
      paths: [
        [
          { x: -20, y: 120 },
          { x: 200, y: 120 },
          { x: 200, y: 225 },
          { x: 420, y: 225 },
          { x: 420, y: 120 },
          { x: 675, y: 120 },
          { x: 750, y: 290 },
          { x: 875, y: 290 }
        ],
        [
          { x: -20, y: 460 },
          { x: 200, y: 460 },
          { x: 200, y: 355 },
          { x: 420, y: 355 },
          { x: 420, y: 460 },
          { x: 675, y: 460 },
          { x: 750, y: 290 },
          { x: 875, y: 290 }
        ]
      ],
      bonfire: { x: 892, y: 290 },
      props: [
        { type: 'erdtree', x: 890, y: 95, r: 34 },
        { type: 'erdtree', x: 890, y: 485, r: 34 },
        { type: 'pillar', x: 95, y: 290, r: 18 },
        { type: 'pillar', x: 310, y: 290, r: 16 },
        { type: 'pillar', x: 560, y: 290, r: 18 },
        { type: 'banner', x: 310, y: 135, r: 12 },
        { type: 'banner', x: 310, y: 445, r: 12 },
        { type: 'banner', x: 560, y: 185, r: 12 },
        { type: 'banner', x: 560, y: 395, r: 12 }
      ],
      waves: [
        // Onda 1 — Vanguarda da Ordem
        [
          { id: 'knight', count: 9, interval: 0.9, pathIndex: 0 },
          { id: 'skeleton', count: 14, interval: 0.62, pathIndex: 1, delay: 0.6 },
          { id: 'gargoyle', count: 9, interval: 0.78, pathIndex: 0, delay: 2.2 }
        ],
        // Onda 2 — Lâminas da Faca Negra & Crisol
        [
          { id: 'crucible', count: 5, interval: 1.55, pathIndex: 0 },
          { id: 'assassin', count: 14, interval: 0.55, pathIndex: 1, delay: 0.8 },
          { id: 'cleric', count: 5, interval: 1.45, pathIndex: 0, delay: 2.8 }
        ],
        // Onda 3 — Legião do Abismo
        [
          { id: 'troll', count: 6, interval: 1.55, pathIndex: 1 },
          { id: 'necromancer', count: 6, interval: 1.55, pathIndex: 0, delay: 1.0 },
          { id: 'gargoyle', count: 13, interval: 0.62, pathIndex: 1, delay: 2.8 }
        ],
        // Onda 4 — Cerco dos Cavaleiros do Crisol
        [
          { id: 'crucible', count: 7, interval: 1.35, pathIndex: 0 },
          { id: 'troll', count: 5, interval: 1.6, pathIndex: 1, delay: 1.0 },
          { id: 'gargoyle', count: 12, interval: 0.62, pathIndex: 0, delay: 2.5 },
          { id: 'cleric', count: 6, interval: 1.35, pathIndex: 1, delay: 3.8 }
        ],
        // Onda 5 — BOSS INTERMEDIÁRIO: RADAGON DA ORDEM ÁUREA
        [
          { id: 'crucible', count: 6, interval: 1.4, pathIndex: 0 },
          { id: 'knight', count: 10, interval: 0.85, pathIndex: 1, delay: 0.8 },
          { id: 'cleric', count: 5, interval: 1.4, pathIndex: 0, delay: 2.4 },
          { id: 'boss_radagon', count: 1, interval: 1.0, pathIndex: 0, delay: 3.8, isBoss: true }
        ],
        // Onda 6 — Revoada Sombria & Matilha
        [
          { id: 'gargoyle', count: 16, interval: 0.52, pathIndex: 0 },
          { id: 'assassin', count: 16, interval: 0.48, pathIndex: 1, delay: 0.8 },
          { id: 'hound', count: 18, interval: 0.35, pathIndex: 0, delay: 2.8 },
          { id: 'necromancer', count: 5, interval: 1.5, pathIndex: 1, delay: 3.5 }
        ],
        // Onda 7 — Muralha de Ferro e Pedra
        [
          { id: 'troll', count: 8, interval: 1.45, pathIndex: 0 },
          { id: 'crucible', count: 8, interval: 1.3, pathIndex: 1, delay: 1.0 },
          { id: 'cleric', count: 7, interval: 1.25, pathIndex: 0, delay: 2.5 },
          { id: 'cleric', count: 6, interval: 1.3, pathIndex: 1, delay: 3.2 }
        ],
        // Onda 8 — Tempestade dos Céus & Necromancia
        [
          { id: 'gargoyle', count: 18, interval: 0.48, pathIndex: 0 },
          { id: 'gargoyle', count: 14, interval: 0.54, pathIndex: 1, delay: 1.2 },
          { id: 'necromancer', count: 7, interval: 1.35, pathIndex: 0, delay: 2.0 },
          { id: 'crucible', count: 7, interval: 1.35, pathIndex: 1, delay: 3.0 }
        ],
        // Onda 9 — O Último Julgamento Antes da Chama
        [
          { id: 'crucible', count: 10, interval: 1.15, pathIndex: 0 },
          { id: 'troll', count: 8, interval: 1.4, pathIndex: 1, delay: 0.8 },
          { id: 'assassin', count: 16, interval: 0.45, pathIndex: 0, delay: 2.0 },
          { id: 'cleric', count: 7, interval: 1.2, pathIndex: 1, delay: 2.8 },
          { id: 'gargoyle', count: 15, interval: 0.5, pathIndex: 0, delay: 3.5 }
        ],
        // Onda 10 — BOSS FINAL: ALMA DAS CINZAS
        [
          { id: 'crucible', count: 9, interval: 1.15, pathIndex: 0 },
          { id: 'crucible', count: 8, interval: 1.2, pathIndex: 1, delay: 0.8 },
          { id: 'gargoyle', count: 16, interval: 0.52, pathIndex: 0, delay: 2.2 },
          { id: 'necromancer', count: 6, interval: 1.45, pathIndex: 1, delay: 3.2 },
          { id: 'cleric', count: 6, interval: 1.3, pathIndex: 0, delay: 4.0 },
          { id: 'boss_soul_of_cinder', count: 1, interval: 1.0, pathIndex: 0, delay: 4.5, isBoss: true }
        ]
      ]
    },

    /* ==================== FASE 11 (EXTRA): O ECLIPSE PRIMORDIAL ==================== */
    {
      id: 11,
      roman: 'XI',
      name: 'O Eclipse Primordial',
      biome: 'Crisol do Eclipse • Desafio Extra',
      isExtraChallenge: true,
      infiniteRunes: true,
      unlockAllPresets: true,
      bossId: 'boss_abyss_titan',
      desc: 'Além do selo de Aurelian: Runas Infinitas e torres Nv. 4 liberadas contra o Colosso que esmaga bastilhas.',
      tip: 'Runas Infinitas e Nv. 4 liberados. Combine Quebra de Armadura (Morteiro B), Podridão (Altar B), Geada (Obelisco A), Santuários A e reconstrua onde Valkor esmagar.',
      startRunes: 999999,
      lives: 20,
      waveBonus: 0,
      hpScale: 4.0,
      pathWidth: 44,
      weather: 'eclipse',
      cardGradient: 'linear-gradient(135deg, #24070c 0%, #6d141b 50%, #0d060a 100%)',
      palette: {
        bg: '#140c10',
        bgAlt: '#0a0608',
        path: '#443238',
        pathEdge: '#24161b',
        pathDetail: '#7c3f3a',
        accent: '#ef4444'
      },
      paths: [
        [
          { x: -20, y: 105 },
          { x: 245, y: 105 },
          { x: 245, y: 475 },
          { x: 475, y: 475 },
          { x: 475, y: 105 },
          { x: 705, y: 105 },
          { x: 705, y: 475 },
          { x: 825, y: 475 },
          { x: 825, y: 290 },
          { x: 878, y: 290 }
        ]
      ],
      bonfire: { x: 892, y: 290 },
      props: [
        { type: 'pillar', x: 52, y: 42, r: 17 },
        { type: 'pillar', x: 360, y: 42, r: 17 },
        { type: 'pillar', x: 590, y: 42, r: 17 },
        { type: 'pillar', x: 895, y: 78, r: 18 },
        { type: 'pillar', x: 895, y: 505, r: 18 },
        { type: 'torch', x: 132, y: 52, r: 11 },
        { type: 'torch', x: 360, y: 538, r: 11 },
        { type: 'torch', x: 590, y: 538, r: 11 },
        { type: 'banner', x: 845, y: 195, r: 12 },
        { type: 'banner', x: 845, y: 385, r: 12 }
      ],
      waves: [
        // Onda Única Épica — Duelo contra o Colosso do Eclipse
        [
          { id: 'boss_abyss_titan', count: 1, interval: 1.0, pathIndex: 0, delay: 1.5, isBoss: true }
        ]
      ]
    }
  ];

  // Pequena correção de rota da Fase 7: garantir que ambos os caminhos terminem no Bonfire (888, 290)
  const stage7 = TD.STAGES[6];
  stage7.paths[0].push({ x: 875, y: 290 });
  stage7.paths[1].push({ x: 875, y: 290 });

  // Pontos de Terreno Estratégicos validados (3 por província: Terreno Elevado, Altar Antigo, Forja em Ruínas)
  // Coordenadas garantem folga visual completa de todos os props 2.5D, estradas, placas e fogueira
  const STAGE_TERRAIN_SPOTS = {
    1:  [{ type: 'ancient_altar', x: 135, y: 210 }, { type: 'ruined_forge', x: 405, y: 360 }, { type: 'high_ground', x: 655, y: 240 }],
    2:  [{ type: 'ruined_forge', x: 100, y: 360 }, { type: 'high_ground', x: 555, y: 380 }, { type: 'ancient_altar', x: 765, y: 320 }],
    3:  [{ type: 'high_ground', x: 355, y: 280 }, { type: 'ancient_altar', x: 535, y: 290 }, { type: 'ruined_forge', x: 725, y: 360 }],
    4:  [{ type: 'ancient_altar', x: 265, y: 320 }, { type: 'ruined_forge', x: 410, y: 170 }, { type: 'high_ground', x: 645, y: 170 }],
    5:  [{ type: 'ruined_forge', x: 125, y: 405 }, { type: 'high_ground', x: 555, y: 360 }, { type: 'ancient_altar', x: 725, y: 230 }],
    6:  [{ type: 'high_ground', x: 265, y: 230 }, { type: 'ancient_altar', x: 435, y: 405 }, { type: 'ruined_forge', x: 675, y: 230 }],
    7:  [{ type: 'ancient_altar', x: 205, y: 190 }, { type: 'ruined_forge', x: 455, y: 370 }, { type: 'high_ground', x: 745, y: 190 }],
    8:  [{ type: 'ruined_forge', x: 115, y: 230 }, { type: 'high_ground', x: 625, y: 240 }, { type: 'ancient_altar', x: 775, y: 360 }],
    9:  [{ type: 'high_ground', x: 215, y: 300 }, { type: 'ancient_altar', x: 455, y: 240 }, { type: 'ruined_forge', x: 765, y: 190 }],
    10: [{ type: 'ancient_altar', x: 200, y: 290 }, { type: 'ruined_forge', x: 410, y: 280 }, { type: 'high_ground', x: 765, y: 400 }],
    11: [{ type: 'ancient_altar', x: 160, y: 290 }, { type: 'ruined_forge', x: 360, y: 380 }, { type: 'high_ground', x: 590, y: 200 }]
  };
  for (const st of TD.STAGES) {
    st.terrainSpots = STAGE_TERRAIN_SPOTS[st.id] || [];
  }

  /* ==================== MODO ARENA EXTRA: CORTE DOS SENHORES (BOSS RUSH) ==================== */
  const stage10 = TD.STAGES[9];
  TD.BOSS_RUSH_STAGE = {
    id: 12,
    bgStageId: 10,
    roman: 'CORTE',
    name: 'Corte dos Senhores',
    biome: 'Trono da Árvore-Pira • Boss Rush',
    isBossRush: true,
    bossId: 'boss_soul_of_cinder',
    desc: 'Todos os Senhores Caídos de Velkar marcham em sequência contínua com economia acelerada entre cada duelo.',
    tip: 'Economia acelerada entre cada Lorde! Combine antiaéreo para Selene (Onda 7) e Vaelorax (Onda 9), além de Reações Elementais contra o Soberano das Cinzas (Onda 10).',
    startRunes: 680,
    lives: 20,
    waveBonus: 160,
    hpScale: 2.1,
    pathWidth: 40,
    weather: 'petals',
    cardGradient: 'linear-gradient(135deg, #2b130a 0%, #7c2d12 52%, #1a090d 100%)',
    palette: stage10.palette,
    paths: stage10.paths,
    bonfire: stage10.bonfire,
    props: stage10.props,
    terrainSpots: stage10.terrainSpots,
    waves: [
      // Onda 1 — O Carrasco da Vila
      [
        { id: 'hollow', count: 6, interval: 0.7, pathIndex: 1 },
        { id: 'boss_executioner', count: 1, interval: 1.0, pathIndex: 0, delay: 1.8, isBoss: true }
      ],
      // Onda 2 — Ente da Podridão Antiga
      [
        { id: 'hound', count: 8, interval: 0.55, pathIndex: 0 },
        { id: 'boss_ent', count: 1, interval: 1.0, pathIndex: 1, delay: 1.8, isBoss: true }
      ],
      // Onda 3 — Lorde Sanguessuga
      [
        { id: 'skeleton', count: 8, interval: 0.65, pathIndex: 1 },
        { id: 'boss_leech', count: 1, interval: 1.0, pathIndex: 0, delay: 1.8, isBoss: true }
      ],
      // Onda 4 — Alto Lorde Morvath
      [
        { id: 'knight', count: 6, interval: 0.85, pathIndex: 0 },
        { id: 'boss_wolnir', count: 1, interval: 1.0, pathIndex: 1, delay: 2.0, isBoss: true }
      ],
      // Onda 5 — Aldric, o Enxertado
      [
        { id: 'gargoyle', count: 7, interval: 0.7, pathIndex: 1 },
        { id: 'boss_godrick', count: 1, interval: 1.0, pathIndex: 0, delay: 2.0, isBoss: true }
      ],
      // Onda 6 — Pontífice Valerius
      [
        { id: 'assassin', count: 8, interval: 0.6, pathIndex: 0 },
        { id: 'boss_sulyvahn', count: 1, interval: 1.0, pathIndex: 1, delay: 2.0, isBoss: true }
      ],
      // Onda 7 — Selene, Rainha do Véu Lunar (Voadora)
      [
        { id: 'gargoyle', count: 9, interval: 0.62, pathIndex: 0 },
        { id: 'boss_rennala', count: 1, interval: 1.0, pathIndex: 1, delay: 2.0, isBoss: true }
      ],
      // Onda 8 — Serpente Malakor
      [
        { id: 'troll', count: 4, interval: 1.4, pathIndex: 1 },
        { id: 'cleric', count: 4, interval: 1.2, pathIndex: 0, delay: 0.8 },
        { id: 'boss_rykard', count: 1, interval: 1.0, pathIndex: 0, delay: 2.2, isBoss: true }
      ],
      // Onda 9 — Dragão Vaelorax & Solarius da Ordem Áurea
      [
        { id: 'crucible', count: 4, interval: 1.35, pathIndex: 1 },
        { id: 'boss_placidusax', count: 1, interval: 1.0, pathIndex: 0, delay: 1.8, isBoss: true },
        { id: 'boss_radagon', count: 1, interval: 1.0, pathIndex: 1, delay: 5.5, isBoss: true }
      ],
      // Onda 10 — Soberano das Cinzas
      [
        { id: 'crucible', count: 6, interval: 1.2, pathIndex: 0 },
        { id: 'necromancer', count: 4, interval: 1.4, pathIndex: 1, delay: 0.8 },
        { id: 'boss_soul_of_cinder', count: 1, interval: 1.0, pathIndex: 0, delay: 2.6, isBoss: true }
      ]
    ]
  };
})(window);
