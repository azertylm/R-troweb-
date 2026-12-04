export interface VoilaDirectoryCategory {
  id: string;
  name: string;
  count: string;
  description: string;
  links: { label: string; slug: string }[];
}

export interface VoilaCityWeather {
  city: string;
  tempMin: number;
  tempMax: number;
  condition: 'sun' | 'cloud-sun' | 'rain' | 'cloud';
  summary: string;
  wind: string;
}

export interface VoilaHoroscopeSign {
  id: string;
  name: string;
  dates: string;
  symbol: string;
  amour: string;
  travail: string;
  chance: string;
}

export interface VoilaTvShow {
  channel: string;
  channelBg: string;
  time: string;
  title: string;
  genre: string;
  summary: string;
}

export const VOILA_DIRECTORY: VoilaDirectoryCategory[] = [
  {
    id: 'info',
    name: 'Informatique & Internet',
    count: '12 450 sites',
    description: 'Fournisseurs 56k, astuces Windows 98, cartes 3dfx et téléchargements.',
    links: [
      { label: 'Wanadoo Portail', slug: 'wanadoo' },
      { label: 'Hardware.fr 1999', slug: 'hardware-fr-1999' },
      { label: 'Astuces Windows 98', slug: 'astuces-windows98' },
    ],
  },
  {
    id: 'loisirs',
    name: 'Jeux Vidéo & Loisirs',
    count: '8 920 sites',
    description: 'Tests PlayStation, Nintendo 64, soluces RPG et codes Action Replay.',
    links: [
      { label: 'JeuxVideo.com', slug: 'jeuxvideo-1999' },
      { label: 'Soluce Final Fantasy VII', slug: 'soluce-ff7' },
      { label: 'PokéFrance 1999', slug: 'pokemon-france-99' },
    ],
  },
  {
    id: 'culture',
    name: 'Cinéma, TV & Musique',
    count: '9 310 sites',
    description: 'Horaires AlloCiné, radios en RealAudio, guides MP3 et Winamp.',
    links: [
      { label: 'AlloCiné 1999', slug: 'allocine-1999' },
      { label: 'Skyrock FM', slug: 'skyrock-1999' },
      { label: 'Guide MP3 Winamp', slug: 'guide-mp3-winamp' },
    ],
  },
  {
    id: 'sports',
    name: 'Sports & Actualités',
    count: '6 180 sites',
    description: 'Division 1, Champions du Monde 98, Météo-France et dossiers Y2K.',
    links: [
      { label: 'L’Équipe.fr', slug: 'lequipe-1999' },
      { label: 'Spécial France 98', slug: 'coupe-du-monde-98' },
      { label: 'Alerte Bug An 2000', slug: 'bug-an-2000' },
    ],
  },
];

export const VOILA_WEATHER_CITIES: VoilaCityWeather[] = [
  { city: 'Lille', tempMin: 6, tempMax: 11, condition: 'rain', summary: 'Averses éparses, frais le matin', wind: 'Ouest 25 km/h' },
  { city: 'Paris', tempMin: 8, tempMax: 13, condition: 'cloud-sun', summary: 'Éclaircies l’après-midi', wind: 'Sud-Ouest 15 km/h' },
  { city: 'Montpellier', tempMin: 12, tempMax: 20, condition: 'sun', summary: 'Grand soleil méditerranéen', wind: 'Tramontane 20 km/h' },
  { city: 'Lyon', tempMin: 6, tempMax: 14, condition: 'cloud', summary: 'Brouillard matinal puis voilé', wind: 'Nord 10 km/h' },
  { city: 'Marseille', tempMin: 13, tempMax: 19, condition: 'sun', summary: 'Ciel bleu, mistral modéré', wind: 'Mistral 35 km/h' },
  { city: 'Bordeaux', tempMin: 9, tempMax: 16, condition: 'cloud-sun', summary: 'Doux et variable sur la Gironde', wind: 'Ouest 20 km/h' },
];

