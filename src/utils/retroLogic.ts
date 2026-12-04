import { ChatMessage, ChatUser, PollOption, RetroPage } from '../types/retro';

/**
 * Normalise une chaîne pour la recherche tolérante aux accents et à la casse.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Recherche dans le catalogue de sites rétro français (utilisé par Google 1998 et Lycos 1999).
 */
export function searchRetroSites(
  query: string,
  pages: RetroPage[],
  scope: 'all' | 'web' | 'annuaire' | 'multimania' = 'all'
): RetroPage[] {
  const normalizedQuery = normalizeText(query);
  const filteredByScope =
    scope === 'all'
      ? pages
      : scope === 'web'
        ? pages
        : pages.filter((p) => p.scope === scope);

  if (!normalizedQuery) {
    return filteredByScope;
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const scored = filteredByScope
    .map((page) => {
      const titleNorm = normalizeText(page.title);
      const snippetNorm = normalizeText(page.snippet);
      const urlNorm = normalizeText(page.url);
      const categoryNorm = normalizeText(page.category);
      const keywordsNorm = page.keywords.map(normalizeText).join(' ');

      let score = 0;
      for (const token of tokens) {
        if (titleNorm.includes(token)) score += 10;
        if (keywordsNorm.includes(token)) score += 7;
        if (categoryNorm.includes(token)) score += 5;
        if (urlNorm.includes(token)) score += 4;
        if (snippetNorm.includes(token)) score += 3;
      }

      if (titleNorm.includes(normalizedQuery)) score += 12;

      return { page, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.page.hitCounter - a.page.hitCounter);

  return scored.map((item) => item.page);
}

/**
 * Extrait un identifiant YouTube valide (11 caractères) depuis une URL complète,
 * un lien youtu.be, un lien shorts/embed ou un ID brut.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // ID brut de 11 caractères
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // URLs YouTube classiques
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Calcule la note moyenne 5 étoiles en intégrant l'éventuel vote local de l'utilisateur.
 */
export function calculateAverageRating(
  baseRating: number,
  baseCount: number,
  userRating: number | null
): { average: number; totalRatings: number } {
  if (!userRating || userRating < 1 || userRating > 5) {
    return {
      average: Math.round(baseRating * 100) / 100,
      totalRatings: baseCount,
    };
  }
  const totalRatings = baseCount + 1;
  const average = (baseRating * baseCount + userRating) / totalRatings;
  return {
    average: Math.round(average * 100) / 100,
    totalRatings,
  };
}

/**
 * Calcule les pourcentages du sondage Lycos 1999.
 */
export function calculatePollPercentages(
  options: PollOption[]
): { id: string; label: string; votes: number; percent: number }[] {
  const total = options.reduce((sum, opt) => sum + opt.votes, 0);
  return options.map((opt) => ({
    ...opt,
    percent: total === 0 ? 0 : Math.round((opt.votes / total) * 100),
  }));
}

export interface ParsedEmoticonPart {
  type: 'text' | 'smiley';
  value: string;
  code?: 'smile' | 'wink' | 'tongue' | 'grin' | 'sad' | 'surprised' | 'heart';
}

const SMILEY_REGEX = /(:-?\)|;-?\)|[:;]-?[Pp]|[:;]-?[Dd]|:-?\(|:-?[Oo]|<3)/g;

/**
 * Découpe un message Carachat en segments texte et smileys rétro jaunes.
 */
export function tokenizeCarachatEmoticons(text: string): ParsedEmoticonPart[] {
  const parts: ParsedEmoticonPart[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(SMILEY_REGEX)) {
    const index = match.index ?? 0;
    const token = match[0];

    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) });
    }

    let code: ParsedEmoticonPart['code'] = 'smile';
    if (token === '<3') code = 'heart';
    else if (token.endsWith('P') || token.endsWith('p')) code = 'tongue';
    else if (token.endsWith('D') || token.endsWith('d')) code = 'grin';
    else if (token.endsWith('(')) code = 'sad';
    else if (token.endsWith('O') || token.endsWith('o')) code = 'surprised';
    else if (token.startsWith(';')) code = 'wink';

    parts.push({ type: 'smiley', value: token, code });
    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }];
}

