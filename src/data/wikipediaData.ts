export interface WikiArticle {
  slug: string;
  title: string;
  lastModified: string;
  content: string;
}

export const INITIAL_WIKI_ARTICLES: Record<string, WikiArticle> = {
  Internet: {
    slug: 'Internet',
    title: 'Internet',
    lastModified: '14 octobre 2002',
    content:
      "Internet est le réseau informatique mondial qui rend accessibles au public des services variés comme le courrier électronique et le World Wide Web.\n\nEn [[France]], la connexion des particuliers se fait encore majoritairement par [[Modem]] 56 kbit/s sur la ligne téléphonique, bien que l'[[ADSL]] commence à se développer dans les grandes agglomérations. Avant Internet, les foyers français utilisaient largement le [[Minitel]].\n\nVoir aussi : [[Linux]], [[Jeu vidéo]], [[TCP/IP]].",
  },
  France: {
    slug: 'France',
    title: 'France',
    lastModified: '11 octobre 2002',
    content:
      "La France est un pays d'Europe occidentale dont la capitale est Paris. Depuis le 1er janvier 2002, sa monnaie officielle est l'[[Euro (monnaie)]], remplaçant définitivement le Franc français.\n\nLa France a remporté la [[Coupe du monde 1998]] de football à domicile au Stade de France. Dans le domaine des télécommunications, elle est célèbre pour avoir déployé le [[Minitel]] dès les années 1980 avant l'essor d'[[Internet]].\n\nVoir aussi : [[Paris]], [[Franc français]].",
  },
  'Coupe du monde 1998': {
    slug: 'Coupe du monde 1998',
    title: 'Coupe du monde 1998',
    lastModified: '28 septembre 2002',
    content:
      "La Coupe du monde de football de 1998 s'est déroulée en [[France]] du 10 juin au 12 juillet 1998. Il s'agit de la 16e édition de la compétition et la première à réunir 32 équipes.\n\nLa finale s'est jouée le 12 juillet 1998 au Stade de France à Saint-Denis : la France a battu le Brésil 3 buts à 0 grâce à un doublé de [[Zinédine Zidane]] et un dernier but d'Emmanuel Petit dans le temps additionnel.\n\nVoir aussi : [[France]], [[Stade de France]].",
  },
  Linux: {
    slug: 'Linux',
    title: 'Linux',
    lastModified: '06 octobre 2002',
    content:
      "Linux (ou GNU/Linux) est un système d'exploitation libre créé par Linus Torvalds en 1991. En 2002, les distributions les plus populaires en [[France]] sont Mandrake Linux, Debian et Red Hat.\n\nTrès utilisé sur les serveurs d'[[Internet]], Linux fonctionne également sur les ordinateurs personnels munis d'un [[Modem]] ou d'une carte réseau, et attire de plus en plus de passionnés de logiciels libres et de [[Jeu vidéo]] indépendant.\n\nVoir aussi : [[Logiciel libre]], [[Mandrake Linux]].",
  },
  Modem: {
    slug: 'Modem',
    title: 'Modem',
    lastModified: '03 octobre 2002',
    content:
      "Un modem (contraction de modulateur-démodulateur) est un périphérique permettant de relier un ordinateur à [[Internet]] via la ligne téléphonique analogique classique.\n\nLes modèles 56k V.90 émettent une série de tonalités caractéristiques lors de la connexion. Le [[Minitel]] intégrait déjà un petit modem interne à 1200 bauds.\n\nVoir aussi : [[Internet]], [[ADSL]], [[France Télécom]].",
  },
  'Jeu vidéo': {
    slug: 'Jeu vidéo',
    title: 'Jeu vidéo',
    lastModified: '19 octobre 2002',
    content:
      "Un jeu vidéo est un jeu électronique doté d'une interface utilisateur permettant une interaction humaine ludique sur un écran de télévision ou d'ordinateur.\n\nEn 2002, la génération des consoles 128 bits bat son plein avec la [[PlayStation 2]], la GameCube et la Xbox, succédant aux consoles cultes de la fin des années 1990 (PlayStation, Nintendo 64). Le jeu en réseau sur [[Internet]] connaît un succès grandissant sur PC et [[Linux]].\n\nVoir aussi : [[PlayStation 2]], [[Game Boy Advance]].",
  },
  'Euro (monnaie)': {
    slug: 'Euro (monnaie)',
    title: 'Euro (monnaie)',
    lastModified: '02 octobre 2002',
    content:
      "L'euro (€) est la monnaie unique mise en circulation sous forme de pièces et de billets le 1er janvier 2002 dans douze pays européens, dont la [[France]].\n\nLe taux de conversion officiel irrévocable a été fixé à 1 euro = 6,55957 francs français. De nombreux commerçants et sites d'[[Internet]] affichent encore le double affichage en Francs et en Euros pour aider les consommateurs.\n\nVoir aussi : [[France]], [[Franc français]].",
  },
  Minitel: {
    slug: 'Minitel',
    title: 'Minitel',
    lastModified: '10 octobre 2002',
    content:
      "Le Minitel est un terminal informatique passif (écran cathodique + clavier + [[Modem]] intégré) commercialisé en [[France]] par les PTT puis France Télécom à partir de 1982.\n\nSes célèbres services kiosque accessibles via le 3615 (annuaire électronique, horaires SNCF, météo, messageries) restent encore utilisés en 2002 par plusieurs millions de foyers, malgré la concurrence rapide d'[[Internet]].\n\nVoir aussi : [[France]], [[Modem]], [[Vidéotex]].",
  },
};

export const WIKI_ORDER = [
  'Internet',
  'France',
  'Coupe du monde 1998',
  'Linux',
  'Modem',
  'Jeu vidéo',
  'Euro (monnaie)',
  'Minitel',
];
