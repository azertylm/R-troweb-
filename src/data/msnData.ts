import { MsnContact } from '../types/retro';

export const MSN_QUICK_SYMBOLS = ['~*', 'xX_', '_Xx', '♥', '♫'];

export const MSN_INITIAL_CONTACTS: MsnContact[] = [
  // En ligne (5)
  {
    id: 'k3vin',
    pseudo: 'xX_K3vin_Sk8ter_Xx',
    email: 'kevin_sk8_59@hotmail.com',
    personalMessage: '♫ En train d’écouter : Linkin Park - In The End',
    status: 'online',
    avatarBg: '#1D4ED8',
    avatarMotif: 'skater',
    initialMessages: [
      {
        id: 'm-k1',
        sender: 'contact',
        senderName: 'xX_K3vin_Sk8ter_Xx',
        time: '19:42',
        text: 'Slt !! Cv ? T as vu le dernier clip de Linkin Park sur MCM ? :-D',
      },
      {
        id: 'm-k2',
        sender: 'me',
        senderName: 'Moi',
        time: '19:43',
        text: 'Ouais trop bien ! Je suis en train de le télécharger sur eMule lol :)',
      },
      {
        id: 'm-k3',
        sender: 'contact',
        senderName: 'xX_K3vin_Sk8ter_Xx',
        time: '19:44',
        text: 'Mdrr tkt dans 3 jours c fini !! Envoie un Wizz si tu t ennuies ;-P',
      },
    ],
    replies: [
      'Grave !! On se retrouve au skatepark demain aprem ? :-D',
      'Attends 2 sec je grave une compil MP3 sur un CD-R 700 Mo ;)',
      'Mdrrr trop fort !! Va voir mon nouveau Skyblog j ai mis des photos !',
    ],
  },
  {
    id: 'camille',
    pseudo: '~*C@mille_♥*~',
    email: 'camille.papillon@hotmail.fr',
    personalMessage: '♥ Mes bestahs avt tout ♥ Lâchez vos coms !!',
    status: 'online',
    avatarBg: '#DB2777',
    avatarMotif: 'butterfly',
    initialMessages: [
      {
        id: 'm-c1',
        sender: 'contact',
        senderName: '~*C@mille_♥*~',
        time: '20:05',
        text: 'Ccou !! <3 Tu as fini l exo de maths pour demain ?? Moi j comprends rien :(',
      },
      {
        id: 'm-c2',
        sender: 'contact',
        senderName: '~*C@mille_♥*~',
        time: '20:06',
        text: 'Au fait j ai mis un nouvel article sur mon Skyblog, lâche tes coms stp ;) !!',
      },
    ],
    replies: [
      'Hihi merci t es trop sympa <3 :)',
      'J écoute Kyo en boucle depuis 18h ♫ c trop beau !!',
      'Oups ma mère m appelle pour manger, je passe en Absent dans 5 min :-P',
    ],
  },
  {
    id: 'dj-nico',
    pseudo: '♫_DJ_Nico_Techno_♫',
    email: 'nico_trance2003@hotmail.com',
    personalMessage: '♫ Daft Punk - One More Time (128kbps.mp3)',
    status: 'online',
    avatarBg: '#0F766E',
    avatarMotif: 'music',
    initialMessages: [
      {
        id: 'm-n1',
        sender: 'contact',
        senderName: '♫_DJ_Nico_Techno_♫',
        time: '20:11',
        text: 'Yo !! Je teste un nouveau skin Winamp trop stylé :D tu veux le lien ?',
      },
    ],
    replies: [
      'Écoute le dernier album Discovery de Daft Punk c est une tuerie ♫ :-D',
      'J ai récupéré 12 sons sur Kazaa aujourd hui, zéro virus promis ;)',
      'Tu viens en LAN Counter-Strike samedi chez Thomas ?',
    ],
  },
  {
    id: 'lucas',
    pseudo: 'LuC@s_CS_1.6',
    email: 'lucas_headshot@hotmail.com',
    personalMessage: 'Sur de_dust2 — Ne pas déranger (sauf Wizz)',
    status: 'busy',
    avatarBg: '#B45309',
    avatarMotif: 'gamer',
    initialMessages: [
      {
        id: 'm-l1',
        sender: 'contact',
        senderName: 'LuC@s_CS_1.6',
        time: '20:15',
        text: 'Slt ! J ai enfin l ADSL 512k chez Wanadoo, mon ping sur Counter-Strike est passé à 45ms :-D',
      },
    ],
    replies: [
      'GO GO GO !! Rejoins le serveur français sur de_dust2 ;)',
      'Attends je finis ma partie de Warcraft III et j arrive :)',
      'T as vu les notes de GTA Vice City sur JeuxVideo.com ? 19/20 !!',
    ],
  },
  {
    id: 'sarah',
    pseudo: 'S@rah_du_34',
    email: 'sarah34_soleil@hotmail.com',
    personalMessage: 'Vacances dans 12 jours !! ☀',
    status: 'away',
    avatarBg: '#7C3AED',
    avatarMotif: 'sun',
    initialMessages: [
      {
        id: 'm-s1',
        sender: 'contact',
        senderName: 'S@rah_du_34',
        time: '18:50',
        text: 'Coucou ! Je regarde Buffy sur M6, je reviens juste après la pub ;)',
      },
    ],
    replies: [
      'Haha re !! L épisode de Buffy était trop bien :O',
      'Tu regardes la Star Academy ce soir ? :D',
      'Envoie-moi ta photo de profil MSN elle est trop cool :)',
    ],
  },

  // Hors ligne (3)
  {
    id: 'julien',
    pseudo: 'JuJu_OM_13',
    email: 'julien_om13@hotmail.com',
    personalMessage: 'Allez l OM !!',
    status: 'offline',
    avatarBg: '#0284C7',
    avatarMotif: 'football',
    initialMessages: [
      {
        id: 'm-j1',
        sender: 'contact',
        senderName: 'JuJu_OM_13',
        time: 'Hier',
        text: 'Slt je dois déco, mon père a besoin de la ligne téléphonique :( à demain !',
      },
    ],
    replies: [],
  },
  {
    id: 'melanie',
    pseudo: '~*Mél@nie_Cat*~',
    email: 'melanie_minou@hotmail.com',
    personalMessage: 'Dodo zZz...',
    status: 'offline',
    avatarBg: '#9333EA',
    avatarMotif: 'cat',
    initialMessages: [
      {
        id: 'm-m1',
        sender: 'contact',
        senderName: '~*Mél@nie_Cat*~',
        time: 'Hier',
        text: 'Coucou ! Laisse un msg hors ligne je te réponds demain après les cours :)',
      },
    ],
    replies: [],
  },
  {
    id: 'maxime',
    pseudo: 'xX_Max_Matrix_Xx',
    email: 'maxime_neo99@hotmail.com',
    personalMessage: 'Follow the white rabbit...',
    status: 'offline',
    avatarBg: '#166534',
    avatarMotif: 'star',
    initialMessages: [
      {
        id: 'm-x1',
        sender: 'contact',
        senderName: 'xX_Max_Matrix_Xx',
        time: 'Lundi',
        text: 'On s appelle sur le fixe ce week-end pour échanger nos CD gravés !',
      },
    ],
    replies: [],
  },
];
