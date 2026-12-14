/* ==========================================================================
   data/abilities.js — Habilidades Ativas do Jogador (Compráveis na Fase)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  /*
   * Cada habilidade começa bloqueada no início da fase e precisa ser comprada
   * com Runas ganhas durante a fase. Depois de comprada, fica ativa para o
   * restante da fase respeitando seu tempo de recarga (cooldown).
   */
  TD.ABILITIES = [
    {
      id: 'meteors',
      hotkey: 'Q',
      name: 'Queda de Estrelas Negras',
      icon: 'meteor',
      unlockCost: 150,
      cooldown: 26,
      requiresTarget: true,
      radius: 108,
      damage: 240,
      stunDur: 1.4,
      color: '#f97316',
      desc: 'Clique em qualquer ponto do mapa para invocar estilhaços do Eclipse que esmagam e atordoam inimigos.'
    },
    {
      id: 'blizzard',
      hotkey: 'W',
      name: 'Inverno de Vesperia',
      icon: 'frost',
      unlockCost: 125,
      cooldown: 24,
      requiresTarget: false,
      duration: 6.0,
      slowPct: 0.65,
      damage: 55,
      color: '#38bdf8',
      desc: 'Cobre o campo com o frio da Lua Pálida, desacelerando e aplicando Geada em todos os inimigos por 6s.'
    },
    {
      id: 'golden_vow',
      hotkey: 'E',
      name: 'Juramento da Pira',
      icon: 'sun',
      unlockCost: 135,
      cooldown: 28,
      requiresTarget: false,
      duration: 8.5,
      damageBonus: 0.4,
      rateBonus: 0.65,
      color: '#facc15',
      desc: 'Bênção da Árvore-Pira: todas as torres ganham +40% Dano e +65% Velocidade de Ataque por 8.5s.'
    },
    {
      id: 'estus_grace',
      hotkey: 'R',
      name: 'Cálice de Brasas',
      icon: 'estus',
      unlockCost: 145,
      cooldown: 36,
      requiresTarget: false,
      healLives: 3,
      bonusRunesDuration: 9.0,
      color: '#34d399',
      desc: 'Reacende a Pira de Vigília (+3 Brasas de vida) e dobra as Runas obtidas por abates durante 9s.'
    }
  ];
})(window);
