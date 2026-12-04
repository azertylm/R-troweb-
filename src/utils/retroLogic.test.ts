import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWaybackUrl,
  calculateAverageRating,
  calculateBubzReward,
  calculateHotmailStorage,
  calculatePollPercentages,
  computeWinampEqGain,
  extractYouTubeId,
  filterCopainsSchools,
  filterEtajvCheats,
  filterRetroCatalog,
  formatWanadooForfait,
  generateCarachatReply,
  generateIcqReply,
  generateMsnReply,
  parseCarachatInput,
  placeEbayBid,
  resolveAolKeyword,
  resolveMinitelCode,
  searchRetroSites,
  tokenizeCarachatEmoticons,
  translateBabelFish,
} from './retroLogic';
import { RetroPage } from '../types/retro';

const SAMPLE_PAGES: RetroPage[] = [
  {
    slug: 'wanadoo',
    title: 'Wanadoo - Bienvenue sur le portail Internet',
    url: 'http://www.wanadoo.fr/',
    snippet: 'Votre fournisseur accès 56k France Télécom et messagerie.',
    sizeKb: 18,
    date: '14 Oct 1999',
    category: 'Informatique & Internet',
    scope: 'web',
    keywords: ['wanadoo', '56k', 'france telecom', 'internet'],
    theme: {
      bg: '#FFFFFF',
      headerBg: '#FF6600',
      headerText: '#FFFFFF',
      accent: '#003399',
      sidebarBg: '#FFF3E0',
    },
    marqueeText: 'Forfait 50 heures!',
    hitCounter: 145280,
    badgeText: '800x600',
    sidebarLinks: [],
    sections: [],
    waybackUrl: 'https://web.archive.org/web/19991014/http://www.wanadoo.fr/',
  },
  {
    slug: 'multimania-ff7',
    title: 'Page Perso FF7 — Soluce Complète',
    url: 'http://www.multimania.fr/cloud77/ff7/',
    snippet: 'Toutes les matérias et chocobos dorés sur PlayStation.',
    sizeKb: 24,
    date: '02 Nov 1999',
    category: 'Jeux Vidéo',
    scope: 'multimania',
    keywords: ['final fantasy', 'ff7', 'soluce', 'playstation', 'multimania'],
    theme: {
      bg: '#000033',
      headerBg: '#000080',
      headerText: '#FFFF00',
      accent: '#00CCFF',
      sidebarBg: '#001144',
    },
    marqueeText: 'Bienvenue sur ma page perso!',
    hitCounter: 4820,
    badgeText: 'Netscape 4',
    sidebarLinks: [],
    sections: [],
    waybackUrl: 'https://web.archive.org/web/19991102/http://www.multimania.fr/',
  },
];

test('searchRetroSites matches accents-insensitively and respects scope', () => {
  const res1 = searchRetroSites('télécom', SAMPLE_PAGES, 'all');
  assert.equal(res1.length, 1);
  assert.equal(res1[0].slug, 'wanadoo');

  const res2 = searchRetroSites('ff7', SAMPLE_PAGES, 'multimania');
  assert.equal(res2.length, 1);
  assert.equal(res2[0].slug, 'multimania-ff7');

  const res3 = searchRetroSites('wanadoo', SAMPLE_PAGES, 'multimania');
  assert.equal(res3.length, 0);
});

test('extractYouTubeId parses watch URLs, short links, shorts, embeds, and raw IDs', () => {
  assert.equal(extractYouTubeId('jNQXAC9IVRw'), 'jNQXAC9IVRw');
  assert.equal(
    extractYouTubeId('https://www.youtube.com/watch?v=dMH0bHeiRNg&feature=related'),
    'dMH0bHeiRNg'
  );
  assert.equal(extractYouTubeId('https://youtu.be/KmtzQCSh6xk?t=12'), 'KmtzQCSh6xk');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/J---aiyznGQ'), 'J---aiyznGQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/_OBlgSz8sSM'), '_OBlgSz8sSM');
  assert.equal(extractYouTubeId('not a youtube link'), null);
});

test('calculateAverageRating computes updated 5-star average cleanly', () => {
  assert.deepEqual(calculateAverageRating(4.5, 100, null), {
    average: 4.5,
    totalRatings: 100,
  });
  const updated = calculateAverageRating(4.0, 3, 5);
  assert.equal(updated.totalRatings, 4);
  assert.equal(updated.average, 4.25);
});

test('calculatePollPercentages computes integer percentages summing sensibly', () => {
  const out = calculatePollPercentages([
    { id: 'a', label: 'Oui', votes: 30 },
    { id: 'b', label: 'Non', votes: 70 },
  ]);
  assert.equal(out[0].percent, 30);
  assert.equal(out[1].percent, 70);

  const empty = calculatePollPercentages([{ id: 'a', label: 'Oui', votes: 0 }]);
  assert.equal(empty[0].percent, 0);
});

