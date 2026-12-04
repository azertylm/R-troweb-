import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { WINAMP_PLAYLIST } from '../../data/winampData';
import { RetroNavigationState } from '../../types/retro';
import {
  isGlobalRetroAudioEnabled,
  startWinampSynth,
  WinampAudioHandle,
} from '../../utils/retroAudio';
import { buildWaybackUrl, computeWinampEqGain } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface WinampModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const IDLE_BARS = [12, 16, 10, 14, 18, 12, 10, 15, 13, 11, 16, 12, 10, 14, 12, 10];

export const Winamp1999Module = forwardRef<RetroModuleHandle, WinampModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [trackIdx, setTrackIdx] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [elapsedSec, setElapsedSec] = useState(0);
    const [volume, setVolume] = useState(0.75);

    const [showEq, setShowEq] = useState(true);
    const [showPl, setShowPl] = useState(true);
    const [eqEnabled, setEqEnabled] = useState(true);
    const [bassDb, setBassDb] = useState(4);
    const [midDb, setMidDb] = useState(0);
    const [trebleDb, setTrebleDb] = useState(3);
    const [bars, setBars] = useState<number[]>(IDLE_BARS);
    const [globalMutedNotice, setGlobalMutedNotice] = useState(false);

    const engineRef = useRef<WinampAudioHandle | null>(null);
    const currentTrack = WINAMP_PLAYLIST[trackIdx];

    const stopEngine = () => {
      engineRef.current?.stop();
      engineRef.current = null;
      setBars(IDLE_BARS);
    };

    const startTrack = (index: number, resetElapsed: boolean = true) => {
      stopEngine();
      setTrackIdx(index);
      if (resetElapsed) setElapsedSec(0);

      if (!isGlobalRetroAudioEnabled()) {
        setGlobalMutedNotice(true);
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }

      setGlobalMutedNotice(false);
      setIsPlaying(true);
      setIsPaused(false);
      engineRef.current = startWinampSynth({
        trackIndex: index,
        volume,
        eqEnabled,
        bassDb,
        midDb,
        trebleDb,
        onBars: (nextBars) => setBars(nextBars),
      });
    };

    const handlePlay = () => {
      startTrack(trackIdx, !isPaused);
    };

    const handlePause = () => {
      if (!isPlaying) return;
      stopEngine();
      setIsPlaying(false);
      setIsPaused(true);
    };

    const handleStop = () => {
      stopEngine();
      setIsPlaying(false);
      setIsPaused(false);
      setElapsedSec(0);
    };

    const handlePrev = () => {
      const prevIdx = (trackIdx - 1 + WINAMP_PLAYLIST.length) % WINAMP_PLAYLIST.length;
      if (isPlaying) startTrack(prevIdx, true);
      else {
        setTrackIdx(prevIdx);
        setElapsedSec(0);
      }
    };

    const handleNext = () => {
      const nextIdx = (trackIdx + 1) % WINAMP_PLAYLIST.length;
      if (isPlaying) startTrack(nextIdx, true);
      else {
        setTrackIdx(nextIdx);
        setElapsedSec(0);
      }
    };

    // Sync live volume & EQ into Web Audio filters
    useEffect(() => {
      engineRef.current?.setVolume(volume);
    }, [volume]);

    useEffect(() => {
      engineRef.current?.setEq(eqEnabled, bassDb, midDb, trebleDb);
    }, [eqEnabled, bassDb, midDb, trebleDb]);

    // Elapsed LCD timer while playing
    useEffect(() => {
      if (!isPlaying || !isActive) return;
      const timer = window.setInterval(() => {
        setElapsedSec((sec) => {
          if (sec + 1 >= currentTrack.durationSec) {
            const nextIdx = (trackIdx + 1) % WINAMP_PLAYLIST.length;
            startTrack(nextIdx, true);
            return 0;
          }
          return sec + 1;
        });
      }, 1000);
      return () => window.clearInterval(timer);
    }, [isPlaying, isActive, trackIdx, currentTrack.durationSec]);

    // Auto-stop when switching away from Winamp, unmounting, or muting global audio
    useEffect(() => {
      if (!isActive && isPlaying) {
        stopEngine();
        setIsPlaying(false);
        setIsPaused(false);
      }
    }, [isActive, isPlaying]);

    useEffect(() => {
      const onGlobalAudio = (ev: Event) => {
        const detail = (ev as CustomEvent<{ enabled: boolean }>).detail;
        if (detail && !detail.enabled) {
          stopEngine();
          setIsPlaying(false);
          setIsPaused(false);
          setGlobalMutedNotice(true);
        } else {
          setGlobalMutedNotice(false);
        }
      };
      window.addEventListener('retroweb-audio-change', onGlobalAudio);
      return () => {
        window.removeEventListener('retroweb-audio-change', onGlobalAudio);
        stopEngine();
      };
    }, []);

    useImperativeHandle(ref, () => ({
      goBack: () => {},
      goHome: () => handleStop(),
    }));

    useEffect(() => {
      if (!isActive) return;
      onNavChange({
        url: 'http://www.winamp.com/player/2.62/',
        waybackUrl: buildWaybackUrl('http://www.winamp.com/', '19991101'),
        canGoBack: false,
      });
    }, [isActive, onNavChange]);

    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    const progressPct = Math.min(100, Math.round((elapsedSec / currentTrack.durationSec) * 100));

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#1E222B] px-[8px] py-[14px] font-retro-sans text-[#E0E4EE]">
        <div className="mx-auto max-w-[460px] space-y-[8px]">
          {globalMutedNotice && (
            <div className="border border-[#FFCC00] bg-[#332B00] px-[10px] py-[6px] text-[12px] font-bold text-[#FFEE66]">
              🔇 Les « Sons rétro » sont désactivés sur le Bureau RétroWeb. Réactivez-les pour écouter Winamp.
            </div>
          )}

          {/* FENÊTRE PRINCIPALE WINAMP 2.x */}
          <div className="border-2 border-t-[#7A8094] border-l-[#7A8094] border-r-[#15171E] border-b-[#15171E] bg-[#3A3D4A] p-[8px] shadow-lg">
            {/* Barre de titre Winamp */}
            <div className="mb-[8px] flex items-center justify-between border border-[#1E2028] bg-gradient-to-r from-[#1A2B52] via-[#2B3D6B] to-[#1A2B52] px-[8px] py-[3px]">
              <span className="font-retro-mono text-[11px] font-bold tracking-widest text-[#DCE6FF]">
                ⚡ WINAMP 2.62
              </span>
              <span className="font-retro-mono text-[10px] text-[#88CCFF]">
                {isPlaying ? 'PLAYING' : isPaused ? 'PAUSED' : 'STOPPED'}
              </span>
            </div>

            {/* Écran LCD noir + minuteur vert fluo + visualiseur spectre */}
            <div className="grid grid-cols-12 gap-[8px] border-2 border-t-[#111318] border-l-[#111318] border-r-[#697084] border-b-[#697084] bg-[#000000] p-[8px]">
              {/* Minuteur LCD + Barres spectre vert/jaune/rouge */}
              <div className="col-span-5 flex flex-col justify-between gap-[6px]">
                <div className="flex items-center justify-between">
                  <span className="font-retro-mono text-[22px] font-bold leading-none tracking-wider text-[#00FF00]">
                    {mm}:{ss}
                  </span>
                  <span className="font-retro-mono text-[9px] text-[#00CC00]">
                    {isPlaying ? '▶' : isPaused ? '❚❚' : '■'}
                  </span>
                </div>

                {/* Égaliseur graphique temps réel */}
                <div
                  className="flex h-[36px] items-end gap-[2px] border border-[#1A331A] bg-[#040B04] p-[2px]"
                  aria-label="Visualiseur graphique Winamp"
                >
                  {bars.map((heightPct, i) => (
                    <div key={i} className="flex h-full flex-1 flex-col justify-end">
                      <div
                        className="w-full transition-all duration-75"
                        style={{
                          height: `${heightPct}%`,
                          background:
                            'linear-gradient(to top, #00CC00 0%, #00FF00 50%, #FFFF00 78%, #FF2200 100%)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Titre défilant vert fluo + Specs + EQ/PL toggles */}
              <div className="col-span-7 flex flex-col justify-between gap-[6px]">
                <div className="overflow-hidden border border-[#1E3B1E] bg-[#051205] px-[6px] py-[4px]">
                  <div className="truncate font-retro-mono text-[11px] font-bold text-[#00FF00]" title={currentTrack.title}>
                    {currentTrack.title} *** ({currentTrack.durationLabel})
                  </div>
                </div>

                <div className="flex items-center justify-between gap-[4px] font-retro-mono text-[10px]">
                  <span className="border border-[#1A331A] bg-[#061506] px-[4px] py-[1px] text-[#00FF00]">
                    {currentTrack.kbps} kbps
                  </span>
                  <span className="border border-[#1A331A] bg-[#061506] px-[4px] py-[1px] text-[#00FF00]">
                    {currentTrack.khz} kHz
                  </span>
                  <span className="font-bold text-[#00FF00]">STEREO</span>
                </div>

                <div className="flex items-center justify-end gap-[4px]">
                  <button
                    type="button"
                    onClick={() => setShowEq((v) => !v)}
                    aria-pressed={showEq}
                    className={`min-h-[28px] cursor-pointer border px-[8px] font-retro-mono text-[10px] font-bold ${
                      showEq
                        ? 'border-[#00FF00] bg-[#163616] text-[#00FF00]'
                        : 'border-[#666C80] bg-[#2B2E39] text-[#A0A8BE]'
                    }`}
                  >
                    EQ
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPl((v) => !v)}
                    aria-pressed={showPl}
                    className={`min-h-[28px] cursor-pointer border px-[8px] font-retro-mono text-[10px] font-bold ${
                      showPl
                        ? 'border-[#00FF00] bg-[#163616] text-[#00FF00]'
                        : 'border-[#666C80] bg-[#2B2E39] text-[#A0A8BE]'
                    }`}
                  >
                    PL
                  </button>
                </div>
              </div>
            </div>

            {/* Barre de progression interactive */}
            <div className="mt-[8px] space-y-[4px]">
              <div className="flex items-center justify-between font-retro-mono text-[10px] text-[#C5CCDC]">
                <span>POSITION ({progressPct}%)</span>
                <span>{currentTrack.durationLabel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={currentTrack.durationSec}
                value={elapsedSec}
                onChange={(e) => setElapsedSec(Number(e.target.value))}
                aria-label="Position de lecture"
                className="h-[10px] w-full cursor-pointer accent-[#FFCC00]"
              />
            </div>

            {/* Commandes Transport + Volume */}
            <div className="mt-[8px] flex flex-wrap items-center justify-between gap-[8px]">
              <div className="flex items-center gap-[4px]">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Piste précédente"
                  className="win98-btn min-h-[40px] min-w-[40px] cursor-pointer text-[13px] font-bold text-[#111111]"
                >
                  ⏮
                </button>
                <button
                  type="button"
                  onClick={handlePlay}
                  aria-label="Lecture Winamp"
                  className={`win98-btn min-h-[40px] min-w-[44px] cursor-pointer text-[13px] font-bold ${
                    isPlaying ? 'bg-[#00CC00] text-[#000000]' : 'text-[#111111]'
                  }`}
                >
                  ▶
                </button>
                <button
                  type="button"
                  onClick={handlePause}
                  aria-label="Pause Winamp"
                  className="win98-btn min-h-[40px] min-w-[40px] cursor-pointer text-[13px] font-bold text-[#111111]"
                >
                  ❚❚
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop Winamp"
                  className="win98-btn min-h-[40px] min-w-[40px] cursor-pointer text-[13px] font-bold text-[#111111]"
                >
                  ■
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Piste suivante"
                  className="win98-btn min-h-[40px] min-w-[40px] cursor-pointer text-[13px] font-bold text-[#111111]"
                >
                  ⏭
                </button>
              </div>

              <div className="flex flex-1 min-w-[120px] items-center gap-[6px]">
                <span className="font-retro-mono text-[10px] text-[#00FF00]">VOL</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(volume * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  aria-label="Volume Winamp"
                  className="w-full cursor-pointer accent-[#00FF00]"
                />
                <span className="w-[30px] text-right font-retro-mono text-[10px] text-[#C5CCDC]">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* FENÊTRE ÉGALISEUR (EQ) */}
          {showEq && (
            <div className="border-2 border-t-[#7A8094] border-l-[#7A8094] border-r-[#15171E] border-b-[#15171E] bg-[#3A3D4A] p-[8px]">
              <div className="mb-[8px] flex items-center justify-between border border-[#1E2028] bg-[#202636] px-[8px] py-[3px]">
                <span className="font-retro-mono text-[11px] font-bold text-[#DCE6FF]">
                  WINAMP EQUALIZER (FILTRE WEB AUDIO)
                </span>
                <button
                  type="button"
                  onClick={() => setEqEnabled((v) => !v)}
                  aria-pressed={eqEnabled}
                  className={`min-h-[28px] cursor-pointer border px-[8px] font-retro-mono text-[10px] font-bold ${
                    eqEnabled
                      ? 'border-[#00FF00] bg-[#163616] text-[#00FF00]'
                      : 'border-[#666C80] bg-[#2B2E39] text-[#A0A8BE]'
                  }`}
                >
                  EQ: {eqEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-[10px] border border-[#1E2028] bg-[#151821] p-[8px] font-retro-mono text-[11px]">
                <label className="space-y-[4px]">
                  <div className="flex justify-between text-[#00FF00]">
                    <span>GRAVES</span>
                    <span>{bassDb > 0 ? `+${bassDb}` : bassDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={bassDb}
                    disabled={!eqEnabled}
                    onChange={(e) => setBassDb(computeWinampEqGain(Number(e.target.value)))}
                    className="w-full cursor-pointer accent-[#00FF00]"
                  />
                </label>

                <label className="space-y-[4px]">
                  <div className="flex justify-between text-[#FFFF00]">
                    <span>MÉDIUMS</span>
                    <span>{midDb > 0 ? `+${midDb}` : midDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={midDb}
                    disabled={!eqEnabled}
                    onChange={(e) => setMidDb(computeWinampEqGain(Number(e.target.value)))}
                    className="w-full cursor-pointer accent-[#FFFF00]"
                  />
                </label>

                <label className="space-y-[4px]">
                  <div className="flex justify-between text-[#FF6600]">
                    <span>AIGUS</span>
                    <span>{trebleDb > 0 ? `+${trebleDb}` : trebleDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={trebleDb}
                    disabled={!eqEnabled}
                    onChange={(e) => setTrebleDb(computeWinampEqGain(Number(e.target.value)))}
                    className="w-full cursor-pointer accent-[#FF6600]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* FENÊTRE PLAYLIST (PL) */}
          {showPl && (
            <div className="border-2 border-t-[#7A8094] border-l-[#7A8094] border-r-[#15171E] border-b-[#15171E] bg-[#3A3D4A] p-[8px]">
              <div className="mb-[6px] flex items-center justify-between border border-[#1E2028] bg-[#202636] px-[8px] py-[3px]">
                <span className="font-retro-mono text-[11px] font-bold text-[#DCE6FF]">
                  WINAMP PLAYLIST ({WINAMP_PLAYLIST.length} PISTES SYNTHÉTISÉES)
                </span>
                <span className="font-retro-mono text-[10px] text-[#00FF00]">100% HORS-LIGNE</span>
              </div>

              <div className="border-2 border-t-[#111318] border-l-[#111318] border-r-[#697084] border-b-[#697084] bg-[#000000] p-[4px] font-retro-mono text-[12px]">
                {WINAMP_PLAYLIST.map((track, idx) => {
                  const selected = idx === trackIdx;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => startTrack(idx, true)}
                      className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-[6px] px-[6px] py-[4px] text-left ${
                        selected
                          ? 'bg-[#003399] font-bold text-[#FFFFFF]'
                          : 'text-[#00DD00] hover:bg-[#0D220D]'
                      }`}
                    >
                      <span className="truncate">
                        {selected && isPlaying ? '▶ ' : ''}
                        {track.title}
                      </span>
                      <span className="shrink-0 text-[11px]">{track.durationLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Winamp1999Module.displayName = 'Winamp1999Module';