/**
 * Parse une saisie utilisateur Carachat (détecte /me et formate l'horodatage [HH:MM]).
 */
export function parseCarachatInput(
  rawText: string,
  sender: string,
  senderColor: string,
  now: Date = new Date()
): ChatMessage | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const time = `${hh}:${mm}`;
  const id = `msg-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`;

  if (/^\/me\s+/i.test(trimmed)) {
    return {
      id,
      time,
      sender,
      senderColor,
      text: trimmed.replace(/^\/me\s+/i, ''),
      isAction: true,
    };
  }

  return {
    id,
    time,
    sender,
    senderColor,
    text: trimmed,
    isAction: false,
  };
}

/**
 * Moteur conversationnel 100 % autonome (style Carachat 1999-2000) qui réagit
 * au message de l'utilisateur en français authentique de l'époque.
 */
export function generateCarachatReply(
  roomName: string,
  userMessage: string,
  userPseudo: string,
  roomUsers: ChatUser[],
  seed: number = 0
): { sender: ChatUser; text: string; isAction?: boolean } {
  const norm = normalizeText(userMessage);
  const candidates = roomUsers.filter((u) => u.pseudo !== userPseudo);
  const chosen =
    candidates.length > 0
      ? candidates[Math.abs(seed) % candidates.length]
      : {
          pseudo: 'Lola_du_34',
          age: 19,
          dept: '34',
          gender: 'F' as const,
          color: '#CC0066',
          status: 'En ligne',
          bio: 'Fan de Mylène Farmer et de chat le soir',
        };

  if (norm.includes('asv')) {
    return {
      sender: chosen,
      text: `${chosen.age} / ${chosen.gender} / ${chosen.dept} :) et toi ${userPseudo} ?`,
    };
  }
  if (norm.includes('salut') || norm.includes('coucou') || norm.includes('bonjour') || norm.includes('bjr') || norm.includes('slt')) {
    return {
      sender: chosen,
      text: `Slt ${userPseudo} !! Bienvenue sur ${roomName} :-D tu viens de quel dept ?`,
    };
  }
  if (norm.includes('56k') || norm.includes('modem') || norm.includes('forfait') || norm.includes('wanadoo') || norm.includes('aol') || norm.includes('telecom')) {
    return {
      sender: chosen,
      text: `M'en parle pas ${userPseudo}, ma mère vient de décrocher le téléphone ça m'a déco en plein téléchargement :(`,
    };
  }
  if (norm.includes('mp3') || norm.includes('napster') || norm.includes('winamp') || norm.includes('musique') || norm.includes('graver') || norm.includes('cd')) {
    return {
      sender: chosen,
      text: `J'ai lancé 3 MP3 sur Napster depuis 18h, encore 42 min pour un titre de Daft Punk en 128 kbps ;)`,
    };
  }
  if (norm.includes('ps1') || norm.includes('playstation') || norm.includes('ff7') || norm.includes('counter') || norm.includes('jeux') || norm.includes('zelda') || norm.includes('pokemon')) {
    return {
      sender: chosen,
      text: `Trop fort ! Moi je suis bloqué au CD2 de Final Fantasy VII, quelqu'un a la soluce sur JeuxVideo.com ? :-P`,
    };
  }
  if (norm.includes('2000') || norm.includes('bug')) {
    return {
      sender: chosen,
      text: `Mon oncle m'a dit de débrancher le PC avant minuit pour le bug de l'an 2000 lol :D`,
    };
  }
  if (norm.includes('59') || norm.includes('62') || norm.includes('nord') || norm.includes('lille')) {
    return {
      sender: chosen,
      text: `Ouais présent du 59 ! Il pleut sur Lille comme d'hab mais le modem 56k chauffe bien ;)`,
    };
  }
  if (norm.includes('pv') || norm.includes('prive')) {
    return {
      sender: chosen,
      text: `OK ${userPseudo}, clique sur mon pseudo dans la liste à droite pour venir en PV ;)`,
    };
  }

  const genericReplies = [
    `Carrément ${userPseudo} ! T'as un forfait combien d'heures ce mois-ci ? Moi 20h Libertysurf :-P`,
    `Haha pas mal ${userPseudo} :-D Quelqu'un a déjà testé le nouveau moteur Google ? Ça charge super vite en 56k !`,
    `lol c'est clair ! Sinon tu vas sur des pages perso MultiMania des fois ${userPseudo} ?`,
    `Moi j'écoute Skyrock en fond pendant que je grave un CD-R en 4x, faut surtout pas bouger la souris sinon ça plante :(`,
    `Sympa de te voir sur ${roomName} ${userPseudo} :) ASV ?`,
  ];

  return {
    sender: chosen,
    text: genericReplies[Math.abs(seed + userMessage.length) % genericReplies.length],
  };
}

