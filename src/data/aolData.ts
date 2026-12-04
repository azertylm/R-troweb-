export interface AolEmail {
  id: string;
  from: string;
  subject: string;
  date: string;
  read: boolean;
  body: string;
}

export interface AolChatLine {
  id: string;
  author: string;
  text: string;
  time: string;
}

export const INITIAL_AOL_EMAILS: AolEmail[] = [
  {
    id: 'aol-m1',
    from: 'Bienvenue@aol.fr',
    subject: 'Bienvenue sur AOL 4.0 ! Vos 50 heures offertes sont activées',
    date: '18/10/1999 20:14',
    read: false,
    body:
      'Bonjour cher membre AOL France !\n\nVotre CD « AOL 50 heures offertes » (trouvé dans votre boîte aux lettres ou votre magazine TV) est désormais actif.\n\nAstuce : tapez un Mot-Clé dans la barre du haut comme CINEMA, MUSIQUE, CHAT ou FORFAIT pour accéder directement aux chaînes AOL.\n\nBon surf sur AOL 4.0 !',
  },
  {
    id: 'aol-m2',
    from: 'OncleBernard59@aol.fr',
    subject: 'TR: TR: Blague de l’an 2000 + photos du chien',
    date: '17/10/1999 18:40',
    read: false,
    body:
      'Salut !\n\nJe viens aussi d’installer le CD AOL ce matin. C’est incroyable ce bruit quand ça se connecte au modem ! Est-ce que tu sais comment on enlève les majuscules ?\n\nBISES BERNARD',
  },
  {
    id: 'aol-m3',
    from: 'AOL_Cinema@aol.fr',
    subject: 'Mot-Clé CINEMA : Avant-premières d’octobre 1999',
    date: '15/10/1999 11:05',
    read: true,
    body:
      'Cette semaine dans la chaîne Cinéma AOL : dossier spécial Star Wars Épisode I, Matrix en VHS/DVD et les critiques des membres du club.',
  },
];

export const INITIAL_AOL_CHAT: AolChatLine[] = [
  { id: 'c1', author: 'AOL_Hote', text: 'Bienvenue dans le salon AOL France — Hall Général 4.0 !', time: '20:10' },
  { id: 'c2', author: 'Stephane_75', text: 'Salut tout le monde ! Il me reste 41h sur mon CD 50 heures gratuites :)', time: '20:11' },
  { id: 'c3', author: 'Nadine_33', text: 'Quelqu’un a le mot-clé pour les horaires de cinéma à Bordeaux ?', time: '20:12' },
];
