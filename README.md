<div align="center">

<img src="assets/icons/favicon.svg" alt="Brasão de Bastião das Cinzas" width="84" height="84" />

# BASTIÃO DAS CINZAS

### *Velkar • A Era do Sol Partido*

**Tower Defense 2.5D Dark Fantasy / Soulsborne feito 100% em HTML, CSS e JavaScript puro — zero dependências, zero servidor, pronto para rodar direto no navegador.**

[![HTML5](https://img.shields.io/badge/HTML5-Canvas%202.5D-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#arquitetura-do-projeto)
[![CSS3](https://img.shields.io/badge/CSS3-Responsivo%20%26%20Mobile-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#experiência-desktop--mobile)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111)](#arquitetura-do-projeto)
[![Web Audio](https://img.shields.io/badge/Web%20Audio%20API-13%20Trilhas%20Procedurais-8B5CF6?style=for-the-badge)](#áudio-e-trilha-sonora-procedural)
[![Zero Dependencies](https://img.shields.io/badge/Dependências-Zero%20(file%3A%2F%2F)-22C55E?style=for-the-badge)](#como-jogar)

<br />

<img src="assets/backgrounds/stage_10.png" alt="Trono da Árvore-Pira — Cenário 2.5D PBR de Bastião das Cinzas" width="88%" />

> *"Quando o Eclipse devora o céu, apenas a Pira e o ferro resistem."*

</div>

---

## Sobre o Jogo

**Bastião das Cinzas** é um jogo de estratégia *Tower Defense* ambientado no universo original de **Velkar**. Como um **Cinza-Jurado**, sua missão é proteger a **Pira de Vigília** contra hordas corrompidas e **12 Senhores Caídos**, atravessando dez províncias arruinadas até o **Trono da Árvore-Pira** — e além, rumo ao **Eclipse Primordial** e à **Corte dos Senhores**.

Todo o projeto foi construído em **HTML5 Canvas, CSS3 e JavaScript puro**, com renderização **2.5D com profundidade real (*Y-sorting*)**, cenários normal-mapped PBR, sprites animados quadro-a-quadro, **13 trilhas musicais medievais/dark fantasy sintetizadas em tempo real** via Web Audio API e salvamento persistente com exportação/importação de código.

---

## Principais Recursos

### Combate & Profundidade Tática
- **6 Categorias de Torres Evolutivas (`Nv. 1 → Nv. 2 → Ramo A ou B → Ascensão Nv. 4`):** cada bastilha possui dois caminhos de especialização distintos e uma forma ascendida.
- **4 Reações Elementais (Sinergias):** combine *Geada*, *Queimadura*, *Podridão Escarlate*, *Hemorragia* e *Raio Arcano* para ativar combos explosivos em combate.
- **12 Senhores Caídos (Bosses) com Habilidades Exclusivas:** cada chefe possui Fase II e habilidades periódicas únicas de **buff próprio** (armadura, escudo, velocidade, redução de dano) ou **debuff nas torres próximas** (queda de cadência, dano, alcance ou paralisia temporária).
- **Ponto de Vigília (Rally Point):** reposicione os *Cavaleiros Espectrais* do Santuário exatamente no ponto desejado da estrada (especialmente tático em mapas com duas rotas).
- **4 Encantamentos Ativos (`Q, W, E, R`):** começam selados em cada reino e são desbloqueados com Runas ganhas em batalha.
- **Prévia Detalhada da Próxima Onda & Inspeção de Inimigos:** clique em *Próxima Onda* para ver retratos, HP, rotas e alertas (*Voador*, *Furtivo*, *Blindado*, *Imune a Sangue*), ou clique em qualquer inimigo na arena para inspecionar seus atributos e aflições ao vivo.

### Progressão, Modos & Rejogabilidade
- **10 Províncias de Campanha:** mapas temáticos distintos (incluindo bifurcações e rotas cruzadas), culminando nas **10 ondas épicas** do *Trono da Árvore-Pira*.
- **Fase Extra XI — *O Eclipse Primordial*:** desbloqueada após vencer a Fase 10, com **Runas Infinitas**, torres Nv. 4 liberadas para compra contínua e duelo contra **Valkor, o Colosso do Eclipse** (`1.100.000 HP`, que esmaga torres próximas abrindo crateras fumegantes).
- **Modo Arena — *Corte dos Senhores* (Boss Rush):** enfrente todos os 10 Senhores Caídos da campanha em sequência contínua com economia acelerada entre cada duelo.
- **Modo Infinito (NG+):** continue jogando após vencer qualquer província com hordas e chefes escalonados indefinidamente e botão **Auto-Onda**.
- **Forja Persistente (30 Projetos):** cada evolução feita em batalha fica gravada; em partidas futuras, erga torres já evoluídas diretamente mediante taxa de forja (`+28% / +36% / +45%`).
- **Altar das Cinzas (6 Relíquias + 3 Juramentos de Desafio):** use suas *Estrelas de Vigília* para equipar até 2 Relíquias passivas e ative Juramentos opcionais (*+35% HP*, *1 Brasa*, *Sem Encantamentos*) para conquistar selos de maestria.
- **Salão de Feitos (18 Conquistas & Títulos Heráldicos):** desbloqueie conquistas com notificações ao vivo e equipe títulos cosméticos exibidos na tela inicial.
- **Crônicas & Lore de Velkar + Grimório/Bestiário + Relatório MVP:** livro completo de mitologia original em 4 abas, bestiário interativo e ranking de **Top 3 Bastilhas (MVP)** por dano causado ao fim de cada batalha.

### Experiência Desktop & Mobile
- **Totalmente Responsivo:** testado de `1920×1080` a `390×844` (retrato) e `844×390` (paisagem).
- **Dock Móvel com Abas & Setas (`‹ Arsenal | Encant. | Inspetor ›` + Recolher):** mantém a arena em tamanho máximo no celular, alternando automaticamente ao selecionar uma torre ou projeto na Forja.
- **Posicionamento por Toque com Prévia & Confirmação:** no celular, tocar e arrastar ajusta a prévia 2.5D da torre, encantamento ou Ponto de Vigília com validação visual antes de confirmar.
- **Dicas Guiadas na 1ª Partida:** 3 balões rápidos e dispensáveis na Fase 1 para novos jogadores.

---

## Arsenal de Torres & Ramificações

| Visual | Bastilha | Função | Ramo A (Nv. 3 → Nv. 4) | Ramo B (Nv. 3 → Nv. 4) |
| :---: | :--- | :--- | :--- | :--- |
| <img src="assets/sprites/towers/crossbow_A.png" width="54" alt="Besta da Vigília" /> | **Besta da Vigília** `1` | Tiro Rápido • Antiaéreo | *Chuva de Virotes* → **Besta Repetidora de Kaelen** | *Virotes de Sangue* → **Juramento Carmesim** *(Hemorragia)* |
| <img src="assets/sprites/towers/mortar_A.png" width="54" alt="Morteiro da Chama" /> | **Morteiro da Chama** `2` | Explosivo em Área | *Caldeira Vulcânica* → **Forja do Sol Partido** *(Lava / Queimadura)* | *Estilhaços Abissais* → **Bombarda dos Gigantes** *(Quebra de Armadura)* |
| <img src="assets/sprites/towers/ballista_A.png" width="54" alt="Balista Caça-Dragões" /> | **Balista Caça-Dragões** `3` | Sniper • Antiaéreo | *Lança do Sol* → **Relâmpago de Aurelian** *(Crítico / Anti-Lorde)* | *Seta Perfurante de Alvor* → **Lança da Lua Negra** *(Feixe Perfurante)* |
| <img src="assets/sprites/towers/frost_A.png" width="54" alt="Obelisco da Geada" /> | **Obelisco da Geada** `4` | Controle • Antiaéreo | *Prisão de Gelo Eterno* → **Lua Negra de Vesperia** *(Geada / Congelamento)* | *Selo da Gravidade* → **Singularidade do Eclipse** *(Recuo / Controle)* |
| <img src="assets/sprites/towers/arcane_A.png" width="54" alt="Altar Arcano" /> | **Altar Arcano** `5` | Especial • Antiaéreo | *Raio do Dragão Antigo* → **Tempestade de Vaelorax** *(Raio em Cadeia)* | *Flor da Podridão Escarlate* → **Cálice de Sanguis** *(Podridão Contagiosa)* |
| <img src="assets/sprites/towers/shrine_B.png" width="54" alt="Santuário da Vigília" /> | **Santuário da Vigília** `6` | Suporte • Economia • Quartel | *Catedral das Runas* → **Trono da Grande Runa** *(Aura + Runas)* | *Sino dos Cavaleiros Espectrais* → **Legião dos Cinza-Jurados** *(4 Cavaleiros + Ponto de Vigília)* |

---

## Reações Elementais (Sinergias)

Combinar torres de elementos complementares ativa reações especiais com dano bônus, efeitos visuais próprios e conquista dedicada (*Alquimista Elemental*):

| Reação | Combinação | Efeito em Combate |
| :--- | :--- | :--- |
| **Estilhaçar** | `Geada / Congelado` + `Balista` ou `Morteiro` | **+35% de dano súbito** e estilhaços de gelo em área (`r = 58`) atingindo inimigos próximos. |
| **Choque Térmico** | `Queimadura` + `Geada` *(em qualquer ordem)* | **Rompe 35% da armadura** por `6s` e dispara uma explosão instantânea de vapor escaldante. |
| **Sangue Corrupto** | `Podridão Escarlate` + `Hemorragia` | **+45% de acúmulo** de Hemorragia e **+25% de dano** na detonação de sangramento. |
| **Condutividade** | `Geada` + `Raio Arcano em Cadeia` | **+2 saltos extras** na cadeia elétrica, maior alcance de salto e **+25% de dano** em alvos gelados. |

---

## Galeria de Senhores Caídos

<div align="center">

| <img src="assets/sprites/portraits/boss_executioner.png" width="88" alt="O Carrasco da Vila" /> | <img src="assets/sprites/portraits/boss_godrick.png" width="88" alt="Aldric, o Enxertado" /> | <img src="assets/sprites/portraits/boss_sulyvahn.png" width="88" alt="Pontífice Valerius" /> | <img src="assets/sprites/portraits/boss_rennala.png" width="88" alt="Selene, Rainha do Véu Lunar" /> | <img src="assets/sprites/portraits/boss_placidusax.png" width="88" alt="Dragão Vaelorax" /> | <img src="assets/sprites/portraits/boss_soul_of_cinder.png" width="88" alt="Soberano das Cinzas" /> | <img src="assets/sprites/portraits/boss_abyss_titan.png" width="88" alt="Valkor, o Colosso do Eclipse" /> |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **O Carrasco** | **Aldric** | **Valerius** | **Selene** *(Voadora)* | **Vaelorax** *(Voador)* | **Soberano das Cinzas** | **Valkor** *(Fase XI)* |

</div>

---

## Controles & Atalhos

| Ação | Teclado (Desktop) | Celular / Toque |
| :--- | :--- | :--- |
| Selecionar Torre no Arsenal | `1` a `6` | Aba **Arsenal** → toque na torre |
| Posicionar Torre / Encantamento / Vigília | Clique esquerdo no mapa | Toque e **arraste** no mapa → **Confirmar** |
| Conjurar / Comprar Encantamentos | `Q` `W` `E` `R` | Aba **Encant.** → toque no ritual |
| Aprimorar Torre (ou escolher Ramo A / B) | `U` (Nv.2 / Ramo A / Nv.4) • `I` (Ramo B) | Toque na torre → aba **Aprimorar** |
| Mover Ponto de Vigília (Santuário) | `P` | Botão **Mover Ponto de Vigília** no Inspetor |
| Alternar Prioridade de Alvo | `T` | Botões *Primeiro / Forte / Último / Perto* |
| Vender Torre (reembolso de 75%) | `Delete` ou `Backspace` | Botão **Vender** no Inspetor |
| Invocar Próxima Onda / Bônus Antecipado | `Enter` | Botão **Invocar Onda** (ou **Auto**) |
| Velocidade (`1x / 2x / 3x`) • Pausa • Música | `F` • `Espaço` • `M` | Botões no HUD superior |
| Cancelar Seleção / Fechar Modais | `Esc` ou Clique Direito | Botão **Cancelar** / `×` |

---

## Áudio e Trilha Sonora Procedural

Sem arquivos `.mp3` pesados: toda a sonorização é sintetizada em tempo real via **Web Audio API**:
- **`js/audio/music.js`**: 13 composições originais medievais/dark fantasy com reverb de catedral procedural, instrumentos sintetizados (*alaúde, harpa, celesta, flauta, órgão, cordas, coro, trompas, sinos e tímpanos*) e **camada dinâmica de intensidade** quando um Senhor Caído entra na arena.
- **`js/audio/audio.js`**: efeitos sonoros de disparo, explosão, hemorragia, geada, upgrade, venda, vitória, derrota e entrada de chefe.
- **Opções de Áudio & Save:** sliders independentes de **Volume da Música** e **Volume dos Efeitos (SFX)**, toggles de *Textos Flutuantes*, *Screen Shake* e *Auto-Onda*, além de **Exportar / Importar Save** (`VELKAR1:...`).

---

## Como Jogar

### Opção 1 — Abrir Direto no Navegador (Recomendado)
Não há build, `npm install` nem servidor obrigatório:
1. Clone ou baixe o repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/bastiao-das-cinzas.git
   ```
2. Abra o arquivo `index.html` com um duplo clique em qualquer navegador moderno (Chrome, Edge, Firefox ou Safari).

### Opção 2 — Publicar no GitHub Pages (1 Clique)
1. Suba este repositório para o GitHub.
2. Acesse **Settings → Pages → Build and deployment**.
3. Selecione **Deploy from a branch**, escolha `main` e pasta `/ (root)`.
4. Seu jogo ficará acessível online em poucos segundos, inclusive para jogar no celular!

---

## Arquitetura do Projeto

Todos os módulos utilizam o namespace global `window.TD` e carregam em ordem determinística no `index.html` para garantir 100% de compatibilidade via `file://`:

```text
tower-defense/
├── index.html                  # Ponto de entrada na raiz (pronto para GitHub Pages)
├── README.md                   # Esta documentação
├── css/                        # Estilos modularizados por tela e responsabilidade
│   ├── base.css                # Tokens (:root), reset, ícones SVG, botões e scrollbar
│   ├── title.css               # Tela inicial Soulsborne e brasão de título
│   ├── stages.css              # Mapa dos Reinos, faixa do Altar, Eclipse XI & Boss Rush
│   ├── battle.css              # Arena, HUD, Boss Bar, ondas, Encantamentos, toque e tutorial
│   ├── sidebar.css             # Painel lateral (Arsenal, Forja Direta e Inspetor)
│   ├── modals.css              # Grimório, Lore, Guia, Altar, Opções, Feitos, MVP e Toast
│   └── responsive.css          # Breakpoints completos (desktop, tablet e Dock Móvel)
├── assets/
│   ├── icons/                  # Favicon SVG e PNG (Brasão da Pira de Vigília)
│   ├── backgrounds/            # 11 mapas 2.5D PBR normal-mapped (960×580)
│   └── sprites/
│       ├── portraits/          # 24 retratos (10 monstros, 12 bosses, 2 espectros)
│       ├── sheets/             # 24 sprite sheets animados quadro-a-quadro
│       ├── towers/             # 18 sprites 2.5D evolutivos (Base, Ramo A e Ramo B)
│       └── props/              # 15 props 3D PBR de cenário + Pira de Vigília
└── js/
    ├── audio/
    │   ├── audio.js            # Motor procedural de SFX (Web Audio API)
    │   └── music.js            # Sintetizador musical com 13 trilhas + intensidade de Boss
    ├── core/
    │   ├── storage.js          # Persistência localStorage + Export/Import (VELKAR1:)
    │   ├── engine.js           # Loop principal, física, reações elementais, Bosses e NG+
    │   └── ui.js               # Controlador de interface, Dock Móvel, Touch Confirm e modais
    ├── render/
    │   ├── icons.js            # Iconografia heráldica SVG inline
    │   ├── art.js              # Biblioteca visual 2.5D, sprite sheets e miniaturas
    │   └── renderer.js         # Renderizador Canvas 2.5D (Y-sorting, luz, clima, previews)
    └── data/
        ├── towers.js           # 6 torres, ramificações A/B, Ascensões Nv.4 e Forja
        ├── abilities.js        # 4 Encantamentos ativos (Q, W, E, R)
        ├── enemies.js          # 10 inimigos e 12 Bosses com habilidades exclusivas
        ├── stages.js           # 10 províncias + Fase Extra XI + Boss Rush (Corte dos Senhores)
        ├── meta.js             # 6 Relíquias, 3 Juramentos, 4 Reações e 18 Conquistas
        └── lore.js             # Crônicas de Velkar (mitologia autoral em 4 abas)
```

---

## Licença

Este projeto é distribuído sob a licença **MIT** — sinta-se livre para jogar, estudar, modificar e compartilhar mantendo os créditos.