export const VOILA_HOROSCOPE: VoilaHoroscopeSign[] = [
  { id: 'belier', name: 'Bélier', dates: '21/03 - 20/04', symbol: '♈', amour: 'Une belle rencontre sur le chat Voila ce soir !', travail: 'Votre créativité brille autant qu’un GIF animé.', chance: 'Numéro fétiche : 98.' },
  { id: 'taureau', name: 'Taureau', dates: '21/04 - 20/05', symbol: '♉', amour: 'Soirée calme devant un bon film VHS.', travail: 'Ne perdez pas patience pendant la défragmentation.', chance: 'Votre modem 56k tiendra sans coupure.' },
  { id: 'gemeaux', name: 'Gémeaux', dates: '21/05 - 21/06', symbol: '♊', amour: 'Un e-mail inattendu vous redonne le sourire.', travail: 'Pensez à enregistrer votre document sur disquette.', chance: 'Bonne pioche dans les petites annonces.' },
  { id: 'cancer', name: 'Cancer', dates: '22/06 - 22/07', symbol: '♋', amour: 'Tendresse et complicité au rendez-vous.', travail: 'Un collègue vous demande un coup de main informatique.', chance: 'Tarif heures creuses favorable dès 19h.' },
  { id: 'lion', name: 'Lion', dates: '23/07 - 22/08', symbol: '♌', amour: 'Vous rayonnez en société comme en soirée.', travail: 'Belle opportunité professionnelle avant l’an 2000.', chance: 'Couleur du jour : Orange Voila.' },
  { id: 'vierge', name: 'Vierge', dates: '23/08 - 22/09', symbol: '♍', amour: 'Un message sincère dissipe un malentendu.', travail: 'Organisation impeccable : aucun bug Y2K en vue.', chance: 'Un téléchargement MP3 plus rapide que prévu.' },
  { id: 'balance', name: 'Balance', dates: '23/09 - 22/10', symbol: '♎', amour: 'Harmonie et bonne humeur avec vos proches.', travail: 'Travail d’équipe très fructueux.', chance: 'Idéal pour signer un livre d’or.' },
  { id: 'scorpion', name: 'Scorpion', dates: '23/10 - 22/11', symbol: '♏', amour: 'Magnétisme intense — vérifiez votre messagerie !', travail: 'Votre persévérance paye enfin.', chance: 'Chiffre porte-bonheur : 19.' },
  { id: 'sagittaire', name: 'Sagittaire', dates: '23/11 - 21/12', symbol: '♐', amour: 'Envie d’évasion et de grands voyages.', travail: 'Nouvelles idées audacieuses pour votre page perso.', chance: 'Rencontre amusante dans les transports.' },
  { id: 'capricorne', name: 'Capricorne', dates: '22/12 - 20/01', symbol: '♑', amour: 'Stabilité et fidélité récompensées.', travail: 'Vos efforts de la semaine sont remarqués.', chance: 'Économies sur votre facture France Télécom.' },
  { id: 'verseau', name: 'Verseau', dates: '21/01 - 19/02', symbol: '♒', amour: 'Originalité appréciée par votre entourage.', travail: 'Vous êtes en avance sur les tendances du Web.', chance: 'Bonne surprise dans votre boîte aux lettres.' },
  { id: 'poissons', name: 'Poissons', dates: '20/02 - 20/03', symbol: '♓', amour: 'Rêverie et moments doux en musique.', travail: 'Faites confiance à votre intuition aujourd’hui.', chance: 'Un titre rare trouvé en 128 kbps.' },
];

export const VOILA_TV_PROGRAM: VoilaTvShow[] = [
  {
    channel: 'TF1',
    channelBg: '#003399',
    time: '19h00',
    title: 'Le Bigdil (Vincent Lagaf’)',
    genre: 'Jeu télévisé',
    summary: 'Bill l’extraterrestre en 3D temps réel et les rideaux mystères : voiture ou cadeau gag ?',
  },
  {
    channel: 'TF1',
    channelBg: '#003399',
    time: '20h50',
    title: 'Navarro — Commissaire principal',
    genre: 'Série policière',
    summary: 'Roger Hanin mène l’enquête dans les rues de Paris avec ses mulets.',
  },
  {
    channel: 'France 2',
    channelBg: '#CC0000',
    time: '20h55',
    title: 'Envoyé Spécial : Internet, la révolution 56k',
    genre: 'Magazine',
    summary: 'Enquête sur ces Français qui passent leurs soirées dans les cybercafés et sur le Web.',
  },
  {
    channel: 'France 3',
    channelBg: '#0066CC',
    time: '20h55',
    title: 'Thalassa — Le magazine de la mer',
    genre: 'Découverte',
    summary: 'Georges Pernoud vous emmène de la Bretagne jusqu’aux ports de Méditerranée.',
  },
  {
    channel: 'Canal+',
    channelBg: '#111111',
    time: '19h55',
    title: 'Les Guignols de l’info (en clair)',
    genre: 'Satire',
    summary: 'PPDA, Chirac, Zidane et Monsieur Sylvestre commentent l’actualité de 1999.',
  },
  {
    channel: 'M6',
    channelBg: '#004488',
    time: '20h50',
    title: 'Buffy contre les vampires (La Trilogie du Samedi)',
    genre: 'Série fantastique',
    summary: 'Buffy, Willow et Alex affrontent une nouvelle menace au lycée de Sunnydale.',
  },
  {
    channel: 'M6',
    channelBg: '#004488',
    time: '21h45',
    title: 'Zone Interdite (Bernard de La Villardière)',
    genre: 'Reportage',
    summary: 'Spécial passage à l’an 2000 : comment la France se prépare au réveillon du millénaire.',
  },
];
