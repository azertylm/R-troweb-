export type JvConsole = 'PlayStation' | 'Nintendo 64' | 'PC' | 'Game Boy' | 'Dreamcast';

export interface JvReview {
  id: string;
  title: string;
  console: JvConsole;
  year: string;
  score: number;
  publisher: string;
  summary: string;
  verdict: string;
  subScores: { graphismes: number; jouabilite: number; duree: number; son: number };
}

export interface JvCheat {
  id: string;
  game: string;
  console: JvConsole;
  code: string;
  effect: string;
}

export interface JvForumReply {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface JvForumTopic {
  id: string;
  console: JvConsole;
  title: string;
  author: string;
  date: string;
  replies: JvForumReply[];
}

export const JV_CONSOLES: JvConsole[] = ['PlayStation', 'Nintendo 64', 'PC', 'Game Boy', 'Dreamcast'];

export const JV_REVIEWS: JvReview[] = [
  {
    id: 'ff7',
    title: 'Final Fantasy VII',
    console: 'PlayStation',
    year: '1997',
    score: 19,
    publisher: 'SquareSoft / Sony',
    summary:
      'Le RPG événement sur 3 CD qui a bouleversé toute une génération de joueurs : Cloud, Sephiroth, les cinématiques 3D et le système de matérias.',
    verdict:
      'Un monument incontournable de la PlayStation. Malgré une traduction française parfois fantaisiste, l’aventure et les musiques de Nobuo Uematsu sont inoubliables.',
    subScores: { graphismes: 18, jouabilite: 18, duree: 20, son: 20 },
  },
  {
    id: 'zelda-oot',
    title: 'The Legend of Zelda : Ocarina of Time',
    console: 'Nintendo 64',
    year: '1998',
    score: 20,
    publisher: 'Nintendo',
    summary:
      'Hyrule pour la première fois en 3D intégrale, la visée Z, Epona, le Temple de l’Eau et un voyage dans le temps magistral.',
    verdict:
      'La note parfaite : 20/20 ! Shigeru Miyamoto signe le plus grand jeu d’aventure jamais conçu sur console de salon.',
    subScores: { graphismes: 19, jouabilite: 20, duree: 20, son: 20 },
  },
  {
    id: 'mgs',
    title: 'Metal Gear Solid',
    console: 'PlayStation',
    year: '1999',
    score: 19,
    publisher: 'Konami',
    summary:
      'Infiltration cinématographique à Shadow Moses avec Solid Snake, doublage français culte et combat génial contre Psycho Mantis.',
    verdict:
      'Branchez votre manette sur le port 2 ! Une mise en scène digne d’Hollywood et une ambiance glaciale magistrale.',
    subScores: { graphismes: 19, jouabilite: 18, duree: 17, son: 20 },
  },
  {
    id: 'halflife',
    title: 'Half-Life',
    console: 'PC',
    year: '1998',
    score: 19,
    publisher: 'Valve / Sierra',
    summary:
      'Gordon Freeman et son pied-de-biche à Black Mesa. Fini les niveaux coupés par des textes : la narration se vit intégralement en vue subjective.',
    verdict:
      'La nouvelle référence du FPS sur PC (Pentium 233 + 3DFX Voodoo 2 conseillés). Les soldats ennemis ont une IA bluffante.',
    subScores: { graphismes: 19, jouabilite: 19, duree: 18, son: 19 },
  },
  {
    id: 'gta',
    title: 'Grand Theft Auto (GTA)',
    console: 'PC',
    year: '1998',
    score: 16,
    publisher: 'DMA Design / BMG',
    summary:
      'Liberté totale en vue de dessus dans Liberty City, San Andreas et Vice City : volez des voitures et répondez aux cabines téléphoniques.',
    verdict:
      'Un défouloir original et politiquement incorrect, même si la caméra en vue aérienne demande un petit temps d’adaptation.',
    subScores: { graphismes: 14, jouabilite: 16, duree: 17, son: 17 },
  },
  {
    id: 'sonic-adv',
    title: 'Sonic Adventure',
    console: 'Dreamcast',
    year: '1999',
    score: 18,
    publisher: 'Sega',
    summary:
      'La claque 128 bits du lancement Dreamcast ! L’orque qui poursuit Sonic sur le ponton reste gravée dans les mémoires.',
    verdict:
      'Fluide, coloré et spectaculaire : la Dreamcast prouve dès le premier jour qu’elle a une longueur d’avance technique.',
    subScores: { graphismes: 19, jouabilite: 17, duree: 17, son: 18 },
  },
  {
    id: 'pokemon-rb',
    title: 'Pokémon Version Rouge & Bleu',
    console: 'Game Boy',
    year: '1999',
    score: 18,
    publisher: 'Nintendo / Game Freak',
    summary:
      'Attrapez les 150 Pokémon à Kanto et échangez-les à la récré avec le câble Link Game Boy !',
    verdict:
      'Addictif au possible. Prévoyez un stock de piles LR6 pour votre Game Boy Pocket ou Color.',
    subScores: { graphismes: 15, jouabilite: 19, duree: 20, son: 17 },
  },
];

export const JV_ETAJV_CHEATS: JvCheat[] = [
  {
    id: 'ch-1',
    game: 'Tomb Raider II (Lara Croft)',
    console: 'PlayStation',
    code: '1 pas en avant, 1 pas en arrière, 3 tours sur soi-même + saut en arrière',
    effect: 'Débloque toutes les armes et munitions illimitées ! (Attention : saut en avant = niveau suivant).',
  },
  {
    id: 'ch-2',
    game: 'Grand Theft Auto (GTA)',
    console: 'PC',
    code: 'Tapez IAMTHELAW / GOURANGA / BUCKSKIN en nom de joueur',
    effect: 'GOURANGA active le mode triche ; IAMTHELAW supprime la police ; BUCKSKIN donne toutes les armes.',
  },
  {
    id: 'ch-3',
    game: 'Pokémon Rouge / Bleu',
    console: 'Game Boy',
    code: 'Parler au vieil homme de Jadielle puis surfer sur la côte Est de Cramois’Île',
    effect: 'Rencontre du bug légendaire MissingNo : multiplie par 128 le 6ème objet de votre sac (Master Ball / Super Bonbon) !',
  },
  {
    id: 'ch-4',
    game: 'Street Fighter II / Alpha 3',
    console: 'PlayStation',
    code: 'Hadouken : ↓ ↘ → + Poing | Shoryuken : → ↓ ↘ + Poing',
    effect: 'Combos cultes de Ryu et Ken. Pour jouer Akuma, restez 2 secondes sur Ryu, T.Hawk, Guile, Cammy puis Start.',
  },
  {
    id: 'ch-5',
    game: 'GoldenEye 007',
    console: 'Nintendo 64',
    code: 'Finir le niveau Facility en 00 Agent en moins de 2 min 05',
    effect: 'Débloque le mode Invincibilité dans le menu Cheat Options !',
  },
  {
    id: 'ch-6',
    game: 'Metal Gear Solid',
    console: 'PlayStation',
    code: 'Fréquence Codec de Meryl : 140.15 (au dos de la boîte du CD !)',
    effect: 'Permet de contacter Meryl et d’avancer dans la base de Shadow Moses.',
  },
];

export const INITIAL_JV_FORUM: JvForumTopic[] = [
  {
    id: 'top-1',
    console: 'PlayStation',
    title: '[AIDE] Comment battre l’Arme Émeraude dans FF7 sans la matéria Sous-Marin ?',
    author: 'Sephiroth_59',
    date: '19/11/1999',
    replies: [
      {
        id: 'r1',
        author: 'Cloud_Strife75',
        date: '19/11/1999',
        text: 'Il faut absolument morpher le Vaisseau Fantôme dans le réacteur sous-marin de Junon pour avoir le Guide, puis l’échanger au vieil homme de Kalm !',
      },
    ],
  },
  {
    id: 'top-2',
    console: 'Nintendo 64',
    title: 'Est-ce qu’on peut vraiment débloquer Luigi dans Super Mario 64 ?',
    author: 'N64_Power',
    date: '18/11/1999',
    replies: [
      {
        id: 'r2',
        author: 'Link_Hyrule',
        date: '18/11/1999',
        text: 'Mon cousin m’a dit qu’il fallait lire « L is real 2401 » sur la fontaine dans la cour des Boos et faire 120 étoiles sans mourir...',
      },
    ],
  },
  {
    id: 'top-3',
    console: 'Game Boy',
    title: 'Astuce Mew sous le camion près de l’Océane : vrai ou faux ?',
    author: 'Sacha_BourgPalette',
    date: '15/11/1999',
    replies: [
      {
        id: 'r3',
        author: 'ProfChen_99',
        date: '16/11/1999',
        text: 'J’ai essayé avec Force niveau 100 sur mon Mackogneur, le camion ne bouge pas d’un millimètre :( Mais la rumeur court dans toute la cour !',
      },
    ],
  },
  {
    id: 'top-4',
    console: 'Dreamcast',
    title: 'La Dreamcast vient de sortir : vous conseillez Sonic Adventure ou SoulCalibur ?',
    author: 'Sega_Forever',
    date: '12/11/1999',
    replies: [
      {
        id: 'r4',
        author: 'Dreamer_34',
        date: '12/11/1999',
        text: 'Les deux ! SoulCalibur est encore plus beau qu’en salle d’arcade, c’est incroyable.',
      },
    ],
  },
];
