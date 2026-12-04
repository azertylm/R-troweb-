export interface EmuleCatalogItem {
  id: string;
  name: string;
  size: string;
  category: 'Vidéo' | 'Audio' | 'Logiciels / Jeux' | 'Archive';
  sources: number;
  isFakeTrap?: boolean;
  fakeMessage?: string;
}

export interface EmuleServer {
  id: string;
  name: string;
  ip: string;
  users: string;
  files: string;
  ping: number;
  highIdCapable: boolean;
}

export interface EmuleTransfer {
  id: string;
  name: string;
  size: string;
  sources: number;
  progress: number; // 0 to 100
  speedKbs: number;
  qr: number;
  status: 'En attente' | 'Téléchargement' | 'Terminé';
  isFakeTrap?: boolean;
  fakeMessage?: string;
}

export const EMULE_SERVERS: EmuleServer[] = [
  {
    id: 'razorback',
    name: 'Razorback 2.0',
    ip: '195.245.244.243:4661',
    users: '1 142 890',
    files: '118 400 210',
    ping: 38,
    highIdCapable: true,
  },
  {
    id: 'donkey1',
    name: 'DonkeyServer No1',
    ip: '62.241.53.2:4242',
    users: '892 410',
    files: '84 210 900',
    ping: 52,
    highIdCapable: true,
  },
  {
    id: 'edonkey2',
    name: 'eDonkeyServer No2',
    ip: '212.63.206.35:4242',
    users: '540 120',
    files: '52 100 450',
    ping: 74,
    highIdCapable: false,
  },
  {
    id: 'probenprinz',
    name: 'ProbenPrinz.de',
    ip: '193.111.198.138:4242',
    users: '318 600',
    files: '29 880 120',
    ping: 66,
    highIdCapable: true,
  },
];

export const EMULE_CATALOG: EmuleCatalogItem[] = [
  {
    id: 'em-1',
    name: 'Matrix_2_VRAI_FR_DVDrip.avi.exe',
    size: '1,4 Mo',
    category: 'Vidéo',
    sources: 642,
    isFakeTrap: true,
    fakeMessage:
      'Alerte Fake eMule ! Un film DivX de 1,4 Mo en .avi.exe était forcément un piège : il contenait un économiseur d’écran Crazy Frog et zéro Matrix !',
  },
  {
    id: 'em-2',
    name: 'Daft_Punk_-_One_More_Time_(Clip_2001).mpg',
    size: '42,6 Mo',
    category: 'Vidéo',
    sources: 318,
  },
  {
    id: 'em-3',
    name: 'Asterix_Mission_Cleopatre_FR_DivX5.avi',
    size: '698,4 Mo',
    category: 'Vidéo',
    sources: 512,
  },
  {
    id: 'em-4',
    name: 'Linkin_Park_-_Hybrid_Theory_Full_Album_192kbps.rar',
    size: '64,2 Mo',
    category: 'Audio',
    sources: 425,
  },
  {
    id: 'em-5',
    name: 'Counter-Strike_1.5_Patch_FR_Officiel.zip',
    size: '121,8 Mo',
    category: 'Logiciels / Jeux',
    sources: 289,
  },
  {
    id: 'em-6',
    name: 'Les_Inconnus_-_Best_Of_Sketches_TVrip.avi',
    size: '345,0 Mo',
    category: 'Vidéo',
    sources: 204,
  },
  {
    id: 'em-7',
    name: 'GTA_Vice_City_FR_FULL_100%_MARCHE.iso.exe',
    size: '842 Ko',
    category: 'Logiciels / Jeux',
    sources: 498,
    isFakeTrap: true,
    fakeMessage:
      'Piège classique de 2002 détecté ! Un jeu PC de 2 CD ne pèse jamais 842 Ko en .iso.exe. Quarantaine immédiate par Norton Antivirus 2002 !',
  },
  {
    id: 'em-8',
    name: 'Eminem_-_Lose_Yourself_128kbps.mp3',
    size: '4,8 Mo',
    category: 'Audio',
    sources: 580,
  },
  {
    id: 'em-9',
    name: 'Kyo_-_Le_Chemin_(Radio_Edit).mp3',
    size: '3,6 Mo',
    category: 'Audio',
    sources: 312,
  },
  {
    id: 'em-10',
    name: 'Winamp_2.81_FR_+_50_Skins_Cultes.zip',
    size: '8,9 Mo',
    category: 'Logiciels / Jeux',
    sources: 175,
  },
  {
    id: 'em-11',
    name: 'Dragon_Ball_Z_-_Episode_95_VF_VHSrip.avi',
    size: '172,5 Mo',
    category: 'Vidéo',
    sources: 266,
  },
  {
    id: 'em-12',
    name: 'IAM_-_Petit_Frere_(Live_Marseille).mp3',
    size: '5,1 Mo',
    category: 'Audio',
    sources: 190,
  },
  {
    id: 'em-13',
    name: 'Seigneur_Des_Anneaux_Communaute_FR_CD1.avi',
    size: '701,2 Mo',
    category: 'Vidéo',
    sources: 477,
  },
  {
    id: 'em-14',
    name: 'Age_Of_Empires_2_Demo_FR.iso',
    size: '214,0 Mo',
    category: 'Logiciels / Jeux',
    sources: 148,
  },
  {
    id: 'em-15',
    name: 'Indochine_-_J_ai_Demande_a_la_Lune.mp3',
    size: '3,9 Mo',
    category: 'Audio',
    sources: 344,
  },
  {
    id: 'em-16',
    name: 'Pack_1000_Smileys_MSN_Animes_2002.rar',
    size: '12,4 Mo',
    category: 'Archive',
    sources: 230,
  },
  {
    id: 'em-17',
    name: 'Star_Wars_Episode_2_CAM_FR_VRAI.avi.exe',
    size: '2,1 Mo',
    category: 'Vidéo',
    sources: 390,
    isFakeTrap: true,
    fakeMessage:
      'Oups ! Ce faux fichier .avi.exe s’est avéré être un vieux MIDI de « La Chenille » en boucle. Toujours vérifier la taille avant de lancer sur eMule !',
  },
  {
    id: 'em-18',
    name: 'Manu_Chao_-_Clandestino_Full_MP3.zip',
    size: '54,7 Mo',
    category: 'Audio',
    sources: 215,
  },
];

export const INITIAL_EMULE_TRANSFERS: EmuleTransfer[] = [
  {
    id: 'tr-seed-1',
    name: 'Daft_Punk_-_One_More_Time_(Clip_2001).mpg',
    size: '42,6 Mo',
    sources: 318,
    progress: 64,
    speedKbs: 14.8,
    qr: 0,
    status: 'Téléchargement',
  },
  {
    id: 'tr-seed-2',
    name: 'Asterix_Mission_Cleopatre_FR_DivX5.avi',
    size: '698,4 Mo',
    sources: 512,
    progress: 18,
    speedKbs: 0,
    qr: 412,
    status: 'En attente',
  },
];
