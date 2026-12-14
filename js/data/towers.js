/* ==========================================================================
   data/towers.js — As 6 Categorias de Torres Soulsborne com Ramificações
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  /*
   * Estrutura de evolução de cada torre (perdida ao trocar de fase):
   *  - Nível 1: base
   *  - Nível 2: level2 (upgrade linear)
   *  - Nível 3: escolha entre branches.A ou branches.B (ramificação!)
   *  - Nível 4: branches[escolhido].level4 (ascensão lendária do ramo!)
   */
  TD.TOWERS = {
    crossbow: {
      id: 'crossbow',
      hotkey: '1',
      name: 'Besta da Vigília',
      shortName: 'Besta Vigília',
      category: 'Tiro Rápido (DPS)',
      icon: '🏹',
      color: '#d9a441',
      accent: '#f5d98e',
      canHitAir: true,
      canHitGround: true,
      cost: 65,
      lore: 'Virotes rápidos e precisos contra enxames e criaturas aladas.',
      levels: {
        1: {
          name: 'Besta da Vigília',
          damage: 15,
          range: 138,
          fireRate: 1.55,
          projSpeed: 490,
          special: 'Tiro contínuo antiaéreo'
        },
        2: {
          cost: 80,
          name: 'Besta Pesada da Vigília',
          damage: 24,
          range: 152,
          fireRate: 1.85,
          projSpeed: 530,
          desc: '+Dano, +Cadência e +Alcance.',
          special: 'Virotes reforçados'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Chuva de Virotes',
          cost: 150,
          desc: 'Dispara 2 virotes por rajada em velocidade extrema com leve perfuração.',
          color: '#f59e0b',
          stats: {
            damage: 28,
            range: 165,
            fireRate: 2.85,
            projSpeed: 580,
            multiShot: 2,
            armorPierce: 0.25,
            special: 'Rajada dupla • Perfura 25% armadura'
          },
          level4: {
            name: 'Besta Repetidora de Kaelen',
            cost: 240,
            desc: 'Dispara 3 virotes velozes com ainda mais dano e alcance.',
            stats: {
              damage: 38,
              range: 182,
              fireRate: 3.3,
              projSpeed: 620,
              multiShot: 3,
              armorPierce: 0.35,
              special: 'Rajada tripla letal'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Virotes de Sangue',
          cost: 160,
          desc: 'Acumula Hemorragia (Bleed). Ao completar, explode 18% da vida máxima do alvo!',
          color: '#e11d48',
          stats: {
            damage: 26,
            range: 162,
            fireRate: 2.05,
            projSpeed: 540,
            bleedBuild: 26,
            bleedPct: 0.18,
            special: 'Hemorragia (18% HP máx)'
          },
          level4: {
            name: 'Juramento Carmesim',
            cost: 255,
            desc: 'Hemorragia muito mais rápida e explosão de sangue em pequena área.',
            stats: {
              damage: 38,
              range: 178,
              fireRate: 2.35,
              projSpeed: 580,
              bleedBuild: 38,
              bleedPct: 0.22,
              bleedSplash: 58,
              special: 'Hemorragia em área (22% HP máx)'
            }
          }
        }
      }
    },

    mortar: {
      id: 'mortar',
      hotkey: '2',
      name: 'Morteiro da Chama',
      shortName: 'Morteiro',
      category: 'Dano em Área (Explosivo)',
      icon: '💣',
      color: '#e86a2c',
      accent: '#ffb26b',
      canHitAir: false,
      canHitGround: true,
      cost: 95,
      lore: 'Lança esferas de brasa explosivas sobre grupos de inimigos terrestres.',
      levels: {
        1: {
          name: 'Morteiro da Chama',
          damage: 36,
          range: 150,
          fireRate: 0.62,
          projSpeed: 280,
          splash: 56,
          special: 'Explosão terrestre em área'
        },
        2: {
          cost: 105,
          name: 'Morteiro de Cinzas',
          damage: 56,
          range: 165,
          fireRate: 0.72,
          projSpeed: 300,
          splash: 66,
          desc: '+Dano explosivo e raio de impacto ampliado.',
          special: 'Grande explosão flamejante'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Caldeira Vulcânica',
          cost: 180,
          desc: 'Explosão colossal que deixa poça de magma queimando inimigos por 3.5s.',
          color: '#f97316',
          stats: {
            damage: 86,
            range: 180,
            fireRate: 0.75,
            projSpeed: 300,
            splash: 82,
            lavaPool: { radius: 52, dps: 28, duration: 3.5 },
            burnDps: 14,
            special: 'Poça de Magma + Queimadura'
          },
          level4: {
            name: 'Forja do Sol Partido',
            cost: 285,
            desc: 'Cataclismo ígneo de raio imenso e magma devastador.',
            stats: {
              damage: 132,
              range: 198,
              fireRate: 0.84,
              projSpeed: 320,
              splash: 98,
              lavaPool: { radius: 66, dps: 46, duration: 4.2 },
              burnDps: 24,
              special: 'Magma infernal em larga escala'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Estilhaços Abissais',
          cost: 185,
          desc: 'Fragmenta em 4 bombas menores e reduz 45% da armadura dos atingidos.',
          color: '#a855f7',
          stats: {
            damage: 78,
            range: 182,
            fireRate: 0.82,
            projSpeed: 320,
            splash: 68,
            clusterCount: 4,
            clusterDamage: 34,
            armorBreak: 0.45,
            special: 'Fragmentação + Quebra Armadura'
          },
          level4: {
            name: 'Bombarda dos Gigantes',
            cost: 290,
            desc: '6 estilhaços abissais, quebra 65% de armadura e micro-atordoamento.',
            stats: {
              damage: 118,
              range: 196,
              fireRate: 0.9,
              projSpeed: 340,
              splash: 78,
              clusterCount: 6,
              clusterDamage: 52,
              armorBreak: 0.65,
              stunDur: 0.45,
              special: '6 Estilhaços + Stun + -65% Armadura'
            }
          }
        }
      }
    },

    ballista: {
      id: 'ballista',
      hotkey: '3',
      name: 'Balista Caça-Dragões',
      shortName: 'Balista',
      category: 'Sniper / Longo Alcance',
      icon: '🎯',
      color: '#cbd5e1',
      accent: '#f8fafc',
      canHitAir: true,
      canHitGround: true,
      cost: 110,
      lore: 'Lanças colossais de longo alcance feitas para abater dragões, cavaleiros e Chefes.',
      levels: {
        1: {
          name: 'Balista Caça-Dragões',
          damage: 78,
          range: 235,
          fireRate: 0.48,
          projSpeed: 760,
          armorPierce: 0.35,
          special: 'Alcance extremo • Perfura armadura'
        },
        2: {
          cost: 120,
          name: 'Grande Arco de Darian',
          damage: 122,
          range: 265,
          fireRate: 0.54,
          projSpeed: 820,
          armorPierce: 0.5,
          desc: '+Dano massivo, +Alcance e ignora 50% da armadura.',
          special: 'Disparo pesado antiaéreo'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Lança do Sol (Crítico)',
          cost: 205,
          desc: '35% de chance de Crítico (2.5x dano) e +40% de dano contra Bosses e Voadores.',
          color: '#facc15',
          stats: {
            damage: 175,
            range: 295,
            fireRate: 0.6,
            projSpeed: 900,
            armorPierce: 0.65,
            critChance: 0.35,
            critMult: 2.5,
            bossAirBonus: 1.4,
            special: 'Crítico 2.5x • Caçadora de Boss/Voador'
          },
          level4: {
            name: 'Relâmpago de Aurelian',
            cost: 320,
            desc: '50% chance de Crítico (3x dano), ignora armadura e atordoa brevemente.',
            stats: {
              damage: 255,
              range: 330,
              fireRate: 0.68,
              projSpeed: 980,
              armorPierce: 0.9,
              critChance: 0.5,
              critMult: 3.0,
              bossAirBonus: 1.65,
              stunDur: 0.55,
              special: 'Crítico 3x • Executora de Chefes'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Seta Perfurante de Alvor',
          cost: 195,
          desc: 'Disparo em linha reta que atravessa até 4 inimigos ignorando 100% da armadura.',
          color: '#38bdf8',
          stats: {
            damage: 165,
            range: 290,
            fireRate: 0.58,
            projSpeed: 920,
            armorPierce: 1.0,
            pierceCount: 4,
            special: 'Atravessa 4 alvos • Dano Verdadeiro'
          },
          level4: {
            name: 'Lança da Lua Negra',
            cost: 310,
            desc: 'Atravessa até 7 inimigos em linha com dano puro avassalador.',
            stats: {
              damage: 245,
              range: 325,
              fireRate: 0.66,
              projSpeed: 980,
              armorPierce: 1.0,
              pierceCount: 7,
              special: 'Atravessa 7 alvos • Ignora defesas'
            }
          }
        }
      }
    },

    frost: {
      id: 'frost',
      hotkey: '4',
      name: 'Obelisco da Geada',
      shortName: 'Obelisco Gelo',
      category: 'Controle de Grupo (Debuff)',
      icon: '❄',
      color: '#38bdf8',
      accent: '#bae6fd',
      canHitAir: true,
      canHitGround: true,
      cost: 85,
      lore: 'Emana frio lunar em pulso radial, retardando hordas e acumulando Congelamento.',
      levels: {
        1: {
          name: 'Obelisco da Geada',
          damage: 14,
          range: 122,
          fireRate: 0.85,
          isPulse: true,
          slowPct: 0.32,
          slowDur: 2.6,
          frostBuild: 28,
          special: 'Pulso de gelo + Revela furtivos'
        },
        2: {
          cost: 95,
          name: 'Obelisco da Lua Pálida',
          damage: 22,
          range: 138,
          fireRate: 0.95,
          isPulse: true,
          slowPct: 0.42,
          slowDur: 3.0,
          frostBuild: 40,
          desc: 'Lentidão mais forte, pulso mais rápido e acúmulo de Geada maior.',
          special: 'Geada: +25% dano sofrido'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Prisão de Gelo Eterno',
          cost: 165,
          desc: 'Lentidão severa (55%) e chance de congelar inimigos completamente no lugar.',
          color: '#60a5fa',
          stats: {
            damage: 32,
            range: 152,
            fireRate: 1.05,
            isPulse: true,
            slowPct: 0.55,
            slowDur: 3.4,
            frostBuild: 55,
            freezeChance: 0.28,
            freezeDur: 1.25,
            special: 'Congela no lugar + Lentidão 55%'
          },
          level4: {
            name: 'Lua Negra de Vesperia',
            cost: 265,
            desc: 'Aura glacial imensa: lentidão 65%, congelamento frequente e explosão gélida.',
            stats: {
              damage: 52,
              range: 172,
              fireRate: 1.2,
              isPulse: true,
              slowPct: 0.65,
              slowDur: 4.0,
              frostBuild: 75,
              freezeChance: 0.42,
              freezeDur: 1.55,
              special: 'Congelamento constante em área'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Selo da Gravidade',
          cost: 175,
          desc: 'Magia gravitacional que empurra inimigos para trás e aplica breve atordoamento (com recarga de resistência no alvo).',
          color: '#818cf8',
          stats: {
            damage: 32,
            range: 146,
            fireRate: 0.66,
            isPulse: true,
            slowPct: 0.36,
            slowDur: 2.4,
            frostBuild: 24,
            knockbackDist: 18,
            stunDur: 0.3,
            special: 'Recuo gravitacional + Breve Stun'
          },
          level4: {
            name: 'Singularidade do Eclipse',
            cost: 275,
            desc: 'Pulso gravitacional pesado que empurra hordas e atordoa brevemente (alvos ganham breve imunidade a recuos seguidos).',
            stats: {
              damage: 44,
              range: 158,
              fireRate: 0.72,
              isPulse: true,
              slowPct: 0.4,
              slowDur: 2.6,
              frostBuild: 30,
              knockbackDist: 24,
              stunDur: 0.38,
              special: 'Recuo gravitacional + Stun moderado'
            }
          }
        }
      }
    },

    arcane: {
      id: 'arcane',
      hotkey: '5',
      name: 'Altar Arcano',
      shortName: 'Altar Arcano',
      category: 'Dano Contínuo / Especial',
      icon: '⚡',
      color: '#c084fc',
      accent: '#f0abfc',
      canHitAir: true,
      canHitGround: true,
      cost: 100,
      lore: 'Conjura magia corrompida que ignora parte da armadura e inflige aflições.',
      levels: {
        1: {
          name: 'Altar Arcano',
          damage: 24,
          range: 146,
          fireRate: 1.05,
          projSpeed: 540,
          armorPierce: 0.7,
          rotDps: 8,
          rotDur: 3.0,
          special: 'Dano mágico + Veneno leve'
        },
        2: {
          cost: 115,
          name: 'Altar do Abismo',
          damage: 36,
          range: 162,
          fireRate: 1.18,
          projSpeed: 580,
          armorPierce: 0.8,
          rotDps: 14,
          rotDur: 3.5,
          desc: '+Dano mágico, +Alcance e aflição mais intensa.',
          special: 'Ignora 80% armadura'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Raio do Dragão Antigo',
          cost: 190,
          desc: 'Relâmpago instantâneo que salta entre 4 inimigos ignorando armadura física.',
          color: '#f43f5e',
          stats: {
            damage: 62,
            range: 180,
            fireRate: 1.15,
            isChain: true,
            chainCount: 4,
            chainRange: 115,
            armorPierce: 0.9,
            special: 'Raio em cadeia (4 alvos)'
          },
          level4: {
            name: 'Tempestade de Vaelorax',
            cost: 295,
            desc: 'Relâmpago carmesim que salta em 7 alvos com dano massivo e breve choque.',
            stats: {
              damage: 94,
              range: 202,
              fireRate: 1.32,
              isChain: true,
              chainCount: 7,
              chainRange: 135,
              armorPierce: 1.0,
              stunDur: 0.25,
              special: 'Raio carmesim em 7 alvos + Choque'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Flor da Podridão Escarlate',
          cost: 195,
          desc: 'Aplica Podridão pesada (ignora armadura, -65% cura) que se espalha ao morrer!',
          color: '#db2777',
          stats: {
            damage: 44,
            range: 175,
            fireRate: 1.18,
            projSpeed: 560,
            armorPierce: 1.0,
            rotDps: 36,
            rotDur: 5.5,
            rotSpreadRadius: 72,
            special: 'Podridão contagiosa • Corta cura'
          },
          level4: {
            name: 'Cálice de Sanguis',
            cost: 305,
            desc: 'Pétalas escarlates em área aplicam Podridão letal que derrete tanques e chefes.',
            stats: {
              damage: 68,
              range: 195,
              fireRate: 1.35,
              projSpeed: 600,
              splash: 54,
              armorPierce: 1.0,
              rotDps: 62,
              rotDur: 6.5,
              rotSpreadRadius: 92,
              special: 'Explosão de Podridão Escarlate'
            }
          }
        }
      }
    },

    shrine: {
      id: 'shrine',
      hotkey: '6',
      name: 'Santuário da Vigília',
      shortName: 'Santuário',
      category: 'Suporte / Economia / Quartel',
      icon: '⚜',
      color: '#eab308',
      accent: '#fef08a',
      canHitAir: false,
      canHitGround: true,
      cost: 115,
      lore: 'Aumenta o poder das torres vizinhas, gera Runas e invoca Espíritos de Cinza no caminho.',
      levels: {
        1: {
          name: 'Santuário da Vigília',
          damage: 14,
          range: 132,
          fireRate: 0.7,
          isSupport: true,
          auraDamage: 0.14,
          auraRate: 0.12,
          runesPerWave: 25,
          runeTick: 6,
          runeInterval: 6.5,
          summonCount: 1,
          summonHp: 130,
          summonDmg: 14,
          special: '+14% Dano aura • +Runas • 1 Espírito'
        },
        2: {
          cost: 125,
          name: 'Capela da Árvore-Pira',
          damage: 20,
          range: 148,
          fireRate: 0.75,
          isSupport: true,
          auraDamage: 0.22,
          auraRate: 0.18,
          runesPerWave: 42,
          runeTick: 10,
          runeInterval: 6.0,
          summonCount: 2,
          summonHp: 190,
          summonDmg: 20,
          desc: 'Aura mais forte, mais Runas passivas e invoca 2 Espíritos de Cinza.',
          special: '+22% Dano aura • 2 Espíritos'
        }
      },
      branches: {
        A: {
          id: 'A',
          name: 'Catedral das Runas',
          cost: 195,
          desc: 'Foco em Suporte & Economia: aura poderosa (+35% dano, +28% cadência, +14% alcance) e chuva de Runas.',
          color: '#facc15',
          stats: {
            damage: 24,
            range: 175,
            fireRate: 0.8,
            isSupport: true,
            auraDamage: 0.35,
            auraRate: 0.28,
            auraRange: 0.14,
            runesPerWave: 75,
            runeTick: 18,
            runeInterval: 5.0,
            summonCount: 1,
            summonHp: 190,
            summonDmg: 20,
            special: 'Mega Aura + Economia de Runas'
          },
          level4: {
            name: 'Trono da Grande Runa',
            cost: 310,
            desc: 'Aura suprema (+52% dano, +40% cadência, +22% alcance) e imensa geração de Runas.',
            stats: {
              damage: 32,
              range: 205,
              fireRate: 0.9,
              isSupport: true,
              auraDamage: 0.52,
              auraRate: 0.4,
              auraRange: 0.22,
              runesPerWave: 120,
              runeTick: 28,
              runeInterval: 4.5,
              summonCount: 2,
              summonHp: 260,
              summonDmg: 28,
              special: 'Aura Suprema + Fortuna de Runas'
            }
          }
        },
        B: {
          id: 'B',
          name: 'Sino dos Cavaleiros Espectrais',
          cost: 190,
          desc: 'Foco em Quartel: invoca 3 Cavaleiros Espectrais blindados que travam inimigos no caminho!',
          color: '#34d399',
          stats: {
            damage: 34,
            range: 162,
            fireRate: 0.9,
            isSupport: true,
            auraDamage: 0.24,
            auraRate: 0.18,
            runesPerWave: 45,
            runeTick: 10,
            runeInterval: 6.0,
            summonCount: 3,
            summonHp: 360,
            summonDmg: 36,
            summonArmor: 0.35,
            special: '3 Cavaleiros Espectrais bloqueiam rota'
          },
          level4: {
            name: 'Legião dos Cinza-Jurados',
            cost: 300,
            desc: 'Invoca 4 Cavaleiros Lendários que regeneram, aplicam fogo sagrado e seguram até elites!',
            stats: {
              damage: 54,
              range: 180,
              fireRate: 1.0,
              isSupport: true,
              auraDamage: 0.32,
              auraRate: 0.24,
              runesPerWave: 60,
              runeTick: 14,
              runeInterval: 5.5,
              summonCount: 4,
              summonHp: 560,
              summonDmg: 56,
              summonArmor: 0.5,
              special: '4 Cavaleiros Lendários na estrada'
            }
          }
        }
      }
    }
  };

  TD.TOWER_ORDER = ['crossbow', 'mortar', 'ballista', 'frost', 'arcane', 'shrine'];

  /*
   * Calcula custo, nome e atributos para construir uma torre diretamente em um
   * nível/ramo já forjado (desbloqueado ao aprimorá-la em fases anteriores).
   */
  TD.getTowerPresetInfo = function (towerId, level = 1, branch = null) {
    const def = TD.TOWERS[towerId];
    if (!def) return null;

    if (level <= 1) {
      return {
        key: '1',
        level: 1,
        branch: null,
        badge: 'Nv. 1',
        name: def.levels[1].name,
        stats: def.levels[1],
        baseTotalCost: def.cost,
        directCost: def.cost,
        accent: def.color
      };
    }

    const lv2Cost = def.levels[2].cost;
    if (level === 2) {
      const baseTotal = def.cost + lv2Cost;
      const directCost = Math.round((baseTotal * 1.28) / 5) * 5;
      return {
        key: '2',
        level: 2,
        branch: null,
        badge: 'Nv. 2',
        name: def.levels[2].name,
        stats: def.levels[2],
        baseTotalCost: baseTotal,
        directCost,
        surchargePct: 28,
        accent: def.accent
      };
    }

    const brKey = branch === 'B' ? 'B' : 'A';
    const br = def.branches[brKey];
    if (level === 3) {
      const baseTotal = def.cost + lv2Cost + br.cost;
      const directCost = Math.round((baseTotal * 1.36) / 5) * 5;
      return {
        key: `3${brKey}`,
        level: 3,
        branch: brKey,
        badge: `Nv. 3${brKey}`,
        name: br.name,
        stats: Object.assign({ name: br.name }, br.stats),
        baseTotalCost: baseTotal,
        directCost,
        surchargePct: 36,
        accent: br.color
      };
    }

    const baseTotal = def.cost + lv2Cost + br.cost + br.level4.cost;
    const directCost = Math.round((baseTotal * 1.45) / 5) * 5;
    return {
      key: `4${brKey}`,
      level: 4,
      branch: brKey,
      badge: `Nv. 4${brKey}`,
      name: br.level4.name,
      stats: Object.assign({ name: br.level4.name }, br.level4.stats),
      baseTotalCost: baseTotal,
      directCost,
      surchargePct: 45,
      accent: '#facc15'
    };
  };

  TD.ALL_TOWER_PRESETS = [
    { key: '1', level: 1, branch: null },
    { key: '2', level: 2, branch: null },
    { key: '3A', level: 3, branch: 'A' },
    { key: '3B', level: 3, branch: 'B' },
    { key: '4A', level: 4, branch: 'A' },
    { key: '4B', level: 4, branch: 'B' }
  ];
})(window);
