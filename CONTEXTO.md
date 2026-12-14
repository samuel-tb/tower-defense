# Bastião das Cinzas — Contexto do Projeto (Handoff)

> **Para continuar em uma nova conversa:** basta enviar *"Leia o arquivo `CONTEXTO.md` e vamos continuar o projeto"*.

---

## 1. Visão Geral e Requisitos Definidos pelo Usuário

- **Jogo:** *Bastião das Cinzas* — Tower Defense de navegador em **HTML, CSS e JavaScript puro** (sem dependências, sem servidor, roda direto abrindo `index.html` via `file://`, totalmente responsivo para desktop, tablet e celular em retrato/paisagem).
- **Tema:** Dark Fantasy Medieval autoral (atmosfera Soulsborne) ambientado no **Reino de Velkar**, centrado na **Árvore-Pira**, na ordem dos **Cinza-Jurados**, no sacrifício do rei-ferreiro **Aurelian** e na ameaça do **Eclipse Primordial**.
- **Direção Visual:** Estilo **2.5D Realista Dark Fantasy / Soulsborne** unificado em Canvas (`960×580`) com profundidade real (*Y-sorting*), sombras projetadas, **11 cenários pintados em relevo PBR normal-mapped com estradas integradas (`assets/backgrounds/stage_*.png`)**, **15 props 3D PBR (`assets/sprites/props/*.png`, incluindo a Pira de Vigília `bonfire`)**, **18 sprites 2.5D realistas de torres evolutivas (`assets/sprites/towers/*.png`)**, **10 monstros, 12 bosses e 2 cavaleiros espectrais** com retratos e sprite sheets animados quadro-a-quadro.
- **Regras e Sistemas Principais:**
  - **Caminho fixo** (incluindo mapas com rotas duplas/bifurcações e setas douradas de prévia das rotas antes da Onda 1).
  - **10 fases de campanha + Fase Extra XI (*O Eclipse Primordial*) + Modo Arena *Corte dos Senhores* (Boss Rush):**
    - **Fases 1–9:** 5 ondas com 1 Senhor Caído final.
    - **Fase 10:** 10 ondas épicas (*Solarius da Ordem Áurea* na Onda 5 e *Soberano das Cinzas* na Onda 10).
    - **Fase Extra XI (*O Eclipse Primordial*):** desbloqueada após vencer a Fase 10, com **Runas Infinitas**, **torres Nv. 4 (Ramo A e B) liberadas para compra direta contínua**, todos os Encantamentos desbloqueados e duelo contra **Valkor, o Colosso do Eclipse** (1.100.000 HP, marcha lenta animada em 8 quadros, regeneração, armadura pesada, *Égide do Eclipse* e habilidade de **destruir torres próximas** com telegrafia visual e crateras fumegantes).
    - **Corte dos Senhores (Boss Rush — Fase 12):** modo arena extra no Trono da Árvore-Pira onde todos os 10 Senhores Caídos da campanha marcham em sequência contínua com economia acelerada (`680` Runas iniciais + bônus crescente por onda), trilha musical exclusiva (`stage_12`) e registro de recorde/vitórias.
  - **Habilidades Exclusivas dos 12 Bosses:** cada chefe possui uma habilidade temática periódica de **buff próprio** ou **debuff nas torres próximas**, com efeitos visuais na arena, alertas no Inspetor e na barra de Boss.
  - **6 Categorias de Torres com Ramificação e Ascensão:** `Nv. 1 → Nv. 2 → Ramo A ou B [Nv. 3] → Ascensão [Nv. 4]`, prévia de alcance tracejada no hover/foco dos upgrades, rastreamento de **dano total + abates** por torre e **Ponto de Vigília (Rally Point)** configurável no Santuário (`Tecla P`) para reposicionar Cavaleiros Espectrais na estrada.
  - **4 Reações / Sinergias Elementais entre Torres:**
    - **Estilhaçar** (*Geada/Congelado + Balista/Morteiro*): +35% de dano + estilhaços de gelo em área.
    - **Choque Térmico** (*Queimadura + Geada*): quebra 35% de armadura por 6s + dano de vapor.
    - **Sangue Corrupto** (*Podridão + Hemorragia*): +45% acúmulo de sangramento e +25% dano na hemorragia.
    - **Condutividade** (*Geada + Raio Arcano em Cadeia*): +2 saltos extras e +25% dano elétrico.
  - **Forja Persistente (Projetos de Torres):** aprimoramentos salvos em `localStorage` (`unlockedBlueprints`) para construção direta com taxa de forja (`+28%` Nv. 2, `+36%` Nv. 3, `+45%` Nv. 4).
  - **Altar das Cinzas (Meta-Progressão):**
    - **6 Relíquias de Velkar** desbloqueadas com Estrelas de Vigília (`0` a `22 ★`, até 2 equipáveis por partida).
    - **3 Juramentos de Desafio** opcionais (*Juramento do Eclipse* +35% HP, *Chama Única* 1 Brasa, *Voto de Silêncio* Sem Encantamentos), com selos salvos por província.
  - **Salão de Feitos (18 Conquistas & Títulos Heráldicos):** conquistas temáticas com toast discreto ao desbloquear e títulos equipáveis exibidos sob o título na tela inicial.
  - **Experiência Mobile & Qualidade de Vida:**
    - **Dock Móvel com Abas & Setas (`‹ Arsenal | Encant. | Inspetor ›` + recolher):** maximiza a arena em celulares retrato e paisagem, com troca automática ao selecionar torre/Forja.
    - **Posicionamento por Toque com Prévia & Confirmação:** em dispositivos touch, tocar/arrastar move o fantasma da torre, mira de encantamento ou Ponto de Vigília ao vivo e exibe barra flutuante **Confirmar / Cancelar**.
    - **Prévia Detalhada da Próxima Onda (Popover):** clique em *Próxima Onda* para ver retratos, HP, contagem, rotas e tags táticas (*Voador*, *Furtivo*, *Blindado*, *Lorde*, *Imune Sangue*).
    - **Inspeção de Inimigos na Arena:** clique em qualquer criatura para abrir mini-card ao vivo com HP, escudo, armadura efetiva, velocidade e aflições.
    - **Relatório Pós-Batalha (Top 3 MVP), Auto-Onda, Dicas Guiadas da 1ª Partida (Fase 1), Confirmação de Saída/Reinício em Batalha, Screen Shake, Opções com volumes independentes (Música/SFX) e Exportar/Importar Save (`VELKAR1:...`).**
    - **Crônicas & Lore de Velkar**, **Grimório/Bestiário**, **Modo Infinito (NG+)**, SFX procedurais + **13 trilhas musicais medievais/dark fantasy** (Web Audio API).

