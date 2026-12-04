import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { MINITEL_ANNUAIRE_ENTRIES, MINITEL_SERVICES } from '../../data/minitelData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, normalizeText, resolveMinitelCode } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface MinitelModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type MinitelServiceId = 'SOMMAIRE' | 'METEO' | 'SNCF' | 'HOROSCOPE' | 'ANNUAIRE' | 'BLAGUES' | 'UNKNOWN';
type CrtMode = 'bw' | 'amber' | 'green';

export const Minitel3615Module = forwardRef<RetroModuleHandle, MinitelModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [connected, setConnected] = useState(true);
    const [crtMode, setCrtMode] = useState<CrtMode>('bw');
    const [service, setService] = useState<MinitelServiceId>('SOMMAIRE');
    const [pageIdx, setPageIdx] = useState(0);
    const [codeInput, setCodeInput] = useState('3615 ');
    const [annuaireQuery, setAnnuaireQuery] = useState('');
    const [visibleLinesCount, setVisibleLinesCount] = useState(20);

    // Construit les lignes vidéotex du service courant
    const getCurrentScreen = (): { header: string; lines: string[]; totalPages: number } => {
      if (!connected) {
        return {
          header: 'MINITEL 1B — HORS LIGNE (VEILLE)',
          lines: [
            '',
            '  ====================================  ',
            '      TERMINAL DECONNECTE (FIN)         ',
            '  ====================================  ',
            '',
            '  APPUYEZ SUR [CONNEXION/FIN] POUR      ',
            '  REPRENDRE LA LIGNE TELETEL 1200 BDS.  ',
          ],
          totalPages: 1,
        };
      }

      if (service === 'ANNUAIRE') {
        const norm = normalizeText(annuaireQuery);
        const matches = MINITEL_ANNUAIRE_ENTRIES.filter(
          (e) => !norm || normalizeText(`${e.name} ${e.city}`).includes(norm)
        );
        const lines = [
          '========================================',
          '  3615 ANNUAIRE — PAGES BLANCHES (1998) ',
          '========================================',
          `  RECHERCHE : ${annuaireQuery.trim().toUpperCase() || '(TOUS LES ABONNES)'}`,
          '',
          ...(matches.length > 0
            ? matches.map(
                (m) => `  ${m.name.padEnd(15, ' ')} ${m.city.padEnd(11, ' ')} ${m.phone}`
              )
            : ['  AUCUN ABONNE TROUVE POUR CE NOM.']),
          '',
          '----------------------------------------',
          '  FILTREZ CI-DESSOUS OU [SOMMAIRE]',
        ];
        return { header: '3615 ANNUAIRE — PAGES BLANCHES', lines, totalPages: 1 };
      }

      if (service === 'UNKNOWN') {
        return {
          header: '3615 — SERVICE INCONNU',
          lines: [
            '========================================',
            '  CODE TELETEL NON RECONNU              ',
            '========================================',
            '',
            '  CODES VALIDES SUR CE TERMINAL :',
            '  * 3615 SOMMAIRE',
            '  * 3615 METEO',
            '  * 3615 SNCF',
            '  * 3615 HOROSCOPE',
            '  * 3615 ANNUAIRE',
            '  * 3615 BLAGUES',
            '',
            '  APPUYEZ SUR [SOMMAIRE] POUR REVENIR.',
          ],
          totalPages: 1,
        };
      }

      const pages = MINITEL_SERVICES[service];
      const safePage = pages[Math.min(pageIdx, pages.length - 1)] || pages[0];
      return {
        header: safePage.header,
        lines: safePage.lines,
        totalPages: pages.length,
      };
    };

    const currentScreen = getCurrentScreen();

    // Affichage progressif ligne par ligne façon 1200 bauds
    useEffect(() => {
      if (!isActive) return;
      setVisibleLinesCount(1);
      const total = currentScreen.lines.length;
      const timer = window.setInterval(() => {
        setVisibleLinesCount((c) => {
          if (c >= total) {
            window.clearInterval(timer);
            return total;
          }
          return c + 1;
        });
      }, 45);
      return () => window.clearInterval(timer);
    }, [isActive, service, pageIdx, connected, annuaireQuery]);

    const openService = (target: MinitelServiceId) => {
      setConnected(true);
      setService(target);
      setPageIdx(0);
      setCodeInput(target === 'UNKNOWN' ? '3615 ' : `3615 ${target}`);
    };

    const handleEnvoi = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      const resolved = resolveMinitelCode(codeInput);
      openService(resolved);
    };

    const handleSommaire = () => openService('SOMMAIRE');

    const handleSuite = () => {
      if (!connected) return;
      if (pageIdx + 1 < currentScreen.totalPages) {
        setPageIdx((p) => p + 1);
      }
    };

    const handleRetour = () => {
      if (!connected) return;
      if (pageIdx > 0) {
        setPageIdx((p) => p - 1);
      } else if (service !== 'SOMMAIRE') {
        openService('SOMMAIRE');
      }
    };

    const handleCorrection = () => {
      setCodeInput('3615 ');
      if (service === 'ANNUAIRE') setAnnuaireQuery('');
    };

    const handleConnexionFin = () => {
      setConnected((c) => !c);
    };

    useImperativeHandle(ref, () => ({
      goBack: handleRetour,
      goHome: handleSommaire,
    }));

    useEffect(() => {
      if (!isActive) return;
      onNavChange({
        url: `teletel://3615/${service.toLowerCase()}`,
        waybackUrl: buildWaybackUrl('http://www.minitel.fr/', '19981115'),
        canGoBack: service !== 'SOMMAIRE' || pageIdx > 0,
      });
    }, [isActive, service, pageIdx, onNavChange]);

    const crtClasses: Record<CrtMode, { screen: string; header: string }> = {
      bw: {
        screen: 'bg-[#121212] text-[#E6E6E6]',
        header: 'bg-[#E6E6E6] text-[#111111]',
      },
      amber: {
        screen: 'bg-[#1A1002] text-[#FFB000]',
        header: 'bg-[#FFB000] text-[#1A1002]',
      },
      green: {
        screen: 'bg-[#061408] text-[#33FF66]',
        header: 'bg-[#33FF66] text-[#061408]',
      },
    };

    const crt = crtClasses[crtMode];

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#3E352B] px-[6px] py-[12px] font-retro-sans text-[#111111]">
        {/* Boîtier Minitel 1B marron/beige */}
        <div className="mx-auto max-w-[680px] border-4 border-t-[#DFD4C0] border-l-[#DFD4C0] border-r-[#5A4B3C] border-b-[#5A4B3C] bg-[#C4B69E] p-[10px] sm:p-[16px] shadow-xl">
          {/* En-tête boîtier Minitel + Sélecteur mode CRT */}
          <div className="mb-[10px] flex flex-wrap items-center justify-between gap-[6px]">
            <div className="flex items-center gap-[8px]">
              <span className="border border-[#4E4234] bg-[#4E4234] px-[8px] py-[2px] font-retro-mono text-[11px] font-bold tracking-widest text-[#F5EFE6]">
                FRANCE TELECOM • MINITEL 1B
              </span>
              <span
                className={`inline-block h-[10px] w-[10px] rounded-full border border-[#222222] ${
                  connected ? 'bg-[#00DD44]' : 'bg-[#CC2222]'
                }`}
                title={connected ? 'Connecté 1200 bauds' : 'Déconnecté'}
              />
            </div>

            <div className="flex items-center gap-[4px] text-[11px] font-bold">
              {(
                [
                  { id: 'bw', label: 'N&B' },
                  { id: 'amber', label: 'Ambre' },
                  { id: 'green', label: 'Vert' },
                ] as { id: CrtMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCrtMode(m.id)}
                  className={`min-h-[30px] cursor-pointer border px-[8px] text-[11px] font-bold ${
                    crtMode === m.id
                      ? 'border-[#111111] bg-[#4E4234] text-white'
                      : 'border-[#7A6B59] bg-[#DFD4C0] text-[#2B2218]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* ÉCRAN CATHODIQUE VIDÉOTEX */}
          <div className="border-4 border-t-[#3A3127] border-l-[#3A3127] border-r-[#E6DCC8] border-b-[#E6DCC8] bg-[#24201C] p-[6px]">
            <div
              className={`min-h-[280px] overflow-x-auto p-[8px] font-retro-mono text-[12px] leading-[1.4] sm:text-[13px] ${crt.screen}`}
            >
              {/* Ligne 0 inversée (barre de statut Minitel) */}
              <div className={`mb-[6px] flex items-center justify-between px-[6px] py-[2px] font-bold ${crt.header}`}>
                <span className="truncate">{currentScreen.header}</span>
                <span className="ml-[6px] shrink-0">
                  {connected ? 'F' : 'D'} • P.{pageIdx + 1}/{currentScreen.totalPages}
                </span>
              </div>

              {/* Lignes progressives 1200 bauds */}
              <pre className="m-0 whitespace-pre font-retro-mono">
                {currentScreen.lines.slice(0, visibleLinesCount).join('\n')}
              </pre>
            </div>
          </div>

          {/* Recherche directe Pages Blanches quand 3615 ANNUAIRE est actif */}
          {connected && service === 'ANNUAIRE' && (
            <div className="mt-[8px] flex items-center gap-[6px] border border-[#7A6B59] bg-[#D8CCB7] p-[6px]">
              <label htmlFor="minitel-annuaire" className="text-[11px] font-bold text-[#2B2218]">
                Nom ou ville :
              </label>
              <input
                id="minitel-annuaire"
                type="text"
                value={annuaireQuery}
                onChange={(e) => setAnnuaireQuery(e.target.value)}
                placeholder="Ex: DUPONT, LILLE, RONCQ..."
                className="win98-inset min-h-[36px] flex-1 bg-white px-[8px] font-retro-mono text-[12px] uppercase"
              />
            </div>
          )}

          {/* Zone de saisie 3615 + Raccourcis rapides */}
          <form onSubmit={handleEnvoi} className="mt-[10px] space-y-[8px]">
            <div className="flex flex-wrap items-center gap-[6px]">
              <label htmlFor="minitel-code-input" className="font-retro-mono text-[12px] font-bold text-[#2B2218]">
                CODE :
              </label>
              <input
                id="minitel-code-input"
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="3615 METEO, 3615 SNCF..."
                className="win98-inset min-h-[40px] flex-1 min-w-[160px] bg-[#FFFDF7] px-[8px] font-retro-mono text-[13px] font-bold uppercase text-[#111111]"
              />
              <button
                type="submit"
                className="min-h-[40px] cursor-pointer border-2 border-t-[#88EEAA] border-l-[#88EEAA] border-r-[#0B5A24] border-b-[#0B5A24] bg-[#1E8E3E] px-[14px] font-retro-mono text-[12px] font-bold text-white active:translate-y-[1px]"
              >
                ENVOI
              </button>
            </div>

            {/* CLAVIER DE TOUCHES DE FONCTION MINITEL */}
            <div className="grid grid-cols-3 gap-[6px] sm:grid-cols-6">
              <button
                type="button"
                onClick={handleSommaire}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#99B8E6] border-l-[#99B8E6] border-r-[#1E3A5F] border-b-[#1E3A5F] bg-[#3B6998] px-[4px] font-retro-mono text-[11px] font-bold text-white"
              >
                Sommaire
              </button>
              <button
                type="button"
                onClick={handleSuite}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#99DDE6] border-l-[#99DDE6] border-r-[#1B5861] border-b-[#1B5861] bg-[#2B8A99] px-[4px] font-retro-mono text-[11px] font-bold text-white"
              >
                Suite
              </button>
              <button
                type="button"
                onClick={handleRetour}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#E0D8CC] border-l-[#E0D8CC] border-r-[#5A5044] border-b-[#5A5044] bg-[#8C7F6D] px-[4px] font-retro-mono text-[11px] font-bold text-white"
              >
                Retour
              </button>
              <button
                type="button"
                onClick={handleCorrection}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#FFE499] border-l-[#FFE499] border-r-[#8A5A00] border-b-[#8A5A00] bg-[#D99000] px-[4px] font-retro-mono text-[11px] font-bold text-white"
              >
                Correction
              </button>
              <button
                type="button"
                onClick={() => handleEnvoi()}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#88EEAA] border-l-[#88EEAA] border-r-[#0B5A24] border-b-[#0B5A24] bg-[#1E8E3E] px-[4px] font-retro-mono text-[11px] font-bold text-white"
              >
                Envoi
              </button>
              <button
                type="button"
                onClick={handleConnexionFin}
                className="min-h-[42px] cursor-pointer border-2 border-t-[#FF9999] border-l-[#FF9999] border-r-[#7A1414] border-b-[#7A1414] bg-[#C62828] px-[4px] font-retro-mono text-[10.5px] font-bold text-white"
              >
                Conn./Fin
              </button>
            </div>

            {/* Raccourcis tactiles 3615 */}
            <div className="flex flex-wrap items-center gap-[4px] pt-[2px]">
              <span className="font-retro-mono text-[10.5px] font-bold text-[#3E352B]">Accès direct :</span>
              {(['SOMMAIRE', 'METEO', 'SNCF', 'HOROSCOPE', 'ANNUAIRE', 'BLAGUES'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => openService(code)}
                  className="min-h-[32px] cursor-pointer border border-[#5A4B3C] bg-[#EFE7D8] px-[7px] font-retro-mono text-[11px] font-bold text-[#2B2218] hover:bg-[#FFFFFF]"
                >
                  3615 {code}
                </button>
              ))}
            </div>
          </form>
        </div>
      </div>
    );
  }
);

Minitel3615Module.displayName = 'Minitel3615Module';
