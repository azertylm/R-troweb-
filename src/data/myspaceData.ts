export type MySpaceSkinId = 'classic' | 'rock-emo' | 'stars-2000' | 'fluo';

export interface MySpaceFriend {
  id: string;
  name: string;
  tagline: string;
  avatarBg: string;
  shirtColor: string;
  isTom?: boolean;
}

export interface MySpaceComment {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface MySpaceTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  patternIndex: number;
}

export const MYSPACE_SKINS: { id: MySpaceSkinId; label: string }[] = [
  { id: 'classic', label: 'Classique 2005' },
  { id: 'rock-emo', label: 'Rock/Emo noir & rouge' },
  { id: 'stars-2000', label: 'Étoiles 2000' },
  { id: 'fluo', label: 'Fluorescents' },
];

export const MYSPACE_TRACKS: MySpaceTrack[] = [
  { id: 'tr-1', title: 'Numb (8-bit Synth Mix)', artist: 'Linkin_Park_2005', duration: '03:07', patternIndex: 0 },
  { id: 'tr-2', title: 'Around The Web (French Touch)', artist: 'Daft_Tribute', duration: '03:42', patternIndex: 1 },
  { id: 'tr-3', title: 'Boulevard of 56k Dreams', artist: 'GreenModem', duration: '04:12', patternIndex: 2 },
  { id: 'tr-4', title: 'Eurodance Night 2005', artist: 'DJ_MySpace', duration: '02:58', patternIndex: 3 },
];

export const INITIAL_TOP_8: MySpaceFriend[] = [
  { id: 'f1', name: 'Tom', tagline: 'Fondateur MySpace', avatarBg: '#E6EDF5', shirtColor: '#FFFFFF', isTom: true },
  { id: 'f2', name: 'xX_Sarah_Rock_Xx', tagline: 'Concerts & Guitares', avatarBg: '#FFE4EC', shirtColor: '#CC0055' },
  { id: 'f3', name: 'DJ_Max_59', tagline: 'Electro & Platines', avatarBg: '#E0F2FE', shirtColor: '#0055CC' },
  { id: 'f4', name: 'KyoFan_2005', tagline: 'Dernière Danse', avatarBg: '#EDE9FE', shirtColor: '#4C1D95' },
  { id: 'f5', name: 'Ludo_Skate', tagline: 'Tony Hawk Pro Skater', avatarBg: '#FEF3C7', shirtColor: '#B45309' },
  { id: 'f6', name: 'Emilie_Photo', tagline: 'Argentique & Lomo', avatarBg: '#DCFCE7', shirtColor: '#15803D' },
  { id: 'f7', name: 'Nico_Metal', tagline: 'Riff & Distortion', avatarBg: '#FEE2E2', shirtColor: '#991B1B' },
  { id: 'f8', name: 'Camille_34', tagline: 'Soleil & Cinéma', avatarBg: '#FCE7F3', shirtColor: '#9D174D' },
];

export const INITIAL_MYSPACE_COMMENTS: MySpaceComment[] = [
  {
    id: 'mc-1',
    author: 'Tom',
    date: '14 Oct 2005 18:22',
    text: 'Salut ! Merci de m’avoir gardé n°1 dans ton Top 8 :) N’hésite pas à personnaliser le thème de ta page MySpace !',
  },
  {
    id: 'mc-2',
    author: 'xX_Sarah_Rock_Xx',
    date: '15 Oct 2005 21:05',
    text: 'PC4PC !! Trop bien la musique sur ton profil, tu peux me mettre dans ton Top 8 stp ? Bizzz <3',
  },
  {
    id: 'mc-3',
    author: 'DJ_Max_59',
    date: '16 Oct 2005 14:40',
    text: 'Gros big up depuis Lille ! Passe écouter mes nouveaux sons sur ma page MySpace Music ♫',
  },
];
