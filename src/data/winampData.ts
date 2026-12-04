export interface WinampTrack {
  id: string;
  index: number;
  title: string;
  durationSec: number;
  durationLabel: string;
  kbps: number;
  khz: number;
}

export const WINAMP_PLAYLIST: WinampTrack[] = [
  {
    id: 'wa-1',
    index: 0,
    title: "01. Intro Winamp — It Really Whips the Llama's Ass (jingle synth)",
    durationSec: 42,
    durationLabel: '0:42',
    kbps: 128,
    khz: 44,
  },
  {
    id: 'wa-2',
    index: 1,
    title: '02. Eurodance 1998 — Club Laser Anthem',
    durationSec: 184,
    durationLabel: '3:04',
    kbps: 128,
    khz: 44,
  },
  {
    id: 'wa-3',
    index: 2,
    title: '03. Chiptune 8-bit — Keygen Demoscene 99',
    durationSec: 146,
    durationLabel: '2:26',
    kbps: 160,
    khz: 44,
  },
  {
    id: 'wa-4',
    index: 3,
    title: '04. Boom-Bap 90s — Instrumental Cassette',
    durationSec: 205,
    durationLabel: '3:25',
    kbps: 128,
    khz: 44,
  },
  {
    id: 'wa-5',
    index: 4,
    title: '05. Techno 56k — Modem Handshake Mix',
    durationSec: 168,
    durationLabel: '2:48',
    kbps: 192,
    khz: 44,
  },
];