test('tokenizeCarachatEmoticons splits text and classic emoticons', () => {
  const parts = tokenizeCarachatEmoticons('Salut :) ça va ;-P ?');
  assert.equal(parts.length, 5);
  assert.equal(parts[1].type, 'smiley');
  assert.equal(parts[1].code, 'smile');
  assert.equal(parts[3].type, 'smiley');
  assert.equal(parts[3].code, 'tongue');
});

test('parseCarachatInput handles /me actions and trims empty input', () => {
  assert.equal(parseCarachatInput('   ', 'Matrix_99', '#0000FF'), null);

  const fixedDate = new Date('2000-05-11T21:07:00Z');
  const normal = parseCarachatInput('Salut tout le monde !', 'Matrix_99', '#0000FF', fixedDate);
  assert.ok(normal);
  assert.equal(normal.isAction, false);
  assert.equal(normal.text, 'Salut tout le monde !');

  const action = parseCarachatInput('/me boit un Orangina', 'Matrix_99', '#0000FF', fixedDate);
  assert.ok(action);
  assert.equal(action.isAction, true);
  assert.equal(action.text, 'boit un Orangina');
});

test('generateCarachatReply responds contextually to ASV and 56k messages', () => {
  const users = [
    {
      pseudo: 'DJ_Techno59',
      age: 21,
      dept: '59',
      gender: 'H' as const,
      color: '#003399',
      status: 'En ligne',
      bio: 'Trance & Winamp',
    },
  ];
  const asvReply = generateCarachatReply('#Accueil', 'ASV ?', 'Matrix_99', users, 0);
  assert.equal(asvReply.sender.pseudo, 'DJ_Techno59');
  assert.match(asvReply.text, /21 \/ H \/ 59/);

  const modemReply = generateCarachatReply('#Accueil', 'mon modem 56k rame', 'Matrix_99', users, 0);
  assert.match(modemReply.text, /téléphone|déco/i);
});

test('buildWaybackUrl formats archive links properly', () => {
  assert.equal(
    buildWaybackUrl('http://www.lycos.fr/annuaire/', '19991128'),
    'https://web.archive.org/web/19991128/http://www.lycos.fr/annuaire/'
  );
});

test('calculateHotmailStorage formats Mo usage out of 2 Mo quota', () => {
  const res = calculateHotmailStorage([{ sizeKb: 600 }, { sizeKb: 628 }], 2);
  assert.equal(res.usedMb, 1.2);
  assert.equal(res.percent, 60);
  assert.equal(res.label, '1,2 Mo / 2 Mo utilisés');
  assert.equal(res.isAlmostFull, false);

  const high = calculateHotmailStorage([{ sizeKb: 1800 }], 2);
  assert.equal(high.isAlmostFull, true);
});

test('formatWanadooForfait computes hours, minutes, and detects hors-forfait', () => {
  const normal = formatWanadooForfait(32 * 3600 + 14 * 60 + 5, 50);
  assert.equal(normal.hours, 32);
  assert.equal(normal.minutes, 14);
  assert.equal(normal.label, '32h 14min / 50h consommées');
  assert.equal(normal.isOverLimit, false);

  const over = formatWanadooForfait(50 * 3600 + 120, 50);
  assert.equal(over.isOverLimit, true);
  assert.equal(over.percent, 100);
});

test('translateBabelFish translates cult phrases and word-by-word fallback', () => {
  assert.equal(translateBabelFish('Mon modem 56k rame', 'fr-en'), 'My modem 56k oars strongly');
  assert.equal(translateBabelFish('All your base are belong to us', 'en-fr'), 'Toute votre base sont appartenir à nous');
  assert.match(translateBabelFish('Bonjour mon ami', 'fr-en'), /Good-day my friend/i);
  assert.equal(translateBabelFish('   ', 'fr-en'), '');
});

test('generateMsnReply responds to WIZZ and Skyblog keywords', () => {
  const wizz = generateMsnReply('', [], 0, true);
  assert.match(wizz, /wizz/i);

  const sky = generateMsnReply('Va voir mon skyblog stp', [], 1, false);
  assert.match(sky, /Skyblog/i);
});

test('resolveAolKeyword maps cult AOL France keywords accurately', () => {
  assert.equal(resolveAolKeyword('CINEMA'), 'CINEMA');
  assert.equal(resolveAolKeyword('cinéma matrix'), 'CINEMA');
  assert.equal(resolveAolKeyword('musique'), 'MUSIQUE');
  assert.equal(resolveAolKeyword('Chat'), 'CHAT');
  assert.equal(resolveAolKeyword('forfait 50h'), 'FORFAIT');
  assert.equal(resolveAolKeyword('boite mail'), 'MAIL');
  assert.equal(resolveAolKeyword('inexistant'), 'UNKNOWN');
});

