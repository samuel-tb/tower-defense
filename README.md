# Bastião das Cinzas

Jogo de Tower Defense com temática dark fantasy feito em HTML, CSS e JavaScript puro, sem dependências externas ou etapa de build.

**Jogar no navegador:** https://samuel-tb.github.io/tower-defense/

[![Cenário do Trono da Árvore-Pira](assets/backgrounds/stage_10.png)](https://samuel-tb.github.io/tower-defense/)

## Como rodar

Dá para jogar direto pelo [GitHub Pages](https://samuel-tb.github.io/tower-defense/) (desktop ou celular) ou rodar localmente:

```bash
git clone https://github.com/samuel-tb/tower-defense.git
```

Depois é só abrir o `index.html` no navegador.

## O que tem no jogo

- **Campanha com 10 fases** com mapas de rota única, bifurcada e cruzada, cada um com um chefe próprio.
- **Modos extras:** Fase XI (*O Eclipse Primordial*, liberada após zerar a campanha), *Corte dos Senhores* (Boss Rush com os chefes em sequência) e modo infinito (NG+) em qualquer mapa já vencido.
- **6 tipos de torres** com dois caminhos de evolução (Ramo A e Ramo B) e forma ascendida no nível 4.
- **Forja persistente:** evoluções feitas em batalha ficam desbloqueadas para erguer torres já evoluídas em partidas futuras.
- **4 encantamentos ativos** desbloqueados com runas durante a partida (`Q`, `W`, `E`, `R`).
- **Altar das Cinzas:** relíquias passivas desbloqueadas com estrelas de campanha e 3 juramentos opcionais para aumentar a dificuldade.
- **Áudio sintetizado no navegador:** trilha sonora (13 músicas) e efeitos sonoros gerados via Web Audio API, com controle de volume separado nas opções.
- **Save local com exportação/importação:** progresso salvo no `localStorage`, com opção de copiar e colar o código do save.
- **Suporte a celular:** layout adaptado para retrato e paisagem, painel inferior em abas e posicionamento por toque com prévia antes de confirmar.

## Torres

| | Torre | Papel | Ramo A (Nv. 3 / Nv. 4) | Ramo B (Nv. 3 / Nv. 4) |
| --- | --- | --- | --- | --- |
| <img src="assets/sprites/towers/crossbow_A.png" alt="Besta da Vigília" width="56"> | Besta da Vigília (`1`) | Tiro rápido, antiaéreo | Chuva de Virotes / Besta Repetidora de Kaelen | Virotes de Sangue / Juramento Carmesim |
| <img src="assets/sprites/towers/mortar_A.png" alt="Morteiro da Chama" width="56"> | Morteiro da Chama (`2`) | Dano em área | Caldeira Vulcânica / Forja do Sol Partido | Estilhaços Abissais / Bombarda dos Gigantes |
| <img src="assets/sprites/towers/ballista_A.png" alt="Balista Caça-Dragões" width="56"> | Balista Caça-Dragões (`3`) | Longo alcance, antiaéreo | Lança do Sol / Relâmpago de Aurelian | Seta Perfurante de Alvor / Lança da Lua Negra |
| <img src="assets/sprites/towers/frost_A.png" alt="Obelisco da Geada" width="56"> | Obelisco da Geada (`4`) | Controle, antiaéreo | Prisão de Gelo Eterno / Lua Negra de Vesperia | Selo da Gravidade / Singularidade do Eclipse |
| <img src="assets/sprites/towers/arcane_A.png" alt="Altar Arcano" width="56"> | Altar Arcano (`5`) | Mágico, antiaéreo | Raio do Dragão Antigo / Tempestade de Vaelorax | Flor da Podridão Escarlate / Cálice de Sanguis |
| <img src="assets/sprites/towers/shrine_B.png" alt="Santuário da Vigília" width="56"> | Santuário da Vigília (`6`) | Suporte, economia, quartel | Catedral das Runas / Trono da Grande Runa | Sino dos Cavaleiros Espectrais / Legião dos Cinza-Jurados |

## Reações elementais

Misturar certos tipos de dano e efeitos ativa combos adicionais:

| Reação | Combinação | Efeito |
| --- | --- | --- |
| Estilhaçar | Geada ou congelamento + Balista ou Morteiro | +35% de dano e estilhaços em área |
| Choque Térmico | Queimadura + Geada | Reduz 35% da armadura por 6s + dano de vapor |
| Sangue Corrupto | Podridão Escarlate + Hemorragia | +45% de acúmulo e +25% de dano na hemorragia |
| Condutividade | Geada + Raio em cadeia | +2 saltos extras e +25% de dano elétrico |

## Alguns chefes

| <img src="assets/sprites/portraits/boss_executioner.png" alt="O Carrasco" width="90"> | <img src="assets/sprites/portraits/boss_godrick.png" alt="Aldric" width="90"> | <img src="assets/sprites/portraits/boss_sulyvahn.png" alt="Valerius" width="90"> | <img src="assets/sprites/portraits/boss_rennala.png" alt="Selene" width="90"> | <img src="assets/sprites/portraits/boss_placidusax.png" alt="Vaelorax" width="90"> | <img src="assets/sprites/portraits/boss_soul_of_cinder.png" alt="Soberano das Cinzas" width="90"> | <img src="assets/sprites/portraits/boss_abyss_titan.png" alt="Valkor" width="90"> |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| O Carrasco | Aldric | Valerius | Selene | Vaelorax | Soberano das Cinzas | Valkor |

## Controles

| Ação | Teclado | Touch |
| --- | --- | --- |
| Selecionar torre | `1` a `6` | Aba Arsenal |
| Construir / lançar encantamento | Clique esquerdo | Arrastar no mapa e confirmar |
| Encantamentos | `Q` `W` `E` `R` | Aba Encant. |
| Aprimorar torre | `U` (ou Ramo A) / `I` (Ramo B) | Selecionar torre -> Aprimorar |
| Mover Ponto de Vigília (Santuário) | `P` | Botão no inspetor |
| Prioridade de alvo | `T` | Botões no inspetor |
| Vender torre | `Delete` / `Backspace` | Botão Vender |
| Próxima onda | `Enter` | Botão Invocar Onda / Auto |
| Velocidade / Pausa / Música | `F` / `Espaço` / `M` | Botões do HUD |
| Cancelar / fechar | `Esc` ou clique direito | Botão Cancelar / `×` |

## Estrutura

```text
tower-defense/
├── index.html
├── css/            # Estilos divididos por tela e responsividade
├── assets/
│   ├── icons/
│   ├── backgrounds/
│   └── sprites/    # portraits, sheets, towers e props
└── js/
    ├── audio/      # SFX e trilhas sintetizadas (Web Audio API)
    ├── core/       # engine.js, ui.js e storage.js
    ├── render/     # Canvas 2.5D, sprites e ícones SVG
    └── data/       # Dados de torres, inimigos, fases, encantamentos, meta e lore
```
