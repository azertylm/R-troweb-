/**
 * Synthétiseurs sonores 100 % locaux via Web Audio API (aucun fichier externe requis).
 * Gère un interrupteur global « Sons rétro : ON/OFF » (localStorage) ainsi que l'arrêt propre
 * de tous les contrôleurs actifs lors du changement de site (zéro fuite audio).
 */

const GLOBAL_AUDIO_KEY = 'retroweb_global_sound_v1';

export interface ModemSoundController {
  stop: () => void;
}

const activeControllers = new Set<ModemSoundController>();

export function isGlobalRetroAudioEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(GLOBAL_AUDIO_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function stopAllRetroAudio(): void {
  activeControllers.forEach((ctrl) => {
    try {
      ctrl.stop();
    } catch {
      // ignore
    }
  });
  activeControllers.clear();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function setGlobalRetroAudioEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GLOBAL_AUDIO_KEY, String(enabled));
  } catch {
    // ignore
  }
  if (!enabled) {
    stopAllRetroAudio();
  }
  window.dispatchEvent(new CustomEvent('retroweb-audio-change', { detail: { enabled } }));
}

function registerController(ctrl: ModemSoundController): ModemSoundController {
  const wrapped: ModemSoundController = {
    stop: () => {
      activeControllers.delete(wrapped);
      ctrl.stop();
    },
  };
  activeControllers.add(wrapped);
  return wrapped;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!isGlobalRetroAudioEnabled()) return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    return new Ctx();
  } catch {
    return null;
  }
}

export function playMsnWizzSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const bursts = [0, 0.14, 0.28];

    bursts.forEach((offset) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(165, now + offset);
      osc1.frequency.exponentialRampToValueAtTime(110, now + offset + 0.1);
      osc2.frequency.setValueAtTime(220, now + offset);
      osc2.frequency.exponentialRampToValueAtTime(140, now + offset + 0.1);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now + offset);
      osc2.start(now + offset);
      osc1.stop(now + offset + 0.12);
      osc2.stop(now + offset + 0.12);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    // ignore
  }
}

const DTMF_MAP: Record<string, [number, number]> = {
  '0': [941, 1336],
  '6': [770, 1477],
  '8': [852, 1336],
};

export function playModem56kSound(muted: boolean = false): ModemSoundController {
  if (muted || !isGlobalRetroAudioEnabled()) {
    return { stop: () => {} };
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return { stop: () => {} };
  }

  let closed = false;
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.14;
  masterGain.connect(ctx.destination);

  const stop = () => {
    if (closed) return;
    closed = true;
    try {
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      ctx.close().catch(() => {});
    } catch {
      // ignore
    }
  };

  try {
    const t0 = ctx.currentTime + 0.02;

    const dialTone = ctx.createOscillator();
    const dialGain = ctx.createGain();
    dialTone.type = 'sine';
    dialTone.frequency.setValueAtTime(440, t0);
    dialGain.gain.setValueAtTime(0.4, t0);
    dialGain.gain.setValueAtTime(0.001, t0 + 0.42);
    dialTone.connect(dialGain);
    dialGain.connect(masterGain);
    dialTone.start(t0);
    dialTone.stop(t0 + 0.44);

    const digits = '0860888080';
    digits.split('').forEach((digit, i) => {
      const pair = DTMF_MAP[digit] || [941, 1336];
      const start = t0 + 0.5 + i * 0.095;
      const dur = 0.065;
      pair.forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.35, start);
        g.gain.setValueAtTime(0.001, start + dur);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    });

    const carrier = ctx.createOscillator();
    const carrierGain = ctx.createGain();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(2100, t0 + 1.65);
    carrierGain.gain.setValueAtTime(0.35, t0 + 1.65);
    carrierGain.gain.setValueAtTime(0.001, t0 + 2.3);
    carrier.connect(carrierGain);
    carrierGain.connect(masterGain);
    carrier.start(t0 + 1.65);
    carrier.stop(t0 + 2.32);

    const screechFreqs = [980, 1650, 1180, 1850, 1300, 2200, 1450, 1950, 1100, 2400];
    screechFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = t0 + 2.35 + idx * 0.1;
      osc.type = idx % 2 === 0 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.linearRampToValueAtTime(freq * 0.72, start + 0.09);
      g.gain.setValueAtTime(0.22, start);
      g.gain.setValueAtTime(0.001, start + 0.095);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(start);
      osc.stop(start + 0.1);
    });

    const sampleRate = ctx.sampleRate;
    const bufferLength = Math.floor(sampleRate * 1.1);
    const buffer = ctx.createBuffer(1, bufferLength, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLength; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, t0 + 3.25);
    filter.frequency.exponentialRampToValueAtTime(2800, t0 + 4.25);
    filter.Q.value = 1.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, t0 + 3.25);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t0 + 4.35);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noise.start(t0 + 3.25);
    noise.stop(t0 + 4.36);

    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(523.25, t0 + 4.45);
    chime.frequency.setValueAtTime(659.25, t0 + 4.58);
    chimeGain.gain.setValueAtTime(0.35, t0 + 4.45);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, t0 + 4.82);
    chime.connect(chimeGain);
    chimeGain.connect(masterGain);
    chime.start(t0 + 4.45);
    chime.stop(t0 + 4.85);

    window.setTimeout(() => {
      stop();
    }, 5200);
  } catch {
    stop();
  }

  return registerController({ stop });
}

