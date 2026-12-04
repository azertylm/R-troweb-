import React, { useState } from 'react';
import { RetroModuleMeta } from '../types/retro';
import { buildWaybackUrl } from '../utils/retroLogic';
import { RetroDesktopIcon } from './RetroDesktopIcons';

interface PendingSitePageProps {
  moduleMeta: RetroModuleMeta;
  onReturnDesktop: () => void;
}

export const PendingSitePage: React.FC<PendingSitePageProps> = ({ moduleMeta, onReturnDesktop }) => {
  const [progress, setProgress] = useState(42);
  const [retryNote, setRetryNote] = useState<string | null>(null);
  const waybackUrl = buildWaybackUrl(moduleMeta.defaultUrl, moduleMeta.waybackTimestamp);

  const handleNudgeModem = () => {
    setProgress((prev) => (prev >= 98 ? 42 : Math.min(98, prev + 7)));
    setRetryNote('Bip... Kssssshhh... Quelqu’un a décroché le téléphone dans le salon ! Reprise à 56k...');
  };

  return (
    <div className="min-h-[calc(100vh-150px)] bg-[#DFDFDF] px-[10px] py-[16px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
      <div className="win98-outset mx-auto max-w-[680px] p-[3px] text-[#000000]">
        {/* Barre de titre Win98 */}
        <div className="win98-titlebar flex items-center justify-between px-[10px] py-[5px] text-[13px] font-bold">
          <span>🚧 {moduleMeta.label} — En construction</span>
          <span className="font-retro-mono text-[11px]">{moduleMeta.year}</span>
        </div>

        {/* Ruban chantier animé en CSS */}
        <div className="retro-hazard-bar h-[16px] w-full border-y border-[#000000]" aria-hidden="true" />

        <div className="bg-[#FFFFFF] p-[16px] text-center sm:p-[24px]">
          <div className="mx-auto mb-[12px] flex items-center justify-center gap-[14px]">
            {/* Panneau chantier triangulaire rétro SVG */}
            <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
              <polygon points="26,4 50,46 2,46" fill="#FFCC00" stroke="#000000" strokeWidth="3" />
              <rect x="23" y="18" width="6" height="14" fill="#000000" />
              <rect x="23" y="35" width="6" height="6" fill="#000000" />
            </svg>
            <div className="win98-outset p-[6px]">
              <RetroDesktopIcon id={moduleMeta.id} size={48} />
            </div>
            <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
              <polygon points="26,4 50,46 2,46" fill="#FFCC00" stroke="#000000" strokeWidth="3" />
              <rect x="23" y="18" width="6" height="14" fill="#000000" />
              <rect x="23" y="35" width="6" height="6" fill="#000000" />
            </svg>
          </div>

          <h2 className="font-retro-serif text-[22px] font-bold text-[#000080] sm:text-[26px]">
            Page en construction
          </h2>
          <p className="mt-[6px] font-retro-verdana text-[14px] font-bold text-[#CC0000]">
            Installation prévue lors du prochain chargement 56k !
          </p>

          <p className="mx-auto mt-[10px] max-w-[500px] text-[14px] leading-relaxed text-[#222222]">
            Le module <strong>{moduleMeta.label} ({moduleMeta.year})</strong> — <em>{moduleMeta.description}</em> — est
            actuellement en cours de transfert sur nos disquettes 3"1/2.
          </p>

          {/* Barre de progression 56k rétro */}
          <div className="mx-auto mt-[16px] max-w-[440px] border border-[#808080] bg-[#ECE9D8] p-[10px] text-left">
            <div className="mb-[4px] flex justify-between font-retro-mono text-[11px] font-bold">
              <span>Téléchargement de {moduleMeta.id}_setup.exe...</span>
              <span className="tabular-nums">{progress} %</span>
            </div>
            <div className="win98-inset h-[20px] w-full overflow-hidden bg-white p-[2px]">
              <div
                className="h-full bg-[#000080]"
                style={{
                  width: `${progress}%`,
                  backgroundImage: 'repeating-linear-gradient(90deg, #000080 0 10px, #FFFFFF 10px 12px)',
                }}
              />
            </div>
            <div className="mt-[4px] flex justify-between font-retro-mono text-[11px] text-[#444444]">
              <span>Débit : 3,8 Ko/sec (Modem 56k)</span>
              <span>Temps restant : 2h 47min</span>
            </div>
          </div>

          {retryNote && (
            <p
              role="status"
              className="mx-auto mt-[10px] max-w-[440px] border border-[#CC9900] bg-[#FFFFCC] px-[10px] py-[6px] text-[12px] text-[#333300]"
            >
              {retryNote}
            </p>
          )}

          {/* Boutons d'action */}
          <div className="mt-[18px] flex flex-wrap items-center justify-center gap-[8px]">
            <button
              type="button"
              onClick={onReturnDesktop}
              className="win98-btn min-h-[44px] px-[14px] py-[8px] text-[13px] font-bold text-[#000080]"
            >
              🏠 Retour au Bureau RétroWeb
            </button>
            <button
              type="button"
              onClick={handleNudgeModem}
              className="win98-btn min-h-[44px] px-[12px] py-[8px] text-[13px]"
            >
              📞 Relancer le modem 56k
            </button>
            <a
              href={waybackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="win98-btn inline-flex min-h-[44px] items-center px-[12px] py-[8px] text-[13px] text-[#000080] no-underline"
            >
              Voir l’archive Wayback ↗
            </a>
          </div>
        </div>

        <div className="retro-hazard-bar h-[12px] w-full border-t border-[#000000]" aria-hidden="true" />
      </div>
    </div>
  );
};
