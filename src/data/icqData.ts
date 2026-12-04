export interface IcqContact {
  uin: string;
  nickname: string;
  online: boolean;
  note: string;
  replies: string[];
}

export interface IcqMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export type IcqStatus = 'Online' | 'Away' | 'N/A' | 'DND';

export const ICQ_CONTACTS: IcqContact[] = [
  {
    uin: '19482710',
    nickname: 'Alex_98',
    online: true,
    note: 'Connecté en 56k — écoute Winamp',
    replies: [
      'Uh-Oh! Trop bien ICQ, ça consomme presque rien en RAM sur mon Pentium II !',
      'Tu as testé le nouveau serveur Quake II ce soir ?',
      'Je viens de recevoir mon UIN à 8 chiffres, les premiers utilisateurs en ont à 6 chiffres paraît-il !',
    ],
  },
  {
    uin: '27501834',
    nickname: 'Julie_Lille',
    online: true,
    note: 'Online — révisions bac S',
    replies: [
      'Coucou ! J’ai mis ICQ en fond pendant que je fais mon exposé sur Encarta 98 :)',
      'Attends je passe en Away 5 min je vais chercher un verre d’Oasis !',
      'N’oublie pas de noter mon UIN 27501834 si tu formates Windows 98 !',
    ],
  },
  {
    uin: '33109455',
    nickname: 'Neo_Matrix',
    online: true,
    note: 'Online — partage de disquettes',
    replies: [
      'Wake up... le petit son Uh-Oh! te réveille même quand l’écran est éteint !',
      'J’ai téléchargé un thème Windows 98 Matrix sur MultiMania, trop classe.',
    ],
  },
  {
    uin: '14820911',
    nickname: 'Marc_Lycee',
    online: false,
    note: 'Hors ligne (vu hier à 23h15)',
    replies: [
      '[Message différé ICQ] Je suis hors ligne, ton message me parviendra à ma prochaine connexion !',
    ],
  },
  {
    uin: '41098223',
    nickname: 'Sophie_34',
    online: false,
    note: 'Hors ligne',
    replies: [
      '[Message différé ICQ] Hors ligne pour le moment — laisse ton message !',
    ],
  },
];

export const INITIAL_ICQ_HISTORY: Record<string, IcqMessage[]> = {
  '19482710': [
    { id: 'icq-1', sender: 'them', text: 'Salut ! Bienvenue sur ICQ 98b ! Tu entends le « Uh-Oh! » ?', time: '20:41' },
  ],
  '27501834': [
    { id: 'icq-2', sender: 'them', text: 'Coucou :) j’ai ajouté ton UIN dans ma liste de contacts !', time: '19:55' },
  ],
};