---

## 2. Arquitetura e Mapa de Arquivos

Todos os scripts compartilham o namespace global `window.TD` e são carregados em ordem fixa no `index.html` para funcionar sem bundler/servidor (`file://`):

| Arquivo | Linhas | Responsabilidade |
| --- | ---: | --- |
| `index.html` | 764 | Estrutura das 3 telas (Título full-bleed com brasão de título equipado e brasas ao vivo, Mapa dos Reinos + Fase XI + Boss Rush, Arena com Dock Móvel, Barra de Confirmação Touch, Dica Guiada, Mini-Card de Inimigo e Popover de Próxima Onda), Google Fonts (`Cinzel` + `Crimson Pro`), favicon temático e 8 modais (Vitória/Derrota + MVP, Grimório, Crônicas & Lore, Guia, Altar das Cinzas, Salão de Feitos, Opções & Save, Confirmações) + Toast de Conquista. |
| `styles.css` | 4836 | Sistema visual dark fantasy artesanal completo, totalmente responsivo (desktop, notebook, tablet, celular retrato/paisagem), Dock Móvel com abas/setas, Barra Touch Confirm, Popover de Onda, Altar das Cinzas, Salão de Feitos, Toast de Conquista, Opções e modais. |
| `js/audio.js` | 229 | `TD.audio` (`SoundEngine`) — Efeitos sonoros procedurais via Web Audio API com controle independente de volume (`setVolume`). |
| `js/music.js` | 949 | `TD.music` (`MusicEngine`) — Motor musical procedural com reverb de catedral, **13 trilhas** (Menu + 10 fases + Fase Extra XI *Réquiem do Eclipse* + Boss Rush *Corte dos Senhores*), controle independente de volume e intensidade dinâmica de Boss. |
| `js/storage.js` | 464 | `TD.storage` — Persistência em `localStorage` + **Exportar/Importar Save (`VELKAR1:...`)**: fases, estrelas, Forja Persistente, Relíquias equipadas, Juramentos ativos e selos, **18 Conquistas + Título Heráldico**, progresso de Reações Elementais, recorde/vitórias de Boss Rush, tutorial visto, NG+, abates e preferências de áudio/visuais. |
| `js/icons.js` | 120 | `TD.icons` — Biblioteca de iconografia heráldica SVG inline (sem emojis na interface), incluindo bandeira de Ponto de Vigília, raio de Condutividade, medalha de Feitos e check. |
| `js/data/towers.js` | 778 | `TD.TOWERS` e `TD.TOWER_ORDER` — 6 torres originais de Velkar, upgrades Nv. 1–4, ramificações A/B e multiplicadores da Forja Direta (`+28%` / `+36%` / `+45%`). |
| `js/data/abilities.js` | 71 | `TD.ABILITIES` — Os 4 Encantamentos ativos compráveis na fase (`Q, W, E, R`). |
| `js/data/enemies.js` | 583 | `TD.ENEMIES` (10 inimigos comuns/elite) e `TD.BOSSES` (12 Senhores Caídos com Fase II e habilidades exclusivas `bossSkill`). |
| `js/data/stages.js` | 1017 | `TD.STAGES` (10 províncias + Fase Extra XI) e `TD.BOSS_RUSH_STAGE` (**Corte dos Senhores** — 10 ondas contínuas de Bosses). |
| `js/data/lore.js` | 281 | `TD.LORE` — Crônicas de Velkar em 4 abas (*A Era das Cinzas*, *Os Reinos*, *Senhores Caídos*, *Ordens & Rituais*). |
| `js/data/meta.js` | 339 | `TD.RELICS` (6 Relíquias), `TD.OATHS` (3 Juramentos), `TD.REACTIONS` (4 Reações Elementais) e `TD.ACHIEVEMENTS` (18 Conquistas com Títulos recompensados). |
| `js/art.js` | 3560 | `TD.art` — Biblioteca 2.5D em Canvas, sprite sheets animados com ancoragem por quadro (`SHEET_FOOT_Y`), retratos, 18 torres evolutivas, 15 props PBR, cenários normal-mapped (`bgStageId` suportado para reutilização em modos extras) e miniaturas. |
| `js/renderer.js` | 1556 | `TD.GameRenderer` — Renderização 2.5D da arena `960×580`: Y-sorting, setas pré-Onda 1, prévia de alcance tracejada no upgrade, retículo de inimigo selecionado, **estandarte/linha do Ponto de Vigília**, **fantasma unificado para mouse e prévia touch**, efeitos dos 12 bosses, crateras de Valkor, screen shake, clima e Pira de Vigília. |
| `js/engine.js` | 2881 | `TD.GameEngine` — Loop principal, física/rotas, colisão 2.5D, combate, status Soulsborne, **4 Reações Elementais**, **Ponto de Vigília do Santuário**, **prévia touch com confirmação**, bônus de Relíquias/Juramentos, dano total/MVP, Auto-Onda, Boss Rush, habilidades dos 12 Bosses e NG+. |
| `js/ui.js` | 2375 | Controle das 3 telas, Dock Móvel com abas/setas, **arrasto & confirmação por toque**, **Popover detalhado de Próxima Onda**, **Dicas Guiadas da 1ª Partida**, **Salão de Feitos + Toast de Conquista**, Altar das Cinzas, Opções & Save, Inspetor com botão de Ponto de Vigília e prévia de alcance, Mini-Card de Inimigo, Crônicas & Lore, Grimório e atalhos de teclado. |
| `README.md` | — | Documentação completa para GitHub com badges, galeria visual usando assets reais do repositório, tabelas de torres/reações/atalhos, guia de execução e arquitetura. |
| `assets/` | 70 arqs | `favicon.svg/.png`, `backgrounds/` (11 PNGs PBR), `sprites/` (24 retratos), `sprites/sheets/` (24 sprite sheets), `sprites/towers/` (18 PNGs), `sprites/props/` (15 PNGs). |

