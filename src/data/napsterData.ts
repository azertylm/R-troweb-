export interface NapsterTrack {
  id: string;
  name: string;
  artist: string;
  title: string;
  genre: 'Rock' | 'Rap FR' | 'Pop' | 'Électro';
  size: string;
  bitrate: string;
  connection: '56k' | 'T1' | 'Cable';
  patternIndex: number;
}

export interface NapsterTransfer {
  id: string;
  track: NapsterTrack;
  progress: number;
  speedKbs: number;
  status: 'En cours' | 'Terminé';
}

export interface NapsterChatLine {
  id: string;
  user: string;
  text: string;
  time: string;
}

export const NAPSTER_CATALOG: NapsterTrack[] = [
  {
    id: 'nap-1',
    name: 'Daft_Punk_-_Around_The_World.mp3',
    artist: 'Daft Punk',
    title: 'Around The World',
    genre: 'Électro',
    size: '4,2 Mo',
    bitrate: '128 kbps',
    connection: 'T1',
    patternIndex: 1,
  },
  {
    id: 'nap-2',
    name: 'IAM_-_Demain_Cest_Loin.mp3',
    artist: 'IAM',
    title: 'Demain c’est loin',
    genre: 'Rap FR',
    size: '8,4 Mo',
    bitrate: '128 kbps',
    connection: 'Cable',
    patternIndex: 2,
  },
  {
    id: 'nap-3',
    name: 'Nirvana_-_Smells_Like_Teen_Spirit.mp3',
    artist: 'Nirvana',
    title: 'Smells Like Teen Spirit',
    genre: 'Rock',
    size: '4,6 Mo',
    bitrate: '128 kbps',
    connection: 'T1',
    patternIndex: 0,
  },
  {
    id: 'nap-4',
    name: 'NTM_-_Laisse_Pas_Trainer_Ton_Fils.mp3',
    artist: 'Suprême NTM',
    title: 'Laisse pas traîner ton fils',
    genre: 'Rap FR',
    size: '3,9 Mo',
    bitrate: '128 kbps',
    connection: '56k',
    patternIndex: 2,
  },
  {
    id: 'nap-5',
    name: 'Eiffel_65_-_Blue_(Da_Ba_Dee).mp3',
    artist: 'Eiffel 65',
    title: 'Blue (Da Ba Dee)',
    genre: 'Électro',
    size: '3,5 Mo',
    bitrate: '128 kbps',
    connection: 'Cable',
    patternIndex: 3,
  },
  {
    id: 'nap-6',
    name: 'Oasis_-_Wonderwall.mp3',
    artist: 'Oasis',
    title: 'Wonderwall',
    genre: 'Rock',
    size: '4,1 Mo',
    bitrate: '128 kbps',
    connection: 'T1',
    patternIndex: 0,
  },
  {
    id: 'nap-7',
    name: 'Louise_Attaque_-_J_t_emmene_au_vent.mp3',
    artist: 'Louise Attaque',
    title: 'J’t’emmène au vent',
    genre: 'Rock',
    size: '3,1 Mo',
    bitrate: '128 kbps',
    connection: '56k',
    patternIndex: 0,
  },
  {
    id: 'nap-8',
    name: 'Britney_Spears_-_Baby_One_More_Time.mp3',
    artist: 'Britney Spears',
    title: '...Baby One More Time',
    genre: 'Pop',
    size: '3,4 Mo',
    bitrate: '128 kbps',
    connection: 'Cable',
    patternIndex: 3,
  },
  {
    id: 'nap-9',
    name: 'MC_Solaar_-_Bouge_De_La.mp3',
    artist: 'MC Solaar',
    title: 'Bouge de là',
    genre: 'Rap FR',
    size: '3,3 Mo',
    bitrate: '128 kbps',
    connection: '56k',
    patternIndex: 2,
  },
  {
    id: 'nap-10',
    name: 'Air_-_Sexy_Boy_(Moon_Safari_1998).mp3',
    artist: 'Air',
    title: 'Sexy Boy',
    genre: 'Électro',
    size: '4,7 Mo',
    bitrate: '160 kbps',
    connection: 'T1',
    patternIndex: 1,
  },
  {
    id: 'nap-11',
    name: 'Mylene_Farmer_-_Desenchantee.mp3',
    artist: 'Mylène Farmer',
    title: 'Désenchantée',
    genre: 'Pop',
    size: '4,9 Mo',
    bitrate: '128 kbps',
    connection: 'Cable',
    patternIndex: 3,
  },
  {
    id: 'nap-12',
    name: 'The_Cranberries_-_Zombie.mp3',
    artist: 'The Cranberries',
    title: 'Zombie',
    genre: 'Rock',
    size: '4,8 Mo',
    bitrate: '128 kbps',
    connection: 'T1',
    patternIndex: 0,
  },
];

export const INITIAL_NAPSTER_CHAT: NapsterChatLine[] = [
  { id: 'nc-1', user: 'MP3_Collector_99', text: 'Bienvenue sur #MP3_France ! Qui a des titres en 128 kbps sur une ligne T1 ?', time: '21:14' },
  { id: 'nc-2', user: 'DaftFan59', text: 'Je partage tout l’album Homework en 128 kbps, servez-vous ;)', time: '21:16' },
];
