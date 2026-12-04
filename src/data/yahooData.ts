export interface YahooDirectoryItem {
  id: string;
  name: string;
  count: number;
  subcategories: string[];
  featuredSites: {
    title: string;
    url: string;
    description: string;
    retroSlug?: string;
  }[];
}

export interface YahooDispatch {
  id: string;
  time: string;
  category: string;
  title: string;
  summary: string;
  body: string[];
  source: string;
}

export interface YahooQaAnswer {
  id: string;
  author: string;
  date: string;
  text: string;
  isBest?: boolean;
}

export interface YahooQaQuestion {
  id: string;
  category: string;
  author: string;
  date: string;
  title: string;
  detail: string;
  answers: YahooQaAnswer[];
}

export const YAHOO_DIRECTORY: YahooDirectoryItem[] = [
  {
    id: 'actualites',
    name: 'Actualités',
    count: 1428,
    subcategories: ['Dépêches AFP', 'Journaux', 'Météo', 'Télévision', 'An 2000'],
    featuredSites: [
      {
        title: 'Yahoo! Actualités — Spécial Éclipse 1999',
        url: 'http://fr.news.yahoo.com/eclipse99/',
        description: 'Cartes de visibilité en France, conseils lunettes certifiées CE et suivi heure par heure.',
      },
      {
        title: 'Le Monde Interactif (Archive 1999)',
        url: 'http://www.lemonde.fr/',
        description: 'Toute l’actualité politique, internationale et multimédia du quotidien de référence.',
        retroSlug: 'lequipe',
      },
    ],
  },
  {
    id: 'arts-culture',
    name: 'Arts & Culture',
    count: 2319,
    subcategories: ['Cinéma', 'Musique', 'Littérature', 'Bandes dessinées', 'Musées'],
    featuredSites: [
      {
        title: 'AlloCiné — Sorties de la semaine (Matrix, Star Wars)',
        url: 'http://www.allocine.fr/',
        description: 'Horaires des séances, bandes-annonces RealVideo et critiques des films de 1999.',
        retroSlug: 'allocine',
      },
      {
        title: 'Fnac.com — CD, Livres & Micro-informatique',
        url: 'http://www.fnac.com/',
        description: 'Classement des meilleures ventes de disques, romans et coffrets VHS/DVD.',
      },
    ],
  },
  {
    id: 'economie',
    name: 'Économie',
    count: 1845,
    subcategories: ['Bourse de Paris', 'Euro', 'Emploi', 'Entreprises', 'Consommation'],
    featuredSites: [
      {
        title: 'Passage à l’Euro — Convertisseur Francs / Euros',
        url: 'http://www.euro.gouv.fr/',
        description: '1 Euro = 6,55957 Francs. Préparez vos comptes pour le 1er janvier 2002.',
      },
      {
        title: 'Boursorama — Cotations CAC 40 en différé 15 min',
        url: 'http://www.boursorama.com/',
        description: 'Suivi des valeurs technologiques du Nouveau Marché et de France Télécom.',
      },
    ],
  },
  {
    id: 'informatique',
    name: 'Informatique & Internet',
    count: 3912,
    subcategories: ['Fournisseurs d’accès', 'Pages Perso', 'Logiciels Shareware', 'MP3 & Audio', 'Jeux PC'],
    featuredSites: [
      {
        title: 'Wanadoo — Portail France Télécom 56k',
        url: 'http://www.wanadoo.fr/',
        description: 'Accès Internet 56k, forfaits 20h et 50h, messagerie et assistance modem.',
        retroSlug: 'wanadoo',
      },
      {
        title: 'Télécharger.com — Sharewares Windows 95/98',
        url: 'http://www.telecharger.com/',
        description: 'WinZip 7.0, Winamp 2.10, ICQ 98b et Netscape Communicator 4.5 en téléchargement.',
        retroSlug: 'telecharger',
      },
    ],
  },
  {
    id: 'loisirs',
    name: 'Loisirs',
    count: 2764,
    subcategories: ['Jeux Vidéo', 'Voyages', 'Cuisine', 'Humour', 'Horoscope'],
    featuredSites: [
      {
        title: 'JeuxVideo.com — Astuces & Soluces PS1 / N64',
        url: 'http://www.jeuxvideo.com/',
        description: 'Tous les codes secrets de Final Fantasy VII, Metal Gear Solid et Zelda Ocarina of Time.',
        retroSlug: 'jeuxvideo',
      },
      {
        title: 'Page Perso MultiMania — Soluce FF7',
        url: 'http://www.multimania.fr/cloud77/ff7/',
        description: 'Guide complet des matérias, armes ultimes et élevage de chocobos dorés.',
        retroSlug: 'multimania-ff7',
      },
    ],
  },
  {
    id: 'sciences',
    name: 'Sciences',
    count: 982,
    subcategories: ['Astronomie', 'Biologie', 'Espace', 'Mathématiques', 'Écologie'],
    featuredSites: [
      {
        title: 'CNES — Station Mir et Ariane 5',
        url: 'http://www.cnes.fr/',
        description: 'Dossiers techniques sur les lancements européens de Kourou et l’observation de la Terre.',
      },
      {
        title: 'Cité des Sciences — Comprendre le Bug de l’An 2000',
        url: 'http://www.cite-sciences.fr/y2k/',
        description: 'Pourquoi certains ordinateurs confondent 2000 et 1900 sur deux chiffres.',
      },
    ],
  },
  {
    id: 'societe',
    name: 'Société',
    count: 1650,
    subcategories: ['Éducation', 'Associations', 'Vie pratique', 'Transports SNCF', 'Régions'],
    featuredSites: [
      {
        title: 'SNCF — Horaires TGV et réservations',
        url: 'http://www.sncf.fr/',
        description: 'Consultez les horaires des trains grandes lignes et vos réductions Carte 12-25.',
      },
      {
        title: 'PagesJaunes.fr — Annuaire de France Télécom',
        url: 'http://www.pagesjaunes.fr/',
        description: 'Trouvez un artisan, un médecin ou un numéro de téléphone partout en France.',
      },
    ],
  },
  {
    id: 'sports',
    name: 'Sports',
    count: 1514,
    subcategories: ['Football D1', 'Équipe de France', 'Tennis Roland-Garros', 'Formule 1', 'Cyclisme'],
    featuredSites: [
      {
        title: 'L’Équipe.fr — Champions du Monde 98 & D1',
        url: 'http://www.lequipe.fr/',
        description: 'Résultats en direct du championnat de France, Zidane à la Juve et Coupe de l’UEFA.',
        retroSlug: 'lequipe',
      },
      {
        title: 'Fédération Française de Football',
        url: 'http://www.fff.fr/',
        description: 'Calendrier des qualifications pour l’Euro 2000 et billetterie du Stade de France.',
      },
    ],
  },
];

