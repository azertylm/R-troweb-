export interface EbayAuctionItem {
  id: string;
  title: string;
  category: 'Téléphonie' | 'Jeux Vidéo' | 'Collection' | 'High-Tech' | 'Sport';
  condition: string;
  currentPriceFrf: number;
  bidsCount: number;
  highestBidder: string;
  seller: string;
  endsIn: string;
  motif: 'nokia' | 'gbc' | 'tamagotchi' | 'charizard' | 'walkman' | 'ps1' | 'modem' | 'ballon';
  description: string;
}

export const INITIAL_EBAY_WALLET_FRF = 5000;

export const INITIAL_EBAY_ITEMS: EbayAuctionItem[] = [
  {
    id: 'eb-nokia',
    title: 'Nokia 3310 débloqué + chargeur + jeu Snake II',
    category: 'Téléphonie',
    condition: 'Très bon état (coque bleu nuit)',
    currentPriceFrf: 480,
    bidsCount: 7,
    highestBidder: 'Mobistar_59',
    seller: 'TelShop_Paris (★ 42)',
    endsIn: '2h 14min',
    motif: 'nokia',
    description: 'Le téléphone incassable par excellence ! Batterie tient 5 jours, sonneries composables et Snake II inclus.',
  },
  {
    id: 'eb-gbc',
    title: 'Game Boy Color Violet Transparent + Pokémon Version Bleu',
    category: 'Jeux Vidéo',
    condition: 'Complet en boîte avec notice',
    currentPriceFrf: 520,
    bidsCount: 11,
    highestBidder: 'Tortank_75',
    seller: 'RetroGamer69 (★ 88)',
    endsIn: '1h 05min',
    motif: 'gbc',
    description: 'Console testée, cache-piles présent ! Sauvegarde Pokémon Bleu encore active avec Tortank niveau 62.',
  },
  {
    id: 'eb-tama',
    title: 'Tamagotchi original Bandai 1997 (Coque jaune)',
    category: 'Collection',
    condition: 'Neuf sous blister d’origine',
    currentPriceFrf: 180,
    bidsCount: 5,
    highestBidder: 'Celine_34',
    seller: 'JaponImport (★ 19)',
    endsIn: '4h 30min',
    motif: 'tamagotchi',
    description: 'Authentique animal virtuel japonais Bandai avec chaînette et piles bouton neuves.',
  },
  {
    id: 'eb-dracaufeu',
    title: 'Carte Pokémon Dracaufeu 1ère Édition Holographique (FR)',
    category: 'Collection',
    condition: 'État neuf sous pochette plastique',
    currentPriceFrf: 850,
    bidsCount: 19,
    highestBidder: 'Sacha_Pro',
    seller: 'CartesRares_31 (★ 64)',
    endsIn: '42min',
    motif: 'charizard',
    description: 'Set de Base Wizards of the Coast 1999, 120 PV, Danse Flamme 100 ! Très recherchée.',
  },
  {
    id: 'eb-walkman',
    title: 'Walkman Sony cassettes Auto-Reverse + casque mousse',
    category: 'High-Tech',
    condition: 'Occasion — fonctionne parfaitement',
    currentPriceFrf: 240,
    bidsCount: 4,
    highestBidder: 'K7_Lover',
    seller: 'HiFi_Lyon (★ 31)',
    endsIn: '6h 10min',
    motif: 'walkman',
    description: 'Baladeur Sony Mega Bass avec clip ceinture. Fourni avec une cassette TDK D90 vierge.',
  },
  {
    id: 'eb-ps1',
    title: 'PlayStation 1 (PSX) + 2 manettes DualShock + Carte mémoire',
    category: 'Jeux Vidéo',
    condition: 'Excellent état + câbles Péritel',
    currentPriceFrf: 690,
    bidsCount: 9,
    highestBidder: 'Cloud_59',
    seller: 'ConsoleMania (★ 53)',
    endsIn: '3h 22min',
    motif: 'ps1',
    description: 'Lentille propre, lit les jeux au premier coup (pas besoin de la retourner !). Carte mémoire 15 blocs incluse.',
  },
  {
    id: 'eb-modem',
    title: 'Modem Externe USRobotics 56k V.90 Port Série',
    category: 'High-Tech',
    condition: 'Avec CD pilotes Windows 95/98',
    currentPriceFrf: 310,
    bidsCount: 3,
    highestBidder: 'Wanadoo_User',
    seller: 'MicroOccaz_75 (★ 27)',
    endsIn: '8h 45min',
    motif: 'modem',
    description: 'Modem externe légendaire avec voyants LED verts et haut-parleur intégré pour savourer le bruit de connexion.',
  },
  {
    id: 'eb-ballon',
    title: 'Ballon Adidas Tricolore — Coupe du Monde France 98',
    category: 'Sport',
    condition: 'Collection — jamais joué sur bitume',
    currentPriceFrf: 420,
    bidsCount: 14,
    highestBidder: 'Zizou10_FR',
    seller: 'FootCollector (★ 76)',
    endsIn: '1h 50min',
    motif: 'ballon',
    description: 'Ballon officiel tricolore du Mondial 98, motif coqs bleus/blancs/rouges. Pièce historique !',
  },
];
