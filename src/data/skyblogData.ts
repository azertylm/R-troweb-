import { SkyblogArticle } from '../types/retro';

export const SKYBLOG_FRIENDS = [
  { name: 'k3vin-sk8-59', url: 'k3vin-sk8-59.skyblog.com' },
  { name: 'miss-camille-x3', url: 'miss-camille-x3.skyblog.com' },
  { name: 'dj-nico-trance', url: 'dj-nico-trance.skyblog.com' },
  { name: 't0m-counterstrike', url: 't0m-counterstrike.skyblog.com' },
  { name: 'sarah-soleil-34', url: 'sarah-soleil-34.skyblog.com' },
];

export const SKYBLOG_INITIAL_ARTICLES: SkyblogArticle[] = [
  {
    id: 'sb-1',
    title: '★ Soirée trop bien avec mes bestahs !! ★',
    date: 'Samedi 15 Mai 2004 à 22h14',
    accentColor: '#FF0099',
    illustration: 'potes',
    body: `Trooop bonne aprem au parc ac Kévin, Camille et Nico !! On a mangé des pizzas, fait du skate et écouté nos compil gravées sur le discman antichoc MDRR !
Gros bizoux à tous ceux qui étaient là, vous êtes les meilleurs changez rien ♥♥
LÂCHEZ VOS COMS (tous les coms sont rendus !!).`,
    baseCommentsCount: 14,
    comments: [
      {
        id: 'c-1',
        author: 'miss-camille-x3',
        blogUrl: 'miss-camille-x3.skyblog.com',
        date: '16/05/2004',
        text: 'Trooop bien cette journée !! J adore la photo mdrrr <333',
      },
      {
        id: 'c-2',
        author: 'k3vin-sk8-59',
        blogUrl: 'k3vin-sk8-59.skyblog.com',
        date: '16/05/2004',
        text: '+5 coms pr toi poto !! On remet ça samedi prochain ;)',
      },
    ],
  },
  {
    id: 'sb-2',
    title: '♫ Ma zik du moment : Linkin Park, Kyo & Daft Punk ♫',
    date: 'Mercredi 12 Mai 2004 à 18h42',
    accentColor: '#00FF00',
    illustration: 'musique',
    body: `Voici les sons qui tournent en boucle dans mon Winamp en ce moment :
1. Linkin Park — Numb (trop puissant !!)
2. Kyo — Le Chemin (obligé)
3. Evanescence — Bring Me To Life
4. Daft Punk — Harder, Better, Faster, Stronger

Et vous c est quoi votre son du moment ?? Dites-le en coms !!`,
    baseCommentsCount: 9,
    comments: [
      {
        id: 'c-3',
        author: 'dj-nico-trance',
        date: '13/05/2004',
        text: 'Daft Punk c la base !! Passe voir mon blog j ai mis un nouveau mix !',
      },
    ],
  },
  {
    id: 'sb-3',
    title: '~* Citation culte du soir *~',
    date: 'Dimanche 09 Mai 2004 à 23h05',
    accentColor: '#00CCFF',
    illustration: 'poeme',
    body: `« Les vrais amis c'est comme les étoiles : on ne les voit pas toujours, mais on sait qu'ils sont toujours là… »

Si toi aussi t'aimes cette phrase, laisse un p'tit com sur mon sky !!
Ne juge pas sans connaître… Les rageux cliquez sur la croix rouge en haut à droite [X] !!`,
    baseCommentsCount: 11,
    comments: [
      {
        id: 'c-4',
        author: 'sarah-soleil-34',
        date: '10/05/2004',
        text: 'Trop belle citation ♥ je te la pique pour mon pseudo MSN !!',
      },
    ],
  },
  {
    id: 'sb-4',
    title: '>>> Qui je suis — Présentation officielle <<<',
    date: 'Lundi 03 Mai 2004 à 17h30',
    accentColor: '#FFFF00',
    illustration: 'profil',
    body: `Bienvenue sur x-t0n-bl0g-2004-x !!
• Prénom : Alex
• Passion : Internet 56k, PlayStation 2, MSN Messenger et musique MP3
• Ce que j'aime : Mes potes, les vacances, les soirées sur Caramail & MSN
• Ce que j'aime pas : Les contrôles surprises de maths et les coupures de connexion !

Bonne visite et n'oublie pas : 1 visite = 1 com obligatoire !!`,
    baseCommentsCount: 7,
    comments: [
      {
        id: 'c-5',
        author: 't0m-counterstrike',
        date: '04/05/2004',
        text: 'Bienvenue sur Skyblog mec !! Je t ai ajouté dans mes blogs préférés !',
      },
    ],
  },
];
