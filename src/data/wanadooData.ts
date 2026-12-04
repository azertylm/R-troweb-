export interface WanadooNewsItem {
  id: string;
  time: string;
  category: string;
  title: string;
  body: string;
}

export const WANADOO_NEWS_1999: WanadooNewsItem[] = [
  {
    id: 'w-n1',
    time: '18h30',
    category: 'High-Tech',
    title: 'France Télécom dépasse le million d’abonnés Wanadoo en France',
    body: 'Porté par les forfaits Intégrales 56k et la distribution massive de kits CD-ROM en agences France Télécom, Wanadoo confirme sa place de premier fournisseur d’accès français.',
  },
  {
    id: 'w-n2',
    time: '17h15',
    category: 'Société',
    title: 'Bug de l’An 2000 : les administrations rassurent les usagers',
    body: 'À quelques semaines du 31 décembre 1999, les banques, la SNCF et EDF annoncent que 99 % de leurs systèmes informatiques ont passé avec succès les tests de bascule vers l’an 2000.',
  },
  {
    id: 'w-n3',
    time: '15h40',
    category: 'Cinéma',
    title: 'Matrix et Star Wars Épisode I dominent le box-office 1999',
    body: 'Les salles françaises enregistrent une fréquentation record cet automne grâce aux effets spéciaux numériques et au bouche-à-oreille sur les forums Internet.',
  },
  {
    id: 'w-n4',
    time: '14h05',
    category: 'Télécoms',
    title: 'L’ADSL Netissimo 512 Kbits/s arrive dans les grandes métropoles',
    body: 'Pour 430 F par mois, les premiers internautes parisiens et lyonnais peuvent surfer en illimité sans bloquer la ligne téléphonique familiale.',
  },
];

export const WANADOO_PAGES_PERSO = [
  {
    title: 'Soluce complète Final Fantasy VII (Cloud77)',
    url: 'http://perso.wanadoo.fr/cloud77/ff7/',
    desc: 'Chocobo d’Or, Matérias secrètes et cartes PlayStation.',
    slug: 'soluce-ff7',
  },
  {
    title: 'Astuces Windows 98 Deuxième Édition',
    url: 'http://perso.wanadoo.fr/win98tips/',
    desc: 'Optimiser ses 64 Mo de RAM et éviter les écrans bleus.',
    slug: 'astuces-windows98',
  },
  {
    title: 'PokéFrance 1999 — Guide 150 Pokémon',
    url: 'http://perso.wanadoo.fr/pokefrance99/',
    desc: 'Astuces Game Boy, MissingNo et échanges câble Link.',
    slug: 'pokemon-france-99',
  },
  {
    title: 'Guide MP3 & Winamp 2.5e',
    url: 'http://perso.wanadoo.fr/mp3guide/',
    desc: 'Encodage 128 kbps et gravage CD-R sans plantage.',
    slug: 'guide-mp3-winamp',
  },
];

export const WANADOO_WEBMAIL_SAMPLES = [
  {
    id: 'wm-1',
    from: 'Agence France Télécom',
    subject: 'Votre kit Wanadoo 56k est activé',
    date: '14 Oct 1999',
    body: 'Bienvenue chez Wanadoo ! Votre numéro d’accès local est le 08 60 88 80 80. N’oubliez pas de surveiller votre compteur d’heures 50h en haut du portail.',
  },
  {
    id: 'wm-2',
    from: 'Club Pages Perso',
    subject: '10 Mo offerts pour créer votre site perso.wanadoo.fr',
    date: '20 Oct 1999',
    body: 'Votre espace FTP perso.wanadoo.fr est ouvert ! Publiez vos photos de vacances en JPEG et ajoutez un compteur de visites.',
  },
  {
    id: 'wm-3',
    from: 'Maman',
    subject: 'Ne reste pas trop longtemps connecté ce soir !',
    date: '28 Oct 1999',
    body: 'Coucou, Mamie essaie d’appeler depuis 20h mais la ligne sonne occupé !! Déconnecte le modem avant 21h stp. Bisous.',
  },
];