export const YAHOO_DISPATCHES_1999: YahooDispatch[] = [
  {
    id: 'disp-eclipse',
    time: '11h42',
    category: 'France',
    title: 'Éclipse totale du 11 août 1999 : ruée sur les lunettes spéciales',
    summary: 'Des millions de Français se préparent à observer le dernier grand rendez-vous astronomique du millénaire.',
    source: 'Yahoo! Actualités / AFP — Août 1999',
    body: [
      'À quelques jours de l’éclipse totale de Soleil du 11 août 1999, les pharmacies, opticiens et marchands de journaux signalent une forte demande pour les lunettes de protection certifiées CE.',
      'La bande de totalité traversera le nord de la France de la Normandie jusqu’à l’Alsace en passant par Rouen, Amiens, Reims et Strasbourg. Les autorités rappellent de ne jamais regarder le Soleil avec de simples lunettes de soleil ou un film radiographique.',
    ],
  },
  {
    id: 'disp-y2k',
    time: '10h15',
    category: 'High-Tech',
    title: 'Bug de l’an 2000 : les banques et EDF rassurent les Français',
    summary: 'Des tests grandeur nature ont été menés avec succès pour éviter tout incident informatique au passage à minuit.',
    source: 'Yahoo! Multimédia — Novembre 1999',
    body: [
      'Les grands opérateurs français (EDF, SNCF, France Télécom et les réseaux bancaires) affirment être prêts à 99 % pour le passage au 1er janvier 2000.',
      'Pour les particuliers équipés d’un PC sous Windows 95 ou Windows 98, Microsoft propose une disquette gratuite de mise à jour disponible en kiosque dans les magazines informatiques.',
    ],
  },
  {
    id: 'disp-adsl',
    time: '09h30',
    category: 'Internet',
    title: 'Netissimo ADSL : l’Internet à 512 kbit/s arrive dans les grandes villes',
    summary: 'Fini la ligne téléphonique occupée ? France Télécom déploie ses premières offres haut débit.',
    source: 'Yahoo! Informatique — Octobre 1999',
    body: [
      'Après plusieurs mois d’expérimentation à Paris, Lille et Lyon, l’offre Netissimo promet des téléchargements presque dix fois plus rapides qu’un modem 56k, tout en laissant la ligne de téléphone libre.',
      'Reste le tarif : près de 450 Francs par mois tout compris, un budget encore réservé aux passionnés et aux petites entreprises.',
    ],
  },
  {
    id: 'disp-matrix',
    time: '08h50',
    category: 'Cinéma',
    title: 'Matrix dépasse les 4 millions d’entrées en France',
    summary: 'Le film des Wachowski révolutionne les effets spéciaux et relance la mode des lunettes noires.',
    source: 'Yahoo! Cinéma — Septembre 1999',
    body: [
      'Sorti en juin dans les salles françaises, Matrix continue de remplir les cinémas grâce à un bouche-à-oreille exceptionnel et à ses scènes de « bullet time » jamais vues auparavant.',
      'La sortie en DVD est d’ores et déjà annoncée comme le plus gros carton de fin d’année pour les premiers lecteurs de salon.',
    ],
  },
];

