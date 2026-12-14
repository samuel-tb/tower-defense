/* ==========================================================================
   data/lore.js — Crônicas de Velkar (Mitologia Original de Bastião das Cinzas)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  TD.LORE = {
    epigraph:
      '«Quando o Sol de Latão se partiu, não foi a escuridão que herdou o mundo — foram os que se recusaram a deixar as cinzas esfriarem.»',
    epigraphSource: '— Inscrição na Pedra do Primeiro Juramento',

    /* ==================== ABA 1: A ERA DAS CINZAS (PRÓLOGO) ==================== */
    chronicles: [
      {
        numeral: 'I',
        title: 'A Árvore-Pira e o Sol de Latão',
        era: 'Primeira Vigília',
        quote: '«Das raízes de ferro bebeu-se fogo; da copa dourada colheu-se o século.»',
        paragraphs: [
          'Antes que as estradas se afogassem em lama e sal, o reino de Velkar estendia-se por dez províncias unidas pelo calor da Árvore-Pira. Seu tronco não era de madeira, mas de basalto vivo percorrido por veias incandescentes, e de cada ramo caiam folhas de brasa lenta que jamais consumiam a terra.',
          'Em cada província, os antigos reis acenderam uma Pira de Vigília — uma pequena chama retirada do coração da Árvore. Enquanto as dez Piras ardessem em compasso, o inverno recuava das fronteiras, os mortos repousavam em seus túmulos e o Sol de Latão permanecia íntegro sobre a cúpula do Trono.'
        ]
      },
      {
        numeral: 'II',
        title: 'A Noite da Fenda e o Eclipse Primordial',
        era: 'A Queda',
        quote: '«Não houve trovão quando o céu rasgou. Apenas o som de mil sinos tocando sem sineiro.»',
        paragraphs: [
          'No sétimo século do reinado, uma sombra sem rosto sobrepôs-se ao disco solar e recusou-se a passar. Os astrólogos de Caelora chamaram o fenômeno de O Eclipse Primordial: não uma lua diante do sol, mas uma boca aberta no firmamento.',
          'Da fenda desceu Valkor, o Colosso do Eclipse — uma armadura viva forjada em silêncio e ferro morto, capaz de estilhaçar muralhas com um único passo. Onde sua sombra tocava, as Piras perdiam a cor e os vivos esqueciam o próprio nome, erguendo-se outra vez como Vazios Errantes.'
        ]
      },
      {
        numeral: 'III',
        title: 'O Sacrifício de Aurelian',
        era: 'O Selo',
        quote: '«Acorrentai o céu com meu ferro, e que minhas cinzas segurem a porta.»',
        paragraphs: [
          'Para impedir que Velkar fosse apagado da memória, o rei-ferreiro Aurelian marchou sozinho até os degraus da Árvore-Pira. Na bigorna real, derreteu a coroa das dez províncias e a própria espada espiralada, fundindo seu corpo ao Trono para cravar correntes de ouro vivo ao redor de Valkor.',
          'O Colosso foi selado além do véu do horizonte, mas o preço rachou a Ordem. A cinza fria do Eclipse infiltrou-se pelas frestas do selo, corrompendo lentamente os guardiões, clérigos e senhores que haviam jurado proteger as províncias. Um por um, seus domínios tornaram-se fortalezas fechadas para o resto do mundo.'
        ]
      },
      {
        numeral: 'IV',
        title: 'O Último Cinza-Jurado',
        era: 'Vigília Presente',
        quote: '«Ergue a torre. Sustenta a chama. Mesmo que ninguém se lembre de teu nome.»',
        paragraphs: [
          'Entre as cinzas da Vila dos Esquecidos, um último Cinza-Jurado desperta ao som distante da Pira agonizante. Os Cinza-Jurados nunca foram conquistadores nem santos: eram engenheiros de cerco, fundidores e vigias encarregados de erguer bastilhas de defesa ao redor do fogo sagrado quando os exércitos falhavam.',
          'Sua jornada atravessa dez reinos arruinados até o Trono da Árvore-Pira. A cada Pira reacendida, a bigorna da Forja recorda antigos projetos perdidos — e quando os dez selos forem finalmente restaurados, a porta do Eclipse Primordial se abrirá para o acerto de contas que Aurelian apenas adiou.'
        ]
      }
    ],

    /* ==================== ABA 2: OS DEZ REINOS (+ FASE XI) ==================== */
    realms: [
      {
        stageId: 1,
        roman: 'I',
        name: 'Vila dos Esquecidos',
        epithet: 'A Fronteira Submersa',
        inscription: '«Aqui cessaram os carros de trigo; aqui começou a vigília.»',
        text: 'Antigo entreposto de lenhadores e ferreiros na margem sul de Velkar. Quando a chuva cinzenta caiu pela primeira vez, os moradores trancaram as portas esperando o amanhecer que nunca veio. Hoje, apenas o sino enferrujado da capela e o machado do Carrasco ecoam na estrada de barro.'
      },
      {
        stageId: 2,
        roman: 'II',
        name: 'Floresta dos Sussurros',
        epithet: 'O Bosque das Raízes Partidas',
        inscription: '«Não respondas às vozes entre os troncos; elas ainda vestem rostos conhecidos.»',
        text: 'Antes um santuário de caçadores juramentados à Pira, o bosque bebeu os esporos que escorreram da serra após o Eclipse. Suas árvores entrelaçaram-se sobre as antigas estradas reais, sufocando viajantes e despertando o Ente que outrora guardava a clareira.'
      },
      {
        stageId: 3,
        roman: 'III',
        name: 'Pântano da Podridão',
        epithet: 'O Brejo Escarlate',
        inscription: '«A água guarda tudo o que o fogo não conseguiu purificar.»',
        text: 'Sob estas passarelas apodrecidas repousam os restos das caravanas que tentaram fugir para o norte durante a Grande Fome. O miasma escarlate que borbulha das lagoas dissolve tanto o aço quanto a memória, alimentando a corte grotesca do Lorde Sanguessuga.'
      },
      {
        stageId: 4,
        roman: 'IV',
        name: 'Catacumbas de Ossária',
        epithet: 'Cripta das Três Coroas',
        inscription: '«Os reis de Velkar não morrem — apenas aguardam no escuro que alguém apague a vela.»',
        text: 'Escavadas sob a colina de calcário, as galerias de Ossária guardam os sarcófagos das primeiras dinastias. Para evitar que o Abismo engolisse seu túmulo, o Alto Lorde Morvath profanou os relicários de seus antepassados e transformou a cripta inteira em um labirinto de ossos despertos.'
      },
      {
        stageId: 5,
        roman: 'V',
        name: 'Muralhas de Vento-Férreo',
        epithet: 'A Bastilha do Leste',
        inscription: '«Nenhum exército tomou estas ameias. Foi o orgulho que abriu os portões por dentro.»',
        text: 'A maior fortaleza militar de Velkar, projetada para deter cercos de três meses com seus portões duplos convergentes. Após a queda do Sol de Latão, Duque Aldric fechou a cidadela e entregou-se a cirurgias profanas nos salões altos, costurando em si mesmo a força dos cavaleiros que mandava executar.'
      },
      {
        stageId: 6,
        roman: 'VI',
        name: 'Ponte de Vesperia',
        epithet: 'A Cidade Sob a Lua Parada',
        inscription: '«O sino de prata bate meia-noite há trezentos invernos.»',
        text: 'Erguida sobre arcos brancos sobre o vale gelado, Vesperia foi o berço dos cantores e escribas do reino. Quando o Pontífice Valerius tomou a catedral, extinguiu os braseiros públicos para que apenas a luz fria da Lua Pálida reinasse sobre as avenidas em espiral.'
      },
      {
        stageId: 7,
        roman: 'VII',
        name: 'Cidadela de Caelora',
        epithet: 'Observatório do Vidro-Estelar',
        inscription: '«Medimos os céus com régua e cristal — e os céus olharam de volta.»',
        text: 'Fundada pelos sábios que aprenderam a canalizar a luz das estrelas em cristais azuis. Depois que o Eclipse rasgou o firmamento, a Rainha Selene selou as bibliotecas e transformou os pátios cruzados da academia em um espelho perpétuo para a Lua que ela tenta reconstruir.'
      },
      {
        stageId: 8,
        roman: 'VIII',
        name: 'Forja do Monte Brasa',
        epithet: 'O Cráter da Heresia',
        inscription: '«Se o Sol nos abandonou, então que o fogo de baixo devore o trono.»',
        text: 'Nas entranhas vulcânicas do Monte Brasa eram forjadas as lanças e morteiros das legiões imperiais. O inquisidor Malakor declarou guerra à própria Árvore-Pira e ofereceu sua carne à Serpente antiga que dormia sob o magma, transformando a forja em um altar de blasfêmia.'
      },
      {
        stageId: 9,
        roman: 'IX',
        name: 'Ruínas de Aethel-Vórtice',
        epithet: 'Santuário Fora do Tempo',
        inscription: '«Acima das nuvens, o ontem ainda não caiu e o amanhã ainda não nasceu.»',
        text: 'Restos suspensos da capital primordial dos dragões antigos, mantidos no ar por um ciclone imóvel desde antes da fundação de Velkar. Lá, entre colunas partidas, o Dragão Vaelorax aguarda imóvel no olho da tempestade pelo retorno de uma era esquecida.'
      },
      {
        stageId: 10,
        roman: 'X',
        name: 'Trono da Árvore-Pira',
        epithet: 'O Coração de Velkar',
        inscription: '«Sob as pétalas de ouro, dois guardiões defendem o que resta da chama: a lei imóvel e a cinza que se recusa a morrer.»',
        text: 'O santuário mais alto do reino, onde a Árvore-Pira derrama suas últimas folhas incandescentes. Solarius guarda os degraus com o martelo da Ordem Áurea; além dele, junto ao braseiro original, espera o Soberano das Cinzas — o amálgama de todos os Cinza-Jurados que venceram o caminho antes de você.'
      },
      {
        stageId: 11,
        roman: 'XI',
        name: 'O Eclipse Primordial',
        epithet: 'Além do Selo de Aurelian',
        inscription: '«Não há muralha que dure para sempre. Há apenas mãos dispostas a reconstruí-la.»',
        text: 'Quando a décima Pira reacende, o véu acima do Trono se abre para o Crisol do Eclipse — um plano de basalto partido onde as correntes de Aurelian finalmente cedem. Ali, as Runas fluem sem limite e cada bastilha atinge sua forma derradeira para enfrentar Valkor antes que ele devore o mundo inteiro.'
      }
    ],

    /* ==================== ABA 3: SENHORES CAÍDOS (12 BOSSES) ==================== */
    lords: [
      {
        bossId: 'boss_executioner',
        origin: 'Antigo carrasco da estrada sul',
        quote: '«A sentença foi lida antes de o sino silenciar.»',
        lore: 'Quando os juízes da Vila dos Esquecidos fugiram do primeiro nevoeiro, o carrasco permaneceu no cadafalso cumprindo o último edito real. Mesmo depois de perder a fala e o rosto sob o capuz ensanguentado, jamais largou o machado — confundindo qualquer chama acesa com traição.'
      },
      {
        bossId: 'boss_ent',
        origin: 'Árvore-Sentinela da Clareira Antiga',
        quote: '«As raízes lembram de cada passo que pisou o musgo.»',
        lore: 'Plantado na fundação de Velkar para marcar o pacto entre os homens e a mata, o Ente absorveu séculos de seiva corrompida após o Eclipse. Suas raízes agora brotam do chão para estrangular torres de cerco e despertar feras famintas sob a copa doente.'
      },
      {
        bossId: 'boss_leech',
        origin: 'Coletor-Mor do Brejo Escarlate',
        quote: '«Tudo o que apodrece volta ao lodo… e tudo o que volta me pertence.»',
        lore: 'Outrora um nobre que cobrava pedágio nas passarelas do pântano, recusou-se a abandonar seus cofres quando a peste chegou. Bebeu do caldo escarlate para sobreviver à fome e inchou em uma abominação cuja névoa corrói o bronze e alimenta os mortos ao redor.'
      },
      {
        bossId: 'boss_wolnir',
        origin: 'Rei-Fundador das Três Dinastias',
        quote: '«Nenhuma coroa desce ao túmulo sem levar o reino junto.»',
        lore: 'Morvath conquistou três principados e fundiu suas coroas em braceletes sagrados que o mantinham acima do Abismo. Na escuridão de Ossária, seu corpo desfez-se em osso puro — imune ao sangramento dos vivos — enquanto sua mortalha cega qualquer vigia que ouse mirá-lo.'
      },
      {
        bossId: 'boss_godrick',
        origin: 'Duque-Regente de Vento-Férreo',
        quote: '«Testemunhai o sangue dos antigos correndo sob minhas costuras!»',
        lore: 'Herdeiro distante de uma casa caída em desgraça, Aldric temia ser esquecido pela história. Nos porões de Vento-Férreo, enxertou em si os braços de campeões abatidos e, em desespero final, a cabeça de um draco morto no pátio da cidadela.'
      },
      {
        bossId: 'boss_sulyvahn',
        origin: 'Sumo-Inquisidor de Vesperia',
        quote: '«Sob a Lua Pálida, até o fogo aprende a tremer.»',
        lore: 'Nascido nas sombras do vale gelado, Valerius subiu na hierarquia clerical até usurpar o trono da catedral. Empunha duas espadas juramentadas — uma embebida em geada lunar, outra em cinza profana — com as quais paralisa a cadência das muralhas inimigas.'
      },
      {
        bossId: 'boss_rennala',
        origin: 'Matriarca dos Astrólogos de Caelora',
        quote: '«Olhai para o alto: ainda há uma lua que não se partiu.»',
        lore: 'A mais sábia dentre as mestras do Vidro-Estelar perdeu o juízo na noite em que o Eclipse engoliu suas constelações. Suspensa sobre um globo de luz fria, Selene tece barreiras lunares intransponíveis e chama gárgulas de pedra para defender seu céu ilusório.'
      },
      {
        bossId: 'boss_rykard',
        origin: 'Inquisidor-Mor do Monte Brasa',
        quote: '«Que as cinzas devorem a Ordem — juntos seremos eternos!»',
        lore: 'Convencido de que o sacrifício de Aurelian havia condenado o mundo a uma agonia sem fim, Malakor lançou-se voluntariamente às presas da Serpente do vulcão. Fundidos em um só corpo colossal, ambos irradiam um calor blasfemo que derrete os mecanismos das bastilhas.'
      },
      {
        bossId: 'boss_placidusax',
        origin: 'Primeiro Soberano dos Céus Antigos',
        quote: '«O tempo se dobrou sob minhas asas antes mesmo de erguerdes a primeira pedra.»',
        lore: 'Antes da Árvore-Pira existir, os dragões de duas cabeças reinavam sobre as tempestades. Vaelorax perdeu três de suas antigas cabeças em eras esquecidas, mas ainda rasga o céu de Aethel-Vórtice com relâmpagos carmesins capazes de silenciar bastilhas inteiras.'
      },
      {
        bossId: 'boss_radagon',
        origin: 'Executor da Ordem Áurea',
        quote: '«O que foi forjado em ouro não será desfeito por cinzas errantes.»',
        lore: 'Esculpido na própria pedra viva da Árvore-Pira para sustentar o selo quando Aurelian tombou, Solarius não sente dor nem dúvida. Com seu martelo rúnico, purifica qualquer maldição que o atinja e convoca os Cavaleiros do Crisol Antigo para defender o penúltimo degrau do Trono.'
      },
      {
        bossId: 'boss_soul_of_cinder',
        origin: 'Amálgama de Todos os Cinza-Jurados Anteriores',
        quote: '«Quantos já subiram estes degraus carregando a mesma brasa?»',
        lore: 'Ninguém que reacende a Árvore-Pira parte ileso. O Soberano das Cinzas não é um único rei, mas a soma silenciosa de Aurelian e de cada Cinza-Jurado que se ofereceu à chama ao longo dos séculos — testando se o último vigia é digno de sustentar o selo do Eclipse.'
      },
      {
        bossId: 'boss_abyss_titan',
        origin: 'O Devorador de Bastilhas — Arauto do Eclipse',
        quote: '«Fogo é apenas um instante. O silêncio é eterno.»',
        lore: 'Valkor não pertence a Velkar nem à Ordem Áurea. Ele é a armadura vazia que atravessou a Fenda na Noite do Eclipse para apagar todas as piras do mundo. Sua marcha lenta ignora muralhas inteiras: cada golpe reduz torres lendárias a crateras fumegantes, exigindo reconstrução incessante até que sua carapaça finalmente se parta.'
      }
    ],

    /* ==================== ABA 4: ORDENS & RITUAIS ==================== */
    orders: [
      {
        icon: 'swords',
        name: 'Ordem da Besta da Vigília',
        tag: 'Sentinelas de Fronteira',
        text: 'Os primeiros vigias das estradas reais. Preferem o aço leve e virotes contínuos capazes de abater tanto matilhas quanto gárgulas nos céus. Seus mestres dividiram-se entre a cadência implacável de Kaelen e o Juramento Carmesim, cujas setas bebem o sangue de gigantes.'
      },
      {
        icon: 'flame',
        name: 'Fundidores do Morteiro da Chama',
        tag: 'Artilharia do Monte Brasa',
        text: 'Antes da heresia de Malakor, os fundidores do vulcão moldavam canhões de brasa para romper cercos. Seus herdeiros ainda dominam duas artes proibidas: abrir poças de magma vivo sobre a estrada ou fragmentar bombas abissais que racham as armaduras mais pesadas.'
      },
      {
        icon: 'shield',
        name: 'Caçadores de Dragões de Alvor',
        tag: 'Torres Altas',
        text: 'Ordem nascida durante as guerras contra Aethel-Vórtice. Suas balistas lançam vigas de ferro solar capazes de atravessar escamas ancestrais ou perfurar fileiras inteiras em linha reta sob a bênção da Lua Negra.'
      },
      {
        icon: 'frost',
        name: 'Escribas do Obelisco da Geada',
        tag: 'Sábios de Vesperia e Caelora',
        text: 'Monólitos esculpidos em gelo perpétuo e cristal estelar. Não buscam matar com um só golpe, mas congelar o passo do inimigo, revelar assassinos ocultos na névoa e dobrar a própria gravidade ao redor das Piras.'
      },
      {
        icon: 'rot',
        name: 'Círculo do Altar Arcano',
        tag: 'Estudiosos do Abismo',
        text: 'Quando a armadura inimiga zomba do ferro comum, os arcanistas recorrem às forças que corromperam o próprio reino: relâmpagos roubados dos dragões antigos ou o cultivo da Flor da Podridão, que sufoca qualquer cura profana.'
      },
      {
        icon: 'crown',
        name: 'Guardiões do Santuário da Vigília',
        tag: 'Clero da Pira',
        text: 'Os mais próximos da chama original. Suas capelas destilam Runas da batalha, inspiram as torres vizinhas e tocam o sino que desperta espíritos de Cinza-Jurados caídos para formar uma última barreira de escudos na estrada.'
      }
    ],

    rituals: [
      {
        icon: 'anvil',
        name: 'O Segredo da Forja Persistente',
        tag: 'Memória do Ferro',
        text: 'Dizem os Cinza-Jurados que o metal nunca esquece o martelo que o moldou. Sempre que uma bastilha alcança um novo grau de ascensão em batalha, seu projeto permanece gravado na bigorna da Ordem — permitindo erguê-la já forjada nos reinos seguintes mediante tributo adicional de Runas.'
      },
      {
        icon: 'sigil',
        name: 'Os Quatro Juramentos Selados (Q W E R)',
        tag: 'Rituais de Emergência',
        text: 'Queda de Estrelas Negras, Inverno de Vesperia, Juramento da Pira e Cálice de Brasas são ritos antigos demais para serem mantidos acesos entre viagens. Em cada província, o Cinza-Jurado precisa derramar Runas recém-colhidas para romper seus selos e invocá-los em momentos decisivos.'
      }
    ]
  };
})(window);