/**
 * Construit un lien propre vers web.archive.org pour l'URL rétro affichée.
 */
export function buildWaybackUrl(retroUrl: string, timestamp: string = '19991128'): string {
  const cleanUrl = retroUrl.replace(/^https?:\/\//i, '');
  return `https://web.archive.org/web/${timestamp}/http://${cleanUrl}`;
}

/* --- Prompt 1 : Pure Logic for Hotmail, Babel Fish, MSN & Wanadoo --- */

/**
 * Calcule l'occupation en Mo d'une boîte Hotmail 1999 (plafond 2 Mo).
 */
export function calculateHotmailStorage(
  messages: { sizeKb: number }[],
  quotaMb: number = 2
): { usedMb: number; percent: number; label: string; isAlmostFull: boolean } {
  const totalKb = messages.reduce((sum, m) => sum + Math.max(0, m.sizeKb), 0);
  const usedMb = Math.round((totalKb / 1024) * 100) / 100;
  const percent = Math.min(100, Math.round((usedMb / quotaMb) * 100));
  const formattedUsed = usedMb.toFixed(1).replace('.', ',');
  return {
    usedMb,
    percent,
    label: `${formattedUsed} Mo / ${quotaMb} Mo utilisés`,
    isAlmostFull: percent >= 80,
  };
}

/**
 * Formate la durée consommée du forfait Wanadoo 50h et détecte le hors-forfait.
 */
export function formatWanadooForfait(
  totalSeconds: number,
  limitHours: number = 50
): { hours: number; minutes: number; seconds: number; label: string; percent: number; isOverLimit: boolean } {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const limitSeconds = limitHours * 3600;
  const percent = Math.min(100, Math.round((safeSeconds / limitSeconds) * 100));
  const isOverLimit = safeSeconds >= limitSeconds;
  const padMin = String(minutes).padStart(2, '0');
  return {
    hours,
    minutes,
    seconds,
    label: `${hours}h ${padMin}min / ${limitHours}h consommées`,
    percent,
    isOverLimit,
  };
}

const BABEL_PHRASE_BANK: Record<string, Record<string, string>> = {
  'fr-en': {
    'bonjour tout le monde': 'Good day all the world',
    'ca va bien': 'That goes well',
    'mon modem 56k rame': 'My modem 56k oars strongly',
    'ne decroche pas le telephone': 'Do not unhook the telephone',
    'je surfe sur internet': 'I board-surf on the Internet',
    'j ai un forfait wanadoo': 'I have a forfeit Wanadoo',
    'c est de la balle': 'It is of the bullet',
    'lache tes coms': 'Release your coms!',
    'le bug de l an 2000 arrive': 'The insect of the year 2000 arrives',
  },
  'en-fr': {
    'hello world': 'Allô le monde',
    'how are you': 'Comment êtes-vous',
    'surfing the web': 'Surfage de la toile d araignée',
    'you have got mail': 'Vous avez obtenu courrier postal',
    'all your base are belong to us': 'Toute votre base sont appartenir à nous',
    'the matrix has you': 'La matrice possède vous',
  },
  'fr-es': {
    'bonjour tout le monde': 'Buenos días todo el mundo',
    'mon modem 56k rame': 'Mi módem 56k rema muy lento',
    'ne decroche pas le telephone': 'No descuelgues el teléfono',
    'je surfe sur internet': 'Yo hago tabla en el Internet',
    'c est de la balle': 'Esto es de la pelota',
  },
  'es-fr': {
    'hola mundo': 'Salut monde',
    'como estas': 'Comment es-tu',
    'mi modem es lento': 'Mon modem est lent',
  },
  'fr-de': {
    'bonjour tout le monde': 'Guten Tag alle die Welt',
    'mon modem 56k rame': 'Mein Modem 56k rudert stark',
    'ne decroche pas le telephone': 'Nehmen Sie nicht das Telefon ab',
    'je surfe sur internet': 'Ich wellenreite auf dem Internet',
  },
  'de-fr': {
    'hallo welt': 'Allô monde',
    'wie geht es dir': 'Comment marche-t-il à toi',
    'mein computer ist langsam': 'Mon calculateur est lent',
  },
};

const WORD_GLOSSARIES: Record<string, Record<string, string>> = {
  'fr-en': {
    bonjour: 'good-day',
    salut: 'salutation',
    merci: 'thankings',
    mon: 'my',
    ma: 'my',
    mes: 'my',
    le: 'the',
    la: 'the',
    les: 'the',
    un: 'one',
    une: 'one',
    je: 'I',
    tu: 'thou',
    il: 'he',
    elle: 'she',
    nous: 'we',
    vous: 'you',
    suis: 'am',
    est: 'is',
    sont: 'are',
    aime: 'love',
    ordinateur: 'computer-machine',
    modem: 'modem',
    internet: 'Inter-net',
    site: 'website-place',
    musique: 'music',
    ami: 'friend',
    amis: 'friends',
    telephone: 'telephone',
    bug: 'insect-bug',
    chat: 'cat-chat',
    rame: 'oars',
    vite: 'fastly',
    cool: 'fresh-cool',
    super: 'superb',
    beaucoup: 'much-lot',
    très: 'very',
    tres: 'very',
    dans: 'inside',
    avec: 'with',
    pour: 'for',
    et: 'and',
    pas: 'not-step',
    ne: 'not',
  },
  'en-fr': {
    hello: 'allô',
    hi: 'salut',
    world: 'monde',
    my: 'mon',
    the: 'le',
    computer: 'calculateur',
    web: 'toile',
    surf: 'surfage',
    friend: 'ami',
    music: 'musique',
    mail: 'courrier',
    is: 'est',
    very: 'très',
    good: 'bon',
    fast: 'rapide',
    slow: 'lent',
    love: 'amour',
    you: 'vous',
    i: 'je',
    have: 'avez',
    a: 'un',
  },
  'fr-es': {
    bonjour: 'buenos-días',
    salut: 'hola',
    merci: 'gracias',
    mon: 'mi',
    le: 'el',
    la: 'la',
    ordinateur: 'ordenador',
    modem: 'módem',
    internet: 'Internet',
    musique: 'música',
    ami: 'amigo',
    telephone: 'teléfono',
    vite: 'rápido',
    super: 'súper',
    je: 'yo',
    suis: 'soy',
    aime: 'amo',
  },
  'es-fr': {
    hola: 'salut',
    mundo: 'monde',
    gracias: 'merci',
    mi: 'mon',
    el: 'le',
    la: 'la',
    amigo: 'ami',
    musica: 'musique',
    ordenador: 'ordinateur',
    lento: 'lent',
  },
  'fr-de': {
    bonjour: 'guten-Tag',
    salut: 'hallo',
    merci: 'danke',
    mon: 'mein',
    le: 'der',
    la: 'die',
    ordinateur: 'Rechner',
    modem: 'Modem',
    internet: 'Internet',
    musique: 'Musik',
    ami: 'Freund',
    telephone: 'Telefon',
    je: 'ich',
    suis: 'bin',
    aime: 'liebe',
  },
  'de-fr': {
    hallo: 'allô',
    welt: 'monde',
    danke: 'merci',
    mein: 'mon',
    computer: 'ordinateur',
    musik: 'musique',
    freund: 'ami',
    langsam: 'lent',
  },
};

/**
 * Traducteur rétro Babel Fish 1999 (banque de phrases cultes + traduction mot-à-mot un peu bancale).
 */
export function translateBabelFish(input: string, direction: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const normalized = normalizeText(trimmed).replace(/[’']/g, ' ').replace(/[!?.,;:]/g, '').replace(/\s+/g, ' ');
  const phraseDict = BABEL_PHRASE_BANK[direction] || {};
  if (phraseDict[normalized]) {
    return phraseDict[normalized];
  }

  const glossary = WORD_GLOSSARIES[direction] || {};
  const tokens = trimmed.split(/(\s+|[.,!?;:']+)/);
  const translated = tokens
    .map((tok) => {
      if (!tok || /^\s+$/.test(tok) || /^[.,!?;:']+$/.test(tok)) return tok;
      const key = normalizeText(tok);
      if (glossary[key]) {
        const mapped = glossary[key];
        return tok[0] === tok[0].toUpperCase() ? mapped.charAt(0).toUpperCase() + mapped.slice(1) : mapped;
      }
      return tok;
    })
    .join('');

  return translated;
}

/**
 * Génère une réponse MSN Messenger 2002-2004 contextuelle (langage SMS léger + smileys).
 */
export function generateMsnReply(
  userMessage: string,
  contactReplies: string[],
  seed: number = 0,
  isWizzReaction: boolean = false
): string {
  if (isWizzReaction) {
    const wizzReplies = [
      'Aïe !! Arrête avec les Wizz mdr mon PC rame déjà :-P',
      'Oulaaa j\'suis là tkt pas !! ;) pk tu me wizz ??',
      'MDR le wizz !! Attends 2 sec j\'étais sur Skyblog :D',
    ];
    return wizzReplies[Math.abs(seed) % wizzReplies.length];
  }

  const norm = normalizeText(userMessage);
  if (norm.includes('salut') || norm.includes('slt') || norm.includes('cc') || norm.includes('coucou')) {
    return 'Ccou !! Cv bien ? T\'écoutes quoi sur Winamp là ? :-D';
  }
  if (norm.includes('skyblog') || norm.includes('coms') || norm.includes('blog')) {
    return 'Trop stylé ton Skyblog !! J\'viens de te lâcher 5 coms, rends-les stp ;) <3';
  }
  if (norm.includes('musique') || norm.includes('daft') || norm.includes('linkin') || norm.includes('mp3') || norm.includes('emule')) {
    return 'Grave !! Moi j\'ai mis Linkin Park en pseudo perso ♫ mon téléchargement eMule est à 78% :)';
  }
  if (norm.includes('cours') || norm.includes('lycee') || norm.includes('college') || norm.includes('devoirs') || norm.includes('math')) {
    return 'Pff m\'en parle pas j\'ai un DS demain :( on fait une partie de Counter-Strike après ?';
  }

  if (contactReplies.length > 0) {
    return contactReplies[Math.abs(seed + userMessage.length) % contactReplies.length];
  }
  return 'Mdrrr tkt ;) on se reparle tout à l\'heure, ma mère a besoin du tel !';
}

/* --- Prompt 2 : Pure Logic for AOL, ICQ, Copains d'avant, eMule & Napster --- */

/**
 * Résout un Mot-Clé AOL France (CINEMA, MUSIQUE, CHAT, FORFAIT...).
 */
export function resolveAolKeyword(rawKeyword: string): 'CINEMA' | 'MUSIQUE' | 'CHAT' | 'FORFAIT' | 'MAIL' | 'UNKNOWN' {
  const norm = normalizeText(rawKeyword).toUpperCase();
  if (norm.includes('CINE') || norm.includes('FILM') || norm.includes('MATRIX')) return 'CINEMA';
  if (norm.includes('MUSIQ') || norm.includes('MP3') || norm.includes('RADIO')) return 'MUSIQUE';
  if (norm.includes('CHAT') || norm.includes('SALON') || norm.includes('RENCONTRE')) return 'CHAT';
  if (norm.includes('FORFAIT') || norm.includes('50H') || norm.includes('CD') || norm.includes('FACTURE')) return 'FORFAIT';
  if (norm.includes('MAIL') || norm.includes('COURRIER') || norm.includes('BOITE')) return 'MAIL';
  return 'UNKNOWN';
}

/**
 * Génère une réponse ICQ 98/99 en français d'époque.
 */
export function generateIcqReply(userMessage: string, contactReplies: string[], seed: number = 0): string {
  const norm = normalizeText(userMessage);
  if (norm.includes('uin') || norm.includes('numero')) {
    return 'Note bien mon UIN dans ton agenda papier, je change souvent de PC ! :)';
  }
  if (norm.includes('uh') || norm.includes('son')) {
    return 'Haha le petit "Uh-Oh!" d ICQ s entend dans toute la maison le soir !';
  }
  if (norm.includes('salut') || norm.includes('hello') || norm.includes('coucou') || norm.includes('slt')) {
    return 'Salut ! Toujours connecté en 56k ? Tu as vu le nouveau site Yahoo France ?';
  }
  if (contactReplies.length > 0) {
    return contactReplies[Math.abs(seed + userMessage.length) % contactReplies.length];
  }
  return 'Bien reçu ! Mon ICQ 98b clignote dans la barre des tâches Windows 98 ;)';
}

/**
 * Filtre les établissements Copains d'avant par ville et année (1990-2002).
 */
export function filterCopainsSchools<T extends { city: string; year: number; name: string }>(
  schools: T[],
  cityFilter: string,
  yearFilter: string,
  query: string = ''
): T[] {
  const normQ = normalizeText(query);
  return schools.filter((s) => {
    const matchCity = !cityFilter || cityFilter === 'ALL' || normalizeText(s.city) === normalizeText(cityFilter);
    const matchYear = !yearFilter || yearFilter === 'ALL' || String(s.year) === yearFilter;
    const matchQuery =
      !normQ || normalizeText(s.name).includes(normQ) || normalizeText(s.city).includes(normQ);
    return matchCity && matchYear && matchQuery;
  });
}

/**
 * Recherche P2P générique pour eMule et Napster (insensible aux accents et à la casse).
 */
export function filterRetroCatalog<T extends { name: string; category?: string; artist?: string; title?: string }>(
  items: T[],
  query: string,
  categoryFilter: string = 'ALL'
): T[] {
  const normQ = normalizeText(query);
  const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
  return items.filter((item) => {
    if (categoryFilter !== 'ALL' && item.category && item.category !== categoryFilter) {
      return false;
    }
    if (tokens.length === 0) return true;
    const haystack = normalizeText(
      `${item.name} ${item.artist ?? ''} ${item.title ?? ''} ${item.category ?? ''}`
    );
    return tokens.every((tok) => haystack.includes(tok));
  });
}

/* --- Prompt 3 : Pure Logic for Winamp, JeuxVideo.com, eBay, Prizee & Minitel --- */

/**
 * Clamp sécurisé du gain d'égaliseur Winamp (-12 dB à +12 dB).
 */
export function computeWinampEqGain(rawDb: number): number {
  if (!Number.isFinite(rawDb)) return 0;
  return Math.max(-12, Math.min(12, Math.round(rawDb)));
}

/**
 * Filtre les codes de triche ETAJV (JeuxVideo.com 1999) par console et mot-clé.
 */
export function filterEtajvCheats<T extends { game: string; console: string; code: string; effect: string }>(
  cheats: T[],
  consoleFilter: string,
  query: string
): T[] {
  const normQ = normalizeText(query);
  return cheats.filter((c) => {
    const matchConsole = !consoleFilter || consoleFilter === 'ALL' || c.console === consoleFilter;
    const matchQuery =
      !normQ ||
      normalizeText(`${c.game} ${c.console} ${c.code} ${c.effect}`).includes(normQ);
    return matchConsole && matchQuery;
  });
}

/**
 * Place une enchère en Francs (FRF) sur eBay 2000 et vérifie le porte-monnaie fictif.
 */
export function placeEbayBid(
  currentPriceFrf: number,
  bidAmountFrf: number,
  walletFrf: number,
  minStepFrf: number = 20
): { ok: boolean; error?: string; nextPriceFrf: number; nextWalletFrf: number } {
  const minRequired = currentPriceFrf + minStepFrf;
  if (!Number.isFinite(bidAmountFrf) || bidAmountFrf < minRequired) {
    return {
      ok: false,
      error: `Enchère minimum requise : ${minRequired} F (+${minStepFrf} F).`,
      nextPriceFrf: currentPriceFrf,
      nextWalletFrf: walletFrf,
    };
  }
  if (bidAmountFrf > walletFrf) {
    return {
      ok: false,
      error: `Fonds insuffisants (${walletFrf} F disponibles dans votre porte-monnaie).`,
      nextPriceFrf: currentPriceFrf,
      nextWalletFrf: walletFrf,
    };
  }
  return {
    ok: true,
    nextPriceFrf: Math.round(bidAmountFrf),
    nextWalletFrf: Math.round(walletFrf - bidAmountFrf),
  };
}

/**
 * Calcule le gain en Bubz d'un ticket à gratter Prizee « Bubulle » (3 symboles identiques = jackpot).
 */
export function calculateBubzReward(symbols: string[]): { bubz: number; label: string } {
  const counts: Record<string, number> = {};
  for (const s of symbols) {
    counts[s] = (counts[s] || 0) + 1;
  }
  const maxMatch = Math.max(0, ...Object.values(counts));
  if (maxMatch >= 3) {
    return { bubz: 2.5, label: 'JACKPOT BUBULLE ! 3 symboles identiques : +2,50 Bubz !' };
  }
  if (maxMatch === 2) {
    return { bubz: 0.75, label: 'Bravo ! 2 symboles identiques : +0,75 Bubz !' };
  }
  return { bubz: 0.2, label: 'Lot de consolation Prizee : +0,20 Bubz !' };
}

/**
 * Résout un code 3615 Minitel (SOMMAIRE, METEO, SNCF, HOROSCOPE, ANNUAIRE, BLAGUES).
 */
export function resolveMinitelCode(
  rawInput: string
): 'SOMMAIRE' | 'METEO' | 'SNCF' | 'HOROSCOPE' | 'ANNUAIRE' | 'BLAGUES' | 'UNKNOWN' {
  const cleaned = normalizeText(rawInput)
    .replace(/^3615\s*/, '')
    .toUpperCase()
    .trim();
  if (!cleaned || cleaned === 'SOMMAIRE' || cleaned === 'MENU' || cleaned === 'AIDE') return 'SOMMAIRE';
  if (cleaned.includes('METEO')) return 'METEO';
  if (cleaned.includes('SNCF') || cleaned.includes('TRAIN') || cleaned.includes('TGV')) return 'SNCF';
  if (cleaned.includes('HORO') || cleaned.includes('ASTRO')) return 'HOROSCOPE';
  if (cleaned.includes('ANNU') || cleaned.includes('PAGES') || cleaned.includes('TEL')) return 'ANNUAIRE';
  if (cleaned.includes('BLAG') || cleaned.includes('HUMOUR')) return 'BLAGUES';
  return 'UNKNOWN';
}



