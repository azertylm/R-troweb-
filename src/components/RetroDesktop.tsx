import React, { useEffect, useState } from 'react';
import { DESKTOP_MODULES } from '../modules/registry';
import { SiteId } from '../types/retro';
import { isGlobalRetroAudioEnabled, setGlobalRetroAudioEnabled } from '../utils/retroAudio';
import { RetroDesktopIcon } from './RetroDesktopIcons';

interface RetroDesktopProps {
  onOpenSite: (siteId: SiteId) => void;
  lastVisitedSite: SiteId | null;
  recentSites?: SiteId[];
}

export const RetroDesktop: React.FC<RetroDesktopProps> = ({
  onOpenSite,
  lastVisitedSite,
  recentSites = [],
}) => {
  const [clock, setClock] = useState<string>(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [modemBlink, setModemBlink] = useState(true);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [retroSoundOn, setRetroSoundOn] = useState<boolean>(() => isGlobalRetroAudioEnabled());

  useEffect(() => {
    const onAudioChange = () => setRetroSoundOn(isGlobalRetroAudioEnabled());
    window.addEventListener('retroweb-audio-change', onAudioChange);
    return () => window.removeEventListener('retroweb-audio-change', onAudioChange);
  }, []);

  const handleToggleRetroSound = () => {
    const next = !retroSoundOn;
    setGlobalRetroAudioEnabled(next);
    setRetroSoundOn(next);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setClock(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
      setModemBlink((b) => !b);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeCount = DESKTOP_MODULES.filter((m) => m.status === 'active').length;
  const pendingCount = DESKTOP_MODULES.length - activeCount;

  return (
    <section
      aria-label="Bureau RétroWeb — Années 90-2000"
      className="min-h-[calc(100vh-100px)] w-full bg-[#c0c0c0] px-[4px] py-[6px] font-retro-sans dark:bg-slate-950 sm:px-[14px] sm:py-[12px]"
    >
      {/* Fenêtre Windows 95/98 principale */}
      <div className="win98-outset mx-auto max-w-[980px] p-[2px]">
        {/* Barre de titre Windows 98 (#000080) */}
        <div className="win98-titlebar flex items-center justify-between gap-[6px] px-[8px] py-[5px]">
          <div className="flex min-w-0 items-center gap-[6px]">
            {/* Mini icône écran PC Win98 */}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
              <rect x="1" y="2" width="14" height="10" fill="#C0C0C0" stroke="#000000" strokeWidth="1" />
              <rect x="3" y="4" width="10" height="6" fill="#008080" />
              <rect x="5" y="12" width="6" height="2" fill="#808080" />
              <rect x="3" y="14" width="10" height="1" fill="#404040" />
            </svg>
            <h1 className="truncate font-retro-sans text-[12.5px] font-bold tracking-tight text-white sm:text-[14px]">
              Bureau RétroWeb — Années 90-2000
            </h1>
          </div>

          {/* Modem 56k + Heure système + Boutons caption */}
          <div className="flex shrink-0 items-center gap-[6px]">
            <div
              className="hidden items-center gap-[4px] border border-white/30 bg-[#000060] px-[6px] py-[1px] font-retro-mono text-[11px] text-[#FFFF99] sm:flex"
              title="Modem 56k V.90 prêt"
            >
              <span
                className={`inline-block h-[7px] w-[7px] ${modemBlink ? 'bg-[#00FF00]' : 'bg-[#006600]'}`}
                aria-hidden="true"
              />
              <span>56k</span>
            </div>
            <span className="font-retro-mono text-[11px] font-bold tabular-nums text-white" aria-label={`Heure système ${clock}`}>
              {clock}
            </span>
            <div className="hidden items-center gap-[2px] sm:flex" aria-hidden="true">
              <span className="win98-btn flex h-[16px] w-[16px] items-center justify-center text-[10px] font-bold leading-none">
                _
              </span>
              <span className="win98-btn flex h-[16px] w-[16px] items-center justify-center text-[10px] font-bold leading-none">
                □
              </span>
              <span className="win98-btn flex h-[16px] w-[16px] items-center justify-center text-[10px] font-bold leading-none">
                ×
              </span>
            </div>
          </div>
        </div>

        {/* Barre de menu Win98 discrète + interrupteur Sons rétro */}
        <div className="flex flex-wrap items-center justify-between gap-[6px] border-b border-[#808080] bg-[#d4d0c8] px-[8px] py-[4px] text-[11px] text-[#111111]">
          <div className="flex items-center gap-[8px]">
            <span>
              <strong>
                {activeCount}/{DESKTOP_MODULES.length}
              </strong>{' '}
              sites actifs
            </span>
            {pendingCount > 0 && (
              <>
                <span aria-hidden="true">|</span>
                <span>
                  <strong>{pendingCount}</strong> en chantier 🚧
                </span>
              </>
            )}
            {recentSites.length > 0 && (
              <span className="hidden items-center gap-[4px] text-[#000080] md:inline-flex">
                <span aria-hidden="true">|</span>
                <span className="inline-block h-[7px] w-[7px] border border-[#004400] bg-[#00FF66]" aria-hidden="true" />
                <span>Récents : {recentSites.length}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-[8px]">
            <span className="hidden font-retro-mono text-[11px] text-[#333333] lg:inline">
              Touchez une icône pour remonter le Web
            </span>
            <button
              type="button"
              data-testid="retro-sound-toggle"
              onClick={handleToggleRetroSound}
              aria-pressed={retroSoundOn}
              aria-label={retroSoundOn ? 'Couper les sons rétro' : 'Activer les sons rétro'}
              className={`win98-btn flex min-h-[26px] cursor-pointer items-center gap-[4px] px-[7px] py-[2px] text-[11px] font-bold ${
                retroSoundOn ? 'text-[#004400]' : 'text-[#660000]'
              }`}
            >
              <span aria-hidden="true">{retroSoundOn ? '🔊' : '🔇'}</span>
              <span>Sons rétro : {retroSoundOn ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Surface Bureau sarcelle #008080 — Grille 4 colonnes × 6 lignes (24 icônes) */}
        <div className="win98-desktop-bg win98-inset p-[6px] sm:p-[16px]">
          <div
            data-testid="desktop-grid-4x6"
            className="grid grid-cols-4 gap-x-[4px] gap-y-[8px] sm:gap-x-[14px] sm:gap-y-[14px]"
          >
            {DESKTOP_MODULES.map((mod) => {
              const isPending = mod.status === 'pending';
              const isLastVisited = lastVisitedSite === mod.id;
              const isRecent = recentSites.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onOpenSite(mod.id)}
                  aria-label={`${mod.label} (${mod.year})${isPending ? ' — En construction' : ''}${isRecent ? ' — Récemment visité' : ''}`}
                  className={`group flex min-w-0 cursor-pointer flex-col items-center justify-start border p-[4px] text-center transition-all duration-75 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FFFF00] sm:p-[8px] ${
                    isLastVisited
                      ? 'border-dotted border-[#FFFF00] bg-[#000080]/55'
                      : 'border-transparent bg-transparent hover:border-dotted hover:border-white/80 hover:bg-[#000080]/40 active:bg-[#000080]/60'
                  }`}
                >
                  {/* Carré biseauté 52px mobile / 64px desktop */}
                  <div className="win98-outset relative flex h-[54px] w-[54px] shrink-0 items-center justify-center p-[4px] transition-transform duration-75 group-active:scale-[0.96] group-active:border-[#404040] sm:h-[64px] sm:w-[64px]">
                    <RetroDesktopIcon id={mod.id} size={42} />
                    {isPending && (
                      <span
                        title="En construction"
                        className="absolute -top-[4px] -right-[4px] border border-[#000000] bg-[#FFCC00] px-[2px] text-[10px] leading-[12px] font-bold text-[#000000]"
                      >
                        🚧
                      </span>
                    )}
                    {!isPending && isRecent && (
                      <span
                        data-testid={`recent-dot-${mod.id}`}
                        title={isLastVisited ? 'Dernier site visité' : 'Visité récemment'}
                        className={`absolute -top-[3px] -right-[3px] h-[10px] w-[10px] border border-[#000000] ${
                          isLastVisited ? 'bg-[#FFFF00]' : 'bg-[#00FF66]'
                        }`}
                      />
                    )}
                  </div>

                  {/* Libellé net style bureau Win98 */}
                  <span className="mt-[4px] w-full break-words bg-[#000080]/75 px-[2px] py-[1px] font-retro-sans text-[10.5px] font-bold leading-[1.15] text-white sm:text-[12px]">
                    <span className="sm:hidden">{mod.shortLabel}</span>
                    <span className="hidden sm:inline">{mod.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Barre des tâches Windows 98 en bas de fenêtre */}
        <div className="relative flex items-center justify-between gap-[6px] border-t-2 border-white bg-[#c0c0c0] px-[6px] py-[4px]">
          <div className="flex items-center gap-[6px]">
            <button
              type="button"
              onClick={() => setStartMenuOpen((o) => !o)}
              aria-expanded={startMenuOpen}
              className={`win98-btn flex h-[30px] items-center gap-[5px] px-[8px] text-[12px] font-bold text-[#000000] ${
                startMenuOpen ? 'win98-btn-active' : ''
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <rect x="0" y="0" width="6" height="6" fill="#FF3300" />
                <rect x="8" y="0" width="6" height="6" fill="#33AA00" />
                <rect x="0" y="8" width="6" height="6" fill="#0066CC" />
                <rect x="8" y="8" width="6" height="6" fill="#FFCC00" />
              </svg>
              <span>Démarrer</span>
            </button>

            <span className="win98-inset hidden h-[28px] items-center px-[8px] text-[11px] text-[#222222] sm:inline-flex">
              RétroWeb Explorer 4.0 — 24 raccourcis (4×6)
            </span>
          </div>

          {/* Zone de notification Win98 (modem 56k + horloge) */}
          <div className="win98-inset flex h-[28px] items-center gap-[6px] bg-[#c0c0c0] px-[8px] font-retro-mono text-[11px] text-[#000000]">
            <span className="flex items-center gap-[3px]" title="Modem 56k Olitec">
              <span
                className={`inline-block h-[7px] w-[7px] border border-[#333333] ${
                  modemBlink ? 'bg-[#00CC00]' : 'bg-[#004400]'
                }`}
                aria-hidden="true"
              />
              <span>56k</span>
            </span>
            <span className="tabular-nums font-bold">{clock}</span>
          </div>

          {/* Menu Démarrer rétro rapide */}
          {startMenuOpen && (
            <div className="win98-outset absolute bottom-[38px] left-[4px] z-20 flex w-[230px] bg-[#c0c0c0] shadow-lg">
              <div className="flex w-[24px] shrink-0 items-end justify-center bg-[#000080] py-[8px]">
                <span
                  className="font-retro-sans text-[11px] font-bold tracking-wider text-white"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  RétroWeb 98
                </span>
              </div>
              <div className="flex-1 py-[4px]">
                <div className="border-b border-[#808080] px-[8px] py-[4px] text-[11px] font-bold text-[#000080]">
                  Accès rapide — 7 derniers sites
                </div>
                {DESKTOP_MODULES.slice(17, 24).map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setStartMenuOpen(false);
                      onOpenSite(mod.id);
                    }}
                    className="flex w-full cursor-pointer items-center gap-[6px] px-[8px] py-[5px] text-left text-[12px] text-[#000000] hover:bg-[#000080] hover:text-white"
                  >
                    <RetroDesktopIcon id={mod.id} size={18} />
                    <span>{mod.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