export function playIcqUhOh(muted: boolean = false): void {
  if (muted || !isGlobalRetroAudioEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const t0 = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(520, t0);
    osc1.frequency.exponentialRampToValueAtTime(660, t0 + 0.09);
    g1.gain.setValueAtTime(0.001, t0);
    g1.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
    osc1.connect(g1);
    g1.connect(ctx.destination);
    osc1.start(t0);
    osc1.stop(t0 + 0.12);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(840, t0 + 0.14);
    osc2.frequency.exponentialRampToValueAtTime(620, t0 + 0.32);
    g2.gain.setValueAtTime(0.001, t0 + 0.14);
    g2.gain.linearRampToValueAtTime(0.2, t0 + 0.16);
    g2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
    osc2.connect(g2);
    g2.connect(ctx.destination);
    osc2.start(t0 + 0.14);
    osc2.stop(t0 + 0.36);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // ignore
  }
}

export function playAolMailChime(speakVoice: boolean = false): void {
  if (!isGlobalRetroAudioEnabled()) return;
  const ctx = getAudioContext();
  if (ctx) {
    try {
      const t0 = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0 + i * 0.09);
        g.gain.setValueAtTime(0.14, t0 + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.09 + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0 + i * 0.09);
        osc.stop(t0 + i * 0.09 + 0.2);
      });
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 650);
    } catch {
      // ignore
    }
  }

  if (speakVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('Vous avez un email !');
      u.lang = 'fr-FR';
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }
}

const RETRO_MELODIES: Record<number, number[]> = {
  0: [330, 392, 440, 392, 523, 494, 440, 392],
  1: [220, 220, 261, 293, 330, 293, 261, 246],
  2: [293, 349, 440, 349, 392, 330, 293, 261],
  3: [440, 523, 587, 659, 587, 523, 440, 392],
};

export function startRetroSynthLoop(patternIndex: number = 0): ModemSoundController {
  const ctx = getAudioContext();
  if (!ctx) return { stop: () => {} };

  const notes = RETRO_MELODIES[Math.abs(patternIndex) % 4] || RETRO_MELODIES[0];
  let step = 0;
  let stopped = false;

  const playStep = () => {
    if (stopped || !isGlobalRetroAudioEnabled()) return;
    try {
      const now = ctx.currentTime;
      const freq = notes[step % notes.length];
      step += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = patternIndex % 2 === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // ignore
    }
  };

  playStep();
  const intervalId = window.setInterval(playStep, 280);

  return registerController({
    stop: () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(intervalId);
      ctx.close().catch(() => {});
    },
  });
}

/* --- Winamp 2.x Multi-Track Web Audio Synth Engine with real 3-band EQ --- */

export interface WinampAudioOptions {
  trackIndex: number;
  volume: number; // 0..1
  eqEnabled: boolean;
  bassDb: number; // -12..12
  midDb: number; // -12..12
  trebleDb: number; // -12..12
  onBars?: (bars: number[]) => void;
}

export interface WinampAudioHandle extends ModemSoundController {
  setVolume: (vol: number) => void;
  setEq: (enabled: boolean, bassDb: number, midDb: number, trebleDb: number) => void;
}

const WINAMP_PATTERNS: {
  bpmMs: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  lead: number[];
  bass: number[];
}[] = [
  // 01. Intro Winamp (Llama jingle synth)
  {
    bpmMs: 210,
    wave: 'sawtooth',
    bassWave: 'triangle',
    lead: [330, 392, 523, 659, 523, 587, 659, 784, 659, 523, 440, 523],
    bass: [110, 110, 130.8, 130.8, 146.8, 146.8, 164.8, 130.8],
  },
  // 02. Eurodance 1998
  {
    bpmMs: 185,
    wave: 'square',
    bassWave: 'sawtooth',
    lead: [440, 523, 587, 659, 587, 523, 494, 440, 523, 659, 784, 659],
    bass: [110, 220, 130.8, 261.6, 146.8, 293.6, 164.8, 329.6],
  },
  // 03. Chiptune 8-bit
  {
    bpmMs: 165,
    wave: 'square',
    bassWave: 'square',
    lead: [523, 659, 784, 1046, 784, 659, 587, 698, 880, 698, 587, 523],
    bass: [130.8, 196, 146.8, 220, 164.8, 246.9, 130.8, 196],
  },
  // 04. Boom-Bap 90s
  {
    bpmMs: 260,
    wave: 'triangle',
    bassWave: 'sine',
    lead: [293.6, 349.2, 440, 392, 349.2, 329.6, 293.6, 261.6],
    bass: [73.4, 73.4, 87.3, 82.4, 73.4, 65.4, 73.4, 98.0],
  },
  // 05. Techno 56k
  {
    bpmMs: 155,
    wave: 'sawtooth',
    bassWave: 'square',
    lead: [220, 261.6, 329.6, 220, 440, 392, 329.6, 293.6, 220, 329.6, 440, 523.2],
    bass: [110, 110, 110, 130.8, 110, 110, 146.8, 130.8],
  },
];

