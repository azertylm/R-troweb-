import { HotmailMessage } from '../types/retro';

/**
 * 6 e-mails nostalgiques pré-remplis Hotmail 1999 (~1,2 Mo sur 2 Mo au total : 1229 Ko).
 */
export const HOTMAIL_INITIAL_EMAILS: HotmailMessage[] = [
  {
    id: 'hm-1',
    folder: 'inbox',
    from: 'Équipe MSN Hotmail',
    fromEmail: 'staff@hotmail.com',
    to: 'internaute99@hotmail.com',
    subject: 'Bienvenue dans votre boîte MSN Hotmail gratuite (2 Mo)',
    date: '14 Oct 1999',
    sizeKb: 112,
    read: false,
    body: `Bienvenue sur MSN Hotmail, le leader mondial de la messagerie Web gratuite !

Votre adresse internaute99@hotmail.com est désormais active.
Vous disposez gratuitement d'un espace de stockage exceptionnel de 2 Mo pour conserver tous vos messages et pièces jointes.

Conseil : pensez à vider régulièrement votre Corbeille afin de ne pas dépasser la limite des 2 Mo !

L'équipe MSN Hotmail — Microsoft Network`,
  },
  {
    id: 'hm-2',
    folder: 'inbox',
    from: 'Sandrine_du_69',
    fromEmail: 'sandrine69@caramail.com',
    to: 'internaute99@hotmail.com',
    subject: 'TR: TR: TR: CHAÎNE PORTE-BONHEUR (À LIRE ABSOLUMENT !!)',
    date: '18 Oct 1999',
    sizeKb: 145,
    read: false,
    body: `Coucou !! Désolée mais je préfère pas prendre de risque mdrrr :

*** CETTE CHAÎNE A FAIT 12 FOIS LE TOUR DU MONDE DEPUIS 1997 ***
Envoie ce message à au moins 10 amis dans les 24 heures et un vœu très cher se réalisera avant vendredi !
ATTENTION : si tu brises la chaîne, tu auras 7 ANS DE MALHEUR et ton modem 56k se déconnectera à chaque téléchargement :(

Signé : Un ami qui te veut du bien !!
PS : Ne supprime pas, transfère vite !`,
  },
  {
    id: 'hm-3',
    folder: 'inbox',
    from: 'Tonton Michel',
    fromEmail: 'michel.dupont@wanadoo.fr',
    to: 'internaute99@hotmail.com',
    subject: 'TR: Humour — Les chats les plus drôles du net !!',
    date: '21 Oct 1999',
    sizeKb: 520,
    read: true,
    hasAttachment: 'Chats_Rigolos_1999.pps (498 Ko)',
    body: `Bonjour à toute la famille,

Je vous transfère un petit diaporama PowerPoint très amusant que m'a envoyé mon collègue du bureau !
Attention il pèse presque 500 Ko donc laissez bien charger 2 minutes sur votre modem 56k avant d'ouvrir la pièce jointe .pps.

Grosses bises de Tata Colette et moi,
Tonton Michel`,
  },
  {
    id: 'hm-4',
    folder: 'inbox',
    from: 'Sécurité Informatique Info-PC',
    fromEmail: 'alerte@infopc-1999.fr',
    to: 'internaute99@hotmail.com',
    subject: 'URGENT : Alerte Virus « I LOVE YOU » (.vbs) — NE PAS OUVRIR !',
    date: '24 Oct 1999',
    sizeKb: 138,
    read: false,
    body: `*** BULLETIN D'ALERTE VIRUS CRITIQUE ***

Un nouveau ver informatique baptisé « ILOVEYOU » circule massivement par e-mail avec pour objet « ILOVEYOU » et une pièce jointe nommée LOVE-LETTER-FOR-YOU.TXT.vbs.

Si vous l'ouvrez sous Windows 98 / Outlook Express, il s'envoie automatiquement à tout votre carnet d'adresses et écrase vos fichiers MP3 et JPG !

Consigne : mettez à jour votre antivirus Norton ou McAfee (base virale sur disquette ou téléchargement 1,4 Mo) et n'ouvrez jamais de fichier .vbs.`,
  },
  {
    id: 'hm-5',
    folder: 'inbox',
    from: 'Service Client Wanadoo',
    fromEmail: 'facturation@wanadoo.fr',
    to: 'internaute99@hotmail.com',
    subject: 'Votre relevé mensuel Wanadoo Intégrale 20h — Octobre 1999',
    date: '27 Oct 1999',
    sizeKb: 164,
    read: true,
    hasAttachment: 'Facture_Oct99.txt (12 Ko)',
    body: `Madame, Monsieur,

Voici le récapitulatif de votre abonnement Wanadoo Intégrale 20 heures :
- Abonnement mensuel : 95,00 F TTC
- Temps consommé : 22h 41min (dont 2h 41min hors forfait)
- Dépassement communications locales : 38,60 F TTC
- Total à régler : 133,60 F TTC (20,37 €)

Astuce : pensez à cliquer sur « Déconnecter » dans votre kit Wanadoo après avoir lu vos e-mails Hotmail !`,
  },
  {
    id: 'hm-6',
    folder: 'inbox',
    from: 'Julien (Ciné-Club)',
    fromEmail: 'julien.neo@club-internet.fr',
    to: 'internaute99@hotmail.com',
    subject: 'On va voir MATRIX ce samedi soir ??',
    date: '29 Oct 1999',
    sizeKb: 150,
    read: false,
    body: `Salut !

T'as vu la bande-annonce de MATRIX en QuickTime sur AlloCiné ?!
Paraît que les effets spéciaux où la caméra tourne autour des balles au ralenti sont complètement dingues !

Rendez-vous samedi à 20h15 devant le cinéma avec Thomas et Sophie.
Réponds-moi vite par mail (ou appelle-moi sur le fixe après 19h quand ma sœur n'est plus sur Caramail).

À samedi !
Julien`,
  },
];