test('generateIcqReply responds to UIN, Uh-Oh, and greetings', () => {
  assert.match(generateIcqReply('C est quoi ton UIN ?', [], 0), /UIN/i);
  assert.match(generateIcqReply('J adore le son uh oh', [], 0), /Uh-Oh/i);
  assert.match(generateIcqReply('Salut ca va ?', [], 0), /56k|Yahoo/i);
  assert.equal(generateIcqReply('test', ['Coucou ICQ'], 0), 'Coucou ICQ');
});

test('filterCopainsSchools filters by city, year, and free query', () => {
  const schools = [
    { city: 'Lille', year: 1997, name: 'Collège Paul Verlaine' },
    { city: 'Roncq', year: 1995, name: 'Collège Paul Éluard' },
    { city: 'Montpellier', year: 2000, name: 'Lycée Joffre' },
  ];
  assert.equal(filterCopainsSchools(schools, 'Lille', 'ALL').length, 1);
  assert.equal(filterCopainsSchools(schools, 'ALL', '1995')[0].city, 'Roncq');
  assert.equal(filterCopainsSchools(schools, 'ALL', 'ALL', 'joffre').length, 1);
});

test('filterRetroCatalog filters P2P catalogs accent-insensitively and by category', () => {
  const catalog = [
    { name: 'Daft_Punk_-_Around_The_World.mp3', category: 'Audio', artist: 'Daft Punk' },
    { name: 'Matrix_1999_FR_DivX.avi', category: 'Vidéo' },
  ];
  assert.equal(filterRetroCatalog(catalog, 'daft', 'ALL').length, 1);
  assert.equal(filterRetroCatalog(catalog, 'matrix', 'Vidéo').length, 1);
  assert.equal(filterRetroCatalog(catalog, 'matrix', 'Audio').length, 0);
});

test('computeWinampEqGain clamps EQ gain to [-12, 12] dB', () => {
  assert.equal(computeWinampEqGain(18), 12);
  assert.equal(computeWinampEqGain(-25), -12);
  assert.equal(computeWinampEqGain(4.6), 5);
});

test('filterEtajvCheats filters by console and search keyword', () => {
  const cheats = [
    { game: 'Tomb Raider II', console: 'PlayStation', code: 'L1 R1', effect: 'Toutes les armes' },
    { game: 'Pokémon Rouge/Bleu', console: 'Game Boy', code: 'Cramois’Île', effect: 'MissingNo' },
  ];
  assert.equal(filterEtajvCheats(cheats, 'Game Boy', '').length, 1);
  assert.equal(filterEtajvCheats(cheats, 'ALL', 'missingno')[0].game, 'Pokémon Rouge/Bleu');
});

test('placeEbayBid validates minimum increment and Francs wallet', () => {
  const ok = placeEbayBid(450, 500, 5000, 20);
  assert.equal(ok.ok, true);
  assert.equal(ok.nextPriceFrf, 500);
  assert.equal(ok.nextWalletFrf, 4500);

  const tooLow = placeEbayBid(450, 460, 5000, 20);
  assert.equal(tooLow.ok, false);

  const tooPoor = placeEbayBid(450, 5500, 5000, 20);
  assert.equal(tooPoor.ok, false);
});

test('calculateBubzReward scores 3-of-a-kind jackpot vs pair vs consolation', () => {
  assert.equal(calculateBubzReward(['🐠', '🐠', '🐠']).bubz, 2.5);
  assert.equal(calculateBubzReward(['🐠', '⭐', '🐠']).bubz, 0.75);
  assert.equal(calculateBubzReward(['🐠', '⭐', '💎']).bubz, 0.2);
});

test('resolveMinitelCode routes 3615 service codes cleanly', () => {
  assert.equal(resolveMinitelCode('3615 METEO'), 'METEO');
  assert.equal(resolveMinitelCode('sncf'), 'SNCF');
  assert.equal(resolveMinitelCode('3615 HOROSCOPE'), 'HOROSCOPE');
  assert.equal(resolveMinitelCode('3615 ANNUAIRE'), 'ANNUAIRE');
  assert.equal(resolveMinitelCode('3615 BLAGUES'), 'BLAGUES');
  assert.equal(resolveMinitelCode('3615 SOMMAIRE'), 'SOMMAIRE');
  assert.equal(resolveMinitelCode('3615 INCONNU'), 'UNKNOWN');
});



