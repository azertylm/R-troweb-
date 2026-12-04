export type ActiveSiteId =
  | 'google'
  | 'lycos'
  | 'caramail'
  | 'youtube'
  | 'msn'
  | 'hotmail'
  | 'skyblog'
  | 'altavista'
  | 'voila'
  | 'wanadoo'
  | 'yahoo'
  | 'aol'
  | 'icq'
  | 'myspace'
  | 'copainsdavant'
  | 'emule'
  | 'napster'
  | 'winamp'
  | 'jeuxvideo'
  | 'ebay'
  | 'wikipedia'
  | 'prizee'
  | 'lequipe'
  | 'minitel';

export type PendingSiteId = never;

export type SiteId = ActiveSiteId;

export interface RetroModuleMeta {
  id: SiteId;
  order: number;
  status: 'active' | 'pending';
  label: string;
  shortLabel: string;
  year: string;
  defaultUrl: string;
  waybackTimestamp: string;
  description: string;
}

export interface RetroPageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  linkToSlug?: { label: string; slug: string };
}

export interface RetroPage {
  slug: string;
  title: string;
  url: string;
  snippet: string;
  sizeKb: number;
  date: string;
  category: string;
  scope: 'web' | 'annuaire' | 'multimania';
  keywords: string[];
  theme: {
    bg: string;
    headerBg: string;
    headerText: string;
    accent: string;
    sidebarBg: string;
  };
  marqueeText: string;
  hitCounter: number;
  badgeText: string;
  sidebarLinks: { label: string; targetSlug?: string }[];
  sections: RetroPageSection[];
  waybackUrl: string;
}

export interface LycosCategory {
  id: string;
  title: string;
  subtitle: string;
  subLinks: string[];
  featuredSlugs: string[];
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface ChatUser {
  pseudo: string;
  age: number;
  dept: string;
  gender: 'H' | 'F';
  color: string;
  status: string;
  bio: string;
}

export interface ChatMessage {
  id: string;
  time: string;
  sender: string;
  senderColor: string;
  text: string;
  isAction?: boolean;
  isSystem?: boolean;
}

export interface CaramailEmail {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  date: string;
  size: string;
  read: boolean;
  hasAttachment?: string;
  body: string;
}

export interface CaramailDraft {
  id: string;
  to: string;
  subject: string;
  body: string;
  savedAt: string;
}

export interface YouTubeComment {
  id: string;
  author: string;
  timeAgo: string;
  text: string;
}

export interface YouTubeVideo {
  id: string;
  youtubeId: string;
  title: string;
  author: string;
  added: string;
  duration: string;
  views: number;
  baseRating: number;
  baseRatingsCount: number;
  category: string;
  tags: string[];
  description: string;
  thumbPalette: {
    bg: string;
    accent: string;
    label: string;
    motif: 'zoo' | 'dance' | 'numa' | 'charlie' | 'cat' | 'saber' | 'n64' | 'chipmunk' | 'rain' | 'web';
  };
  comments: YouTubeComment[];
}

export interface RetroNavigationState {
  url: string;
  waybackUrl: string;
  canGoBack: boolean;
}

/* --- Prompt 1 New Module Types --- */

export type MsnStatus = 'online' | 'busy' | 'away' | 'offline';

export interface MsnContact {
  id: string;
  pseudo: string;
  email: string;
  personalMessage: string;
  status: MsnStatus;
  avatarBg: string;
  avatarMotif: 'skater' | 'butterfly' | 'music' | 'gamer' | 'sun' | 'cat' | 'star' | 'football';
  initialMessages: MsnMessage[];
  replies: string[];
}

export interface MsnMessage {
  id: string;
  sender: 'me' | 'contact' | 'system';
  senderName: string;
  time: string;
  text: string;
  isWizz?: boolean;
}

export interface HotmailMessage {
  id: string;
  folder: 'inbox' | 'sent' | 'trash';
  from: string;
  fromEmail: string;
  to: string;
  subject: string;
  date: string;
  sizeKb: number;
  read: boolean;
  hasAttachment?: string;
  body: string;
}

export interface SkyblogComment {
  id: string;
  author: string;
  blogUrl?: string;
  date: string;
  text: string;
}

export interface SkyblogArticle {
  id: string;
  title: string;
  date: string;
  accentColor: '#FF0099' | '#00FF00' | '#00CCFF' | '#FFFF00';
  illustration: 'potes' | 'musique' | 'poeme' | 'profil' | 'custom';
  body: string;
  baseCommentsCount: number;
  comments: SkyblogComment[];
}

export type BabelDirection = 'fr-en' | 'en-fr' | 'fr-es' | 'es-fr' | 'fr-de' | 'de-fr';