---

## 3. Conteúdo Implementado

### 3.1. As 10 Províncias de Velkar, Fase Extra XI & Corte dos Senhores
1. **Vila dos Esquecidos** *(Vila em ruínas, chuva)* — Boss: *O Carrasco da Vila* — Tema: *Lamento da Vila Cinzenta*
2. **Floresta dos Sussurros** *(Bosque amaldiçoado, esporos)* — Boss: *Ente da Podridão Antiga* — Tema: *Ecos do Bosque Antigo*
3. **Pântano da Podridão** *(Passarelas sobre lagoas tóxicas, 2 rotas)* — Boss: *Lorde Sanguessuga* — Tema: *Marcha da Podridão Escarlate*
4. **Catacumbas de Ossária** *(Masmorra subterrânea com sarcófagos)* — Boss: *Alto Lorde Morvath* (imune a Hemorragia) — Tema: *Cripta dos Reis Mortos*
5. **Muralhas de Vento-Férreo** *(Castelo medieval, 2 portões convergentes)* — Boss: *Aldric, o Enxertado* — Tema: *Bastilha da Tempestade*
6. **Ponte de Vesperia** *(Cidade congelada em espiral, neve)* — Boss: *Pontífice Valerius* — Tema: *Valsa da Lua Gélida*
7. **Cidadela de Caelora** *(Observatório de cristais estelares, 2 rotas cruzadas)* — Boss: *Selene, Rainha do Véu Lunar* (**Voadora**) — Tema: *Nocturno de Vidro-Estelar*
8. **Forja do Monte Brasa** *(Fortaleza vulcânica com magma, 2 pontes)* — Boss: *Serpente Malakor* — Tema: *Forja da Blasfêmia*
9. **Ruínas de Aethel-Vórtice** *(Templo suspenso na tempestade, 2 rotas)* — Boss: *Dragão Vaelorax* (**Voador**) — Tema: *Trono do Ciclone Eterno*
10. **Trono da Árvore-Pira** *(Santuário final de **10 ondas**, 2 rotas)* — Onda 5: *Solarius da Ordem Áurea* | Onda 10: *Soberano das Cinzas* — Tema: *Hino da Árvore-Pira*
11. **O Eclipse Primordial (Fase Extra XI)** *(Desbloqueada pós-Fase 10 • Runas Infinitas • Nv. 4 liberado)* — Boss: *Valkor, o Colosso do Eclipse* (**1.100.000 HP**) — Tema: *Réquiem do Eclipse*
12. **Corte dos Senhores (Modo Arena Boss Rush)** *(10 ondas contínuas com todos os Lordes da campanha e economia acelerada)* — Tema: *Corte dos Senhores*
- **Menu / Mapa:** *Crônicas de Velkar*