export function startWinampSynth(options: WinampAudioOptions): WinampAudioHandle {
  const noop: WinampAudioHandle = {
    stop: () => {},
    setVolume: () => {},
    setEq: () => {},
  };

  const ctx = getAudioContext();
  if (!ctx) return noop;

  const pattern = WINAMP_PATTERNS[Math.abs(options.trackIndex) % WINAMP_PATTERNS.length];

  const lowFilter = ctx.createBiquadFilter();
  lowFilter.type = 'lowshelf';
  lowFilter.frequency.value = 180;

  const midFilter = ctx.createBiquadFilter();
  midFilter.type = 'peaking';
  midFilter.frequency.value = 1200;
  midFilter.Q.value = 1.0;

  const highFilter = ctx.createBiquadFilter();
  highFilter.type = 'highshelf';
  highFilter.frequency.value = 4200;

  const masterGain = ctx.createGain();
  masterGain.gain.value = Math.max(0, Math.min(1, options.volume)) * 0.22;

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  const freqData = new Uint8Array(analyser.frequencyBinCount);

  lowFilter.connect(midFilter);
  midFilter.connect(highFilter);
  highFilter.connect(masterGain);
  masterGain.connect(analyser);
  analyser.connect(ctx.destination);

  const applyEq = (enabled: boolean, bassDb: number, midDb: number, trebleDb: number) => {
    try {
      lowFilter.gain.value = enabled ? bassDb : 0;
      midFilter.gain.value = enabled ? midDb : 0;
      highFilter.gain.value = enabled ? trebleDb : 0;
    } catch {
      // ignore
    }
  };
  applyEq(options.eqEnabled, options.bassDb, options.midDb, options.trebleDb);

  let step = 0;
  let stopped = false;

  const playNoteStep = () => {
    if (stopped || !isGlobalRetroAudioEnabled()) return;
    try {
      const now = ctx.currentTime;
      const leadFreq = pattern.lead[step % pattern.lead.length];
      const bassFreq = pattern.bass[step % pattern.bass.length];
      step += 1;

      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = pattern.wave;
      leadOsc.frequency.setValueAtTime(leadFreq, now);
      leadGain.gain.setValueAtTime(0.001, now);
      leadGain.gain.linearRampToValueAtTime(0.45, now + 0.015);
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + (pattern.bpmMs / 1000) * 0.88);
      leadOsc.connect(leadGain);
      leadGain.connect(lowFilter);
      leadOsc.start(now);
      leadOsc.stop(now + pattern.bpmMs / 1000);

      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = pattern.bassWave;
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.55, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + (pattern.bpmMs / 1000) * 0.92);
      bassOsc.connect(bassGain);
      bassGain.connect(lowFilter);
      bassOsc.start(now);
      bassOsc.stop(now + pattern.bpmMs / 1000);
    } catch {
      // ignore
    }
  };

  playNoteStep();
  const noteInterval = window.setInterval(playNoteStep, pattern.bpmMs);

  const barInterval = window.setInterval(() => {
    if (stopped || !options.onBars) return;
    try {
      analyser.getByteFrequencyData(freqData);
      const bars: number[] = [];
      for (let i = 0; i < 16; i++) {
        const raw = freqData[i] ?? 0;
        const pct = Math.min(100, Math.max(8, Math.round((raw / 220) * 100)));
        bars.push(pct);
      }
      options.onBars(bars);
    } catch {
      // ignore
    }
  }, 85);

  const stop = () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(noteInterval);
    window.clearInterval(barInterval);
    try {
      ctx.close().catch(() => {});
    } catch {
      // ignore
    }
  };

  const registered = registerController({ stop });

  return {
    stop: registered.stop,
    setVolume: (vol: number) => {
      if (stopped) return;
      try {
        masterGain.gain.value = Math.max(0, Math.min(1, vol)) * 0.22;
      } catch {
        // ignore
      }
    },
    setEq: (enabled: boolean, bassDb: number, midDb: number, trebleDb: number) => {
      if (stopped) return;
      applyEq(enabled, bassDb, midDb, trebleDb);
    },
  };
}
