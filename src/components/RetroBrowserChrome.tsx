import React from 'react';
import { getModuleMeta } from '../modules/registry';
import { RetroNavigationState, SiteId } from '../types/retro';
import { RetroDesktopIcon } from './RetroDesktopIcons';

interface RetroBrowserChromeProps {
  activeSite: SiteId;
  navState: RetroNavigationState;
  onReturnDesktop: () => void;
  onGoBack: () => void;
  onGoHome: () => void;
}

/**
 * Barre rétro fine et sticky affichée sous la double barre Alphabette lorsqu'un site est ouvert :
 * - Bouton [🏠 Bureau] (retour immédiat à la grille 4×6)
 * - Bouton [←] (retour dans l'historique interne du module)
 * - Fausse barre d'adresse HTTP d'époque + lien discret vers web.archive.org
 */
export const RetroBrowserChrome: React.FC<RetroBrowserChromeProps> = ({
  activeSite,
  navState,
  onReturnDesktop,
  onGoBack,
  onGoHome,
}) => {
  const meta = getModuleMeta(activeSite);

  return (
    <nav
      aria-label="Barre de navigation rétro"
      className="no-print sticky top-[100px] z-30 w-full border-b-2 border-[#404040] bg-[#d4d0c8] px-[5px] py-[4px] shadow-sm dark:border-slate-700 dark:bg-[#1f242d] sm:px-[12px]"
    >
      <div className="mx-auto flex max-w-[1160px] flex-nowrap items-center gap-[4px] sm:gap-[7px]">
        {/* [🏠 Bureau] */}
        <button
          type="button"
          onClick={onReturnDesktop}
          aria-label="Retour au Bureau RétroWeb (grille 4×6)"
          className="win98-btn flex min-h-[38px] shrink-0 items-center gap-[4px] px-[7px] text-[12px] font-bold text-[#000080] sm:px-[10px]"
        >
          <span aria-hidden="true">🏠</span>
          <span>Bureau</span>
        </button>

        {/* [←] Retour historique interne */}
        <button
          type="button"
          onClick={onGoBack}
          disabled={!navState.canGoBack}
          aria-label="Page précédente dans le site"
          className="win98-btn flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center px-[7px] text-[14px] font-bold"
          title="Retour dans l'historique interne"
        >
          <span aria-hidden="true">←</span>
        </button>

        {/* Icône + Accueil du site actif (desktop) */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label={`Accueil de ${meta.label}`}
          title={`Revenir à l'accueil de ${meta.label}`}
          className="win98-btn hidden min-h-[38px] shrink-0 items-center gap-[5px] px-[8px] text-[12px] font-bold text-[#111111] md:flex"
        >
          <RetroDesktopIcon id={activeSite} size={18} />
          <span>{meta.shortLabel}</span>
        </button>

        {/* Fausse barre d'adresse HTTP d'époque */}
        <div
          className="win98-inset flex min-h-[36px] min-w-0 flex-1 items-center gap-[5px] px-[6px] font-retro-mono text-[11.5px] text-[#000000] sm:px-[8px] sm:text-[12px]"
          title={navState.url}
          aria-label="Adresse URL rétro actuelle"
        >
          <span className="hidden shrink-0 font-retro-sans text-[11px] font-bold text-[#555555] lg:inline">
            Adresse :
          </span>
          <span className="truncate">{navState.url}</span>
        </div>

        {/* Lien discret vers web.archive.org */}
        <a
          href={navState.waybackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="win98-btn flex min-h-[38px] shrink-0 items-center gap-[3px] px-[7px] text-[11px] font-bold text-[#000080] no-underline sm:px-[9px] sm:text-[12px]"
          title="Voir l'archive correspondante sur web.archive.org"
          aria-label="Ouvrir l'archive sur web.archive.org"
        >
          <span className="hidden sm:inline">Wayback</span>
          <span className="sm:hidden">Web</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </nav>
  );
};