### 3.2. As 6 Torres e Ramificações
1. **Besta da Vigília** (`crossbow` — Tiro Rápido, Antiaéreo) → **A:** Chuva de Virotes / *Besta Repetidora de Kaelen* | **B:** Virotes de Sangue / *Juramento Carmesim*
2. **Morteiro da Chama** (`mortar` — Explosivo em Área) → **A:** Caldeira Vulcânica / *Forja do Sol Partido* | **B:** Estilhaços Abissais / *Bombarda dos Gigantes*
3. **Balista Caça-Dragões** (`ballista` — Sniper, Antiaéreo) → **A:** Lança do Sol / *Relâmpago de Aurelian* | **B:** Seta Perfurante de Alvor / *Lança da Lua Negra*
4. **Obelisco da Geada** (`frost` — Controle de Grupo, Antiaéreo) → **A:** Prisão de Gelo Eterno / *Lua Negra de Vesperia* | **B:** Selo da Gravidade / *Singularidade do Eclipse*
5. **Altar Arcano** (`arcane` — Dano Contínuo/Especial, Antiaéreo) → **A:** Raio do Dragão Antigo / *Tempestade de Vaelorax* | **B:** Flor da Podridão Escarlate / *Cálice de Sanguis*
6. **Santuário da Vigília** (`shrine` — Suporte/Economia/Quartel + Ponto de Vigília) → **A:** Catedral das Runas / *Trono da Grande Runa* | **B:** Sino dos Cavaleiros Espectrais / *Legião dos Cinza-Jurados*

### 3.3. Atalhos de Teclado
- `1–6`: selecionar torre | `Q W E R`: encantamentos | `U / I`: aprimorar torre (ou escolher Ramo A / B) | `P`: mover Ponto de Vigília (Santuário selecionado) | `T`: alternar prioridade de alvo | `Delete / Backspace`: vender torre | `Enter`: próxima onda | `Espaço`: pausar | `F`: velocidade (`1x/2x/3x`) | `M`: música | `Esc`: fechar modais/popover ou cancelar seleção/mira.

---

## 4. Convenções Técnicas ao Editar

- Manter compatibilidade total com abertura direta via `file://` (sem ES modules `import`/`export` nem `fetch` de arquivos locais; tudo sob `window.TD`).
- **Preservar IDs internos legados** (`boss_wolnir`, `boss_godrick`, `boss_sulyvahn`, `boss_rennala`, `boss_rykard`, `boss_placidusax`, `boss_radagon`, `boss_soul_of_cinder`, `estus_grace`, `erdtree`, `bonfire`) para manter compatibilidade com saves em `localStorage` e caminhos de PNGs em `assets/sprites/`.
- Novos visuais devem ser centralizados em `js/art.js`. Sprite sheets horizontais novos em `assets/sprites/sheets/<id>.png` são detectados automaticamente pela proporção largura/altura.
- Em `js/music.js`, o contexto Web Audio é compartilhado com `TD.audio.ctx` e desbloqueado na primeira interação do usuário.
