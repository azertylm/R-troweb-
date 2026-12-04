export interface PlayerRating98 {
  name: string;
  role: string;
  note: string;
  comment: string;
}

export const FRANCE_98_RATINGS: PlayerRating98[] = [
  { name: 'Zinédine ZIDANE', role: 'Milieu (n°10)', note: '9,5/10', comment: 'Deux têtes magistrales sur corner (27e, 45e+1) : le génie est entré dans la légende.' },
  { name: 'Fabien BARTHEZ', role: 'Gardien (n°16)', note: '9/10', comment: 'Impérial face à Ronaldo, décisif dans les airs et dans la surface.' },
  { name: 'Didier DESCHAMPS', role: 'Capitaine (n°7)', note: '8,5/10', comment: 'Patron absolu du milieu de terrain, premier capitaine français à soulever la Coupe.' },
  { name: 'Emmanuel PETIT', role: 'Milieu (n°17)', note: '8,5/10', comment: 'Passeur décisif sur le 1er but et auteur du 3-0 libérateur à la 93e minute !' },
  { name: 'Lilian THURAM', role: 'Défenseur (n°15)', note: '8,5/10', comment: 'Héros de la demi-finale contre la Croatie, encore infranchissable côté droit.' },
  { name: 'Marcel DESAILLY', role: 'Défenseur (n°8)', note: '8/10', comment: 'Roc défensif pendant 68 minutes avant son expulsion sévère.' },
  { name: 'Frank LEBOEUF', role: 'Défenseur (n°18)', note: '8/10', comment: 'Remplaçant de Laurent Blanc suspendu : match sans la moindre faute.' },
  { name: 'Bixente LIZARAZU', role: 'Défenseur (n°3)', note: '8/10', comment: 'Intenable dans son couloir gauche, zéro espace laissé aux Brésiliens.' },
  { name: 'Christian KAREMBEU', role: 'Milieu (n°19)', note: '7,5/10', comment: 'Précieux dans le pressing et la récupération haute.' },
  { name: 'Youri DJORKAEFF', role: 'Attaquant (n°6)', note: '7,5/10', comment: 'Corner parfait pour le deuxième but de Zidane avant la pause.' },
  { name: "Stéphane GUIVARC'H", role: 'Avant-centre (n°9)', note: '7/10', comment: 'Travail colossal de harcèlement sur la défense brésilienne.' },
];

export const MONDIAL_98_BRACKET = {
  quarts: [
    'France 0 - 0 Italie (4-3 t.a.b.)',
    'Brésil 3 - 2 Danemark',
    'Pays-Bas 2 - 1 Argentine',
    'Croatie 3 - 0 Allemagne',
  ],
  demies: [
    'France 2 - 1 Croatie (Thuram 47e, 70e)',
    'Brésil 1 - 1 Pays-Bas (4-2 t.a.b.)',
  ],
  finale: 'FRANCE 3 - 0 BRÉSIL (Zidane 27e, 45e+1 ; Petit 90e+3)',
};

export const D1_98_99_TABLE = [
  { pos: 1, club: 'Girondins de Bordeaux', pts: 72, j: 34, star: 'Sylvain Wiltord (22 buts)' },
  { pos: 2, club: 'Olympique de Marseille', pts: 71, j: 34, star: 'Robert Pirès & Fabrizio Ravanelli' },
  { pos: 3, club: 'Olympique Lyonnais', pts: 63, j: 34, star: 'Alain Caveglia & Vikash Dhorasoo' },
  { pos: 4, club: 'AS Monaco', pts: 62, j: 34, star: 'David Trezeguet & Thierry Henry' },
  { pos: 5, club: 'Stade Rennais', pts: 59, j: 34, star: 'Shabani Nonda' },
  { pos: 6, club: 'RC Lens (Tenant 98)', pts: 49, j: 34, star: 'Tony Vairelles & Vladimir Smicer' },
  { pos: 7, club: 'FC Nantes', pts: 48, j: 34, star: 'Éric Carrière' },
  { pos: 8, club: 'Paris Saint-Germain', pts: 39, j: 34, star: 'Jay-Jay Okocha & Marco Simone' },
];

export const NBA_98_FINALS = [
  { game: 'Match 1 (Salt Lake City)', score: 'Utah Jazz 88 - 85 Chicago Bulls (a.p.)', note: 'Stockton et Malone prennent l’avantage.' },
  { game: 'Match 2 (Salt Lake City)', score: 'Utah Jazz 88 - 93 Chicago Bulls', note: 'Jordan inscrit 37 points et récupère l’avantage du terrain.' },
  { game: 'Match 3 (Chicago)', score: 'Chicago Bulls 96 - 54 Utah Jazz', note: 'Correction historique : record du plus petit total en finale.' },
  { game: 'Match 4 (Chicago)', score: 'Chicago Bulls 86 - 82 Utah Jazz', note: 'Dennis Rodman domine au rebond, 3-1 pour Chicago.' },
  { game: 'Match 5 (Chicago)', score: 'Chicago Bulls 81 - 83 Utah Jazz', note: 'Karl Malone (39 pts) prolonge le suspense.' },
  { game: 'Match 6 (14 juin 1998)', score: 'Utah Jazz 86 - 87 Chicago Bulls', note: 'THE LAST SHOT : interception sur Malone + tir décisif de Michael Jordan (45 pts) à 5,2s de la fin ! 6e titre !' },
];