export const INITIAL_YAHOO_QA: YahooQaQuestion[] = [
  {
    id: 'qa-1',
    category: 'Informatique & Internet',
    author: 'Sebastien_59',
    date: '14/10/1999',
    title: 'Comment empêcher ma mère de décrocher le téléphone quand je suis sur Internet ?',
    detail: 'À chaque fois que je télécharge un MP3 de 4 Mo sur un serveur FTP (ça met 22 minutes), elle décroche dans la cuisine et ça coupe mon modem 56k. Une astuce ?',
    answers: [
      {
        id: 'a-1-1',
        author: 'TechnoMan99',
        date: '14/10/1999',
        isBest: true,
        text: 'Utilise GetRight ou Go!Zilla pour reprendre le téléchargement là où il s’est coupé ! Et colle un post-it fluo sur le combiné de la cuisine.',
      },
      {
        id: 'a-1-2',
        author: 'Celine_34',
        date: '15/10/1999',
        text: 'Moi je me connecte après 22h quand tout le monde dort, et j’étouffe le bruit du modem avec un coussin sur la tour.',
      },
    ],
  },
  {
    id: 'qa-2',
    category: 'Sciences & Bug 2000',
    author: 'Gilles_du_69',
    date: '12/10/1999',
    title: 'Est-ce que mon micro-ondes et ma montre Casio vont exploser le 1er janvier 2000 ?',
    detail: 'Mon voisin m’a dit de faire des réserves de pâtes et de débrancher le magnétoscope avant minuit le 31 décembre.',
    answers: [
      {
        id: 'a-2-1',
        author: 'ProfInfo_75',
        date: '12/10/1999',
        isBest: true,
        text: 'Rassure-toi, ton micro-ondes ne connaît pas l’année ! Seuls les vieux logiciels de comptabilité et quelques vieux BIOS 486 risquent d’afficher 1900.',
      },
    ],
  },
  {
    id: 'qa-3',
    category: 'Loisirs & Jeux Vidéo',
    author: 'Cloud_FF7',
    date: '09/10/1999',
    title: 'Combien de disquettes 3,5 pouces faut-il pour copier un CD de musique ?',
    detail: 'Je voudrais passer l’album de Daft Punk en MP3 à mon cousin qui n’a pas encore de graveur CD-R.',
    answers: [
      {
        id: 'a-3-1',
        author: 'WinZipPro',
        date: '10/10/1999',
        isBest: true,
        text: 'Un album en MP3 128 kbps fait environ 55 Mo, donc environ 39 disquettes de 1,44 Mo avec WinZip découpé. Bon courage si la disquette n°37 a une erreur de lecture !',
      },
    ],
  },
  {
    id: 'qa-4',
    category: 'Arts & Culture',
    author: 'Lola_Cine',
    date: '05/10/1999',
    title: 'Dans Matrix, pourquoi Néo ne prend-il pas simplement les deux pilules en même temps ?',
    detail: 'J’ai vu le film trois fois au Gaumont et je me demande encore ce qui se passerait s’il avalait la bleue et la rouge avec un verre d’eau.',
    answers: [
      {
        id: 'a-4-1',
        author: 'Morpheus_FR',
        date: '05/10/1999',
        isBest: true,
        text: 'Il ferait un écran bleu Windows 98 directement dans la Matrice et devrait appuyer sur Ctrl+Alt+Suppr.',
      },
    ],
  },
  {
    id: 'qa-5',
    category: 'Vie pratique',
    author: 'Pascale_Lille',
    date: '02/10/1999',
    title: 'Quel est le meilleur forfait Internet gratuit ou pas cher en 1999 ?',
    detail: 'J’hésite entre Libertysurf, Free, Club-Internet et le CD AOL 50 heures offertes que j’ai reçu dans Télé 7 Jours.',
    answers: [
      {
        id: 'a-5-1',
        author: 'Surf56k',
        date: '03/10/1999',
        text: 'Attention avec Free et Libertysurf : l’abonnement est gratuit mais la communication locale France Télécom coûte toujours 14 centimes la minute !',
      },
    ],
  },
];
