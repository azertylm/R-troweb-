import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { RETRO_PAGES } from '../../data/retroPages';
import {
  WANADOO_NEWS_1999,
  WANADOO_PAGES_PERSO,
  WANADOO_WEBMAIL_SAMPLES,
} from '../../data/wanadooData';
import { RetroNavigationState } from '../../types/retro';
import { ModemSoundController, playModem56kSound } from '../../utils/retroAudio';
import { buildWaybackUrl, formatWanadooForfait } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';
import { RetroModuleHandle } from './Google1998Module';

interface Wanadoo1999ModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type WanadooSection = 'infos' | 'perso' | 'guide' | 'mail';

const DEFAULT_FORFAIT_SECONDS = 32 * 3600 + 14 * 60; // 32h 14min

export const Wanadoo1999Module = React.forwardRef<RetroModuleHandle, Wanadoo1999ModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [activeSection, setActiveSection] = useState<WanadooSection>('infos');
    const [openPageSlug, setOpenPageSlug] = useState<string | null>(null);
    const [selectedMailId, setSelectedMailId] = useState<string>(WANADOO_WEBMAIL_SAMPLES[0].id);

    // État connexion 56k
    const [isConnected, setIsConnected] = useState(false);
    const [dialModalOpen, setDialModalOpen] = useState(false);
    const [dialStep, setDialStep] = useState<number>(0);
    const [soundMuted, setSoundMuted] = useState(false);
    const soundCtrlRef = useRef<ModemSoundController | null>(null);
    const dialTimersRef = useRef<number[]>([]);

    // Compteur de forfait temps réel sauvegardé en localStorage (32h 14min / 50h par défaut)
    const [forfaitSeconds, setForfaitSeconds] = useState<number>(() => {
      try {
        const saved = Number(localStorage.getItem('retroweb_wanadoo_forfait_sec'));
        return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_FORFAIT_SECONDS;
      } catch {
        return DEFAULT_FORFAIT_SECONDS;
      }
    });

    useEffect(() => {
      const interval = window.setInterval(() => {
        setForfaitSeconds((prev) => {
          const next = prev + (isConnected ? 5 : 1);
          try {
            localStorage.setItem('retroweb_wanadoo_forfait_sec', String(next));
          } catch {
            // ignore
          }
          return next;
        });
      }, 1000);
      return () => window.clearInterval(interval);
    }, [isConnected]);

    useEffect(() => {
      return () => {
        soundCtrlRef.current?.stop();
        dialTimersRef.current.forEach((id) => window.clearTimeout(id));
      };
    }, []);

    const goBack = () => {
      if (openPageSlug) {
        setOpenPageSlug(null);
      } else if (activeSection !== 'infos') {
        setActiveSection('infos');
      }
    };

    const goHome = () => {
      setOpenPageSlug(null);
      setActiveSection('infos');
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      if (openPageSlug) {
        const found = RETRO_PAGES.find((p) => p.slug === openPageSlug);
        onNavChange({
          url: found ? found.url : 'http://www.wanadoo.fr/',
          waybackUrl: found ? found.waybackUrl : buildWaybackUrl('http://www.wanadoo.fr/', '19991014'),
          canGoBack: true,
        });
      } else {
        const paths: Record<WanadooSection, string> = {
          infos: 'http://www.wanadoo.fr/bin/frame.cgi?u=infos',
          perso: 'http://perso.wanadoo.fr/',
          guide: 'http://www.wanadoo.fr/guide/',
          mail: 'http://messagerie.wanadoo.fr/',
        };
        onNavChange({
          url: paths[activeSection],
          waybackUrl: 'https://web.archive.org/web/19991014/http://www.wanadoo.fr/',
          canGoBack: activeSection !== 'infos',
        });
      }
    }, [isActive, activeSection, openPageSlug, onNavChange]);

    const clearDialTimers = () => {
      dialTimersRef.current.forEach((id) => window.clearTimeout(id));
      dialTimersRef.current = [];
    };

    const handleStartDial56k = () => {
      clearDialTimers();
      soundCtrlRef.current?.stop();
      setDialModalOpen(true);
      setDialStep(0);

      soundCtrlRef.current = playModem56kSound(soundMuted);

      const t1 = window.setTimeout(() => setDialStep(1), 900);
      const t2 = window.setTimeout(() => setDialStep(2), 2100);
      const t3 = window.setTimeout(() => setDialStep(3), 3600);
      const t4 = window.setTimeout(() => {
        setDialStep(4);
        setIsConnected(true);
      }, 4700);
      dialTimersRef.current = [t1, t2, t3, t4];
    };

    const handleMuteToggle = () => {
      const next = !soundMuted;
      setSoundMuted(next);
      if (next) {
        soundCtrlRef.current?.stop();
      }
    };

    const handleCloseDialModal = () => {
      clearDialTimers();
      soundCtrlRef.current?.stop();
      setDialModalOpen(false);
    };

    const handleDisconnect = () => {
      soundCtrlRef.current?.stop();
      setIsConnected(false);
    };

    const forfait = formatWanadooForfait(forfaitSeconds, 50);

    if (openPageSlug) {
      const page = RETRO_PAGES.find((p) => p.slug === openPageSlug) || RETRO_PAGES[0];
      return (
        <div className="min-h-[calc(100vh-150px)] bg-[#FFF8D6] px-[8px] py-[8px] dark:bg-slate-950">
          <RetroPageViewer
            page={page}
            onNavigateSlug={(slug) => setOpenPageSlug(slug)}
            onBackToOrigin={() => setOpenPageSlug(null)}
            originLabel="Wanadoo 1999"
          />
        </div>
      );
    }

    const dialMessages = [
      'Initialisation du modem Olitec Self Memory 56000 V.90...',
      'Numérotation en cours : 08 60 88 80 80 (France Télécom)...',
      'Négociation porteuse V.90 : Bip... Biiip... Kssssshhh...',
      'Vérification du nom d’utilisateur fti/wanadoo99 et du mot de passe...',
      'Connecté à 45,2 Kbits/s ! Bonne navigation sur Wanadoo !',
    ];

    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#E6ECF5] px-[6px] py-[10px] font-retro-sans text-[#000000] dark:bg-slate-900 sm:px-[14px]">
        <div className="mx-auto max-w-[980px] border-2 border-[#003399] bg-[#FFFFFF]">
          {/* En-tête Wanadoo Jaune #FFCC00 & Bleu #003399 */}
          <div className="flex flex-wrap items-center justify-between gap-[10px] border-b-2 border-[#003399] bg-[#FFCC00] px-[12px] py-[10px]">
            <div className="flex items-center gap-[10px]">
              <div className="border-2 border-white bg-[#003399] px-[10px] py-[4px] font-retro-verdana text-[20px] font-black tracking-tight text-[#FFCC00]">
                wanadoo
              </div>
              <div className="text-[12px] text-[#002266]">
                <div className="font-bold">Portail Grand Public — France Télécom (1999)</div>
                <div>Votre accès Internet 56k &amp; Services en ligne</div>
              </div>
            </div>

            <div className="border border-[#003399] bg-white px-[8px] py-[4px] font-retro-mono text-[11.5px] font-bold text-[#003399]">
              {isConnected ? '🟢 Connecté à 45,2 Kbits/s' : '⚪ Modem 56k en veille'}
            </div>
          </div>

          {/* Module culte Connexion 56k + Compteur de Forfait 50h */}
          <div className="border-b-2 border-[#003399] bg-[#003399] p-[10px] text-white sm:p-[12px]">
            <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2">
              {/* Bloc Connexion 56k */}
              <div className="border border-[#6699CC] bg-[#002266] p-[10px]">
                <div className="mb-[6px] font-retro-verdana text-[13px] font-bold text-[#FFCC00]">
                  📞 Kit de Connexion Wanadoo 56k (08 60 88 80 80)
                </div>
                <div className="flex flex-wrap items-center gap-[8px]">
                  {!isConnected ? (
                    <button
                      type="button"
                      onClick={handleStartDial56k}
                      className="win98-btn min-h-[44px] bg-[#FFCC00] px-[14px] py-[8px] text-[13px] font-bold text-[#002266]"
                    >
                      📞 Se connecter (56k)
                    </button>
                  ) : (
                    <>
                      <span className="border border-[#00FF66] bg-[#003311] px-[10px] py-[8px] font-retro-mono text-[12.5px] font-bold text-[#00FF66]">
                        ✓ Connecté à 45,2 Kbits/s
                      </span>
                      <button
                        type="button"
                        onClick={handleDisconnect}
                        className="win98-btn min-h-[44px] px-[12px] py-[6px] text-[12.5px] font-bold text-[#990000]"
                      >
                        Déconnecter
                      </button>
                    </>
                  )}
                </div>
                <p className="mt-[6px] text-[11.5px] text-[#CCE0FF]">
                  Astuce : prévenez la maison de ne pas décrocher le téléphone pendant la numérotation !
                </p>
              </div>

              {/* Bloc Compteur de Forfait temps réel */}
              <div className="border border-[#6699CC] bg-[#002266] p-[10px]">
                <div className="mb-[4px] flex flex-wrap items-center justify-between gap-[6px]">
                  <span className="font-retro-verdana text-[13px] font-bold text-[#FFCC00]">
                    ⏱ Compteur Forfait Intégrale 50h
                  </span>
                  <span className="font-retro-mono text-[12px] font-bold tabular-nums text-white" data-testid="wanadoo-forfait">
                    {forfait.label}
                  </span>
                </div>

                <div className="h-[14px] w-full border border-white bg-[#001133] p-[1px]">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${forfait.percent}%`,
                      backgroundColor: forfait.isOverLimit ? '#FF3333' : '#FFCC00',
                    }}
                  />
                </div>

                <div className="mt-[6px] flex flex-wrap items-center justify-between gap-[6px] text-[11.5px]">
                  <span className="text-[#CCE0FF]">
                    Tarif France Télécom : 145 F/mois ({forfait.percent} % utilisé)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = forfait.isOverLimit ? DEFAULT_FORFAIT_SECONDS : 50 * 3600 + 180;
                      setForfaitSeconds(next);
                      try {
                        localStorage.setItem('retroweb_wanadoo_forfait_sec', String(next));
                      } catch {
                        // ignore
                      }
                    }}
                    className="win98-btn min-h-[32px] px-[8px] text-[11px] font-bold text-[#003399]"
                  >
                    {forfait.isOverLimit ? 'Réinitialiser forfait' : 'Simuler fin de mois'}
                  </button>
                </div>

                {forfait.isOverLimit && (
                  <div
                    role="alert"
                    className="mt-[6px] border border-[#FFCC00] bg-[#CC0000] px-[8px] py-[5px] text-[12px] font-bold text-[#FFFF99]"
                  >
                    ⚠ Attention, hors-forfait France Télécom ! (+0,24 F / minute en heures pleines)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Onglets rubriques Wanadoo */}
          <nav
            aria-label="Rubriques du portail Wanadoo 1999"
            className="flex flex-wrap gap-[4px] border-b border-[#CCCCCC] bg-[#FFF5CC] px-[10px] py-[8px]"
          >
            {(
              [
                { id: 'infos', label: '📰 Infos du jour 1999' },
                { id: 'perso', label: '🏠 Pages Perso' },
                { id: 'guide', label: '🧭 Guide Web' },
                { id: 'mail', label: '✉ Messagerie Wanadoo' },
              ] as { id: WanadooSection; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`min-h-[42px] cursor-pointer border-2 px-[12px] py-[6px] text-[13px] font-bold ${
                  activeSection === tab.id
                    ? 'border-[#003399] bg-[#003399] text-[#FFCC00]'
                    : 'border-[#CC9900] bg-white text-[#003399] hover:bg-[#FFEEAA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Contenu de la rubrique active */}
          <div className="p-[12px] sm:p-[16px]">
            {activeSection === 'infos' && (
              <div className="space-y-[12px]">
                <h2 className="border-b-2 border-[#FFCC00] pb-[4px] font-retro-verdana text-[16px] font-bold text-[#003399]">
                  Infos du jour — Dépêches AFP / Wanadoo (Automne 1999)
                </h2>
                <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2">
                  {WANADOO_NEWS_1999.map((item) => (
                    <article key={item.id} className="border border-[#CCCCCC] bg-[#FAFAFA] p-[10px]">
                      <div className="mb-[4px] flex items-center justify-between text-[11px] font-bold">
                        <span className="bg-[#003399] px-[6px] py-[1px] text-[#FFCC00]">{item.category}</span>
                        <span className="font-retro-mono text-[#64748B]">{item.time}</span>
                      </div>
                      <h3 className="text-[14.5px] font-bold text-[#003399]">{item.title}</h3>
                      <p className="mt-[4px] text-[13px] leading-snug text-[#222222]">{item.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'perso' && (
              <div className="space-y-[10px]">
                <h2 className="border-b-2 border-[#FFCC00] pb-[4px] font-retro-verdana text-[16px] font-bold text-[#003399]">
                  Pages Perso Wanadoo (10 Mo offerts avec votre abonnement)
                </h2>
                <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2">
                  {WANADOO_PAGES_PERSO.map((pp) => (
                    <div key={pp.slug} className="border border-[#003399] bg-[#FFFDF0] p-[10px]">
                      <button
                        type="button"
                        onClick={() => setOpenPageSlug(pp.slug)}
                        className="retro-link text-left text-[15px] font-bold"
                      >
                        {pp.title}
                      </button>
                      <div className="mt-[2px] font-retro-mono text-[11px] text-[#006600]">{pp.url}</div>
                      <p className="mt-[4px] text-[13px] text-[#333333]">{pp.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'guide' && (
              <div className="space-y-[10px]">
                <h2 className="border-b-2 border-[#FFCC00] pb-[4px] font-retro-verdana text-[16px] font-bold text-[#003399]">
                  Guide Web Wanadoo — Les meilleurs sites francophones 1999
                </h2>
                <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2 md:grid-cols-3">
                  {RETRO_PAGES.slice(0, 9).map((p) => (
                    <div key={p.slug} className="border border-[#CCCCCC] bg-[#F8FAFC] p-[8px]">
                      <div className="text-[11px] font-bold text-[#FF6600]">{p.category}</div>
                      <button
                        type="button"
                        onClick={() => setOpenPageSlug(p.slug)}
                        className="retro-link text-left text-[13.5px] font-bold"
                      >
                        {p.title.split(' — ')[0].split(' - ')[0]}
                      </button>
                      <p className="mt-[2px] line-clamp-2 text-[12px] text-[#475569]">{p.snippet}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'mail' && (
              <div className="space-y-[10px]">
                <h2 className="border-b-2 border-[#FFCC00] pb-[4px] font-retro-verdana text-[16px] font-bold text-[#003399]">
                  Messagerie Wanadoo — abonné99@wanadoo.fr (POP3 / Webmail)
                </h2>
                <div className="grid grid-cols-1 gap-[10px] md:grid-cols-[260px_1fr]">
                  <div className="space-y-[4px]">
                    {WANADOO_WEBMAIL_SAMPLES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMailId(m.id)}
                        className={`w-full cursor-pointer border p-[8px] text-left text-[12.5px] ${
                          selectedMailId === m.id
                            ? 'border-[#003399] bg-[#FFF5CC] font-bold'
                            : 'border-[#CCCCCC] bg-white hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <div className="text-[#003399]">{m.from}</div>
                        <div className="truncate text-[#111111]">{m.subject}</div>
                        <div className="text-[11px] text-[#64748B]">{m.date}</div>
                      </button>
                    ))}
                  </div>
                  {(() => {
                    const activeMail =
                      WANADOO_WEBMAIL_SAMPLES.find((m) => m.id === selectedMailId) || WANADOO_WEBMAIL_SAMPLES[0];
                    return (
                      <div className="border border-[#003399] bg-[#FAFAFA] p-[12px]">
                        <div className="border-b border-[#CCCCCC] pb-[6px] text-[13px]">
                          <div>
                            <strong>De :</strong> {activeMail.from}
                          </div>
                          <div>
                            <strong>Objet :</strong> <span className="font-bold text-[#003399]">{activeMail.subject}</span>
                          </div>
                          <div>
                            <strong>Date :</strong> {activeMail.date}
                          </div>
                        </div>
                        <p className="mt-[10px] text-[14px] leading-relaxed text-[#111111]">{activeMail.body}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Fenêtre modale rétro de numérotation 56k (08 60 88 80 80) */}
        {dialModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-[12px]">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="wanadoo-dial-title"
              className="win98-outset w-full max-w-[440px] p-[3px] text-[#000000]"
            >
              <div className="win98-titlebar flex items-center justify-between px-[8px] py-[5px] text-[13px] font-bold">
                <span id="wanadoo-dial-title">Connexion à Wanadoo (56k)</span>
                <button
                  type="button"
                  onClick={handleCloseDialModal}
                  aria-label="Fermer la fenêtre de connexion"
                  className="win98-btn flex h-[20px] w-[20px] items-center justify-center text-[11px] font-bold"
                >
                  ×
                </button>
              </div>

              <div className="bg-[#ECE9D8] p-[14px] text-[13px]">
                <div className="mb-[10px] flex items-center gap-[12px]">
                  <div className="win98-inset flex h-[48px] w-[48px] shrink-0 items-center justify-center bg-[#003399] text-[24px]">
                    ☎️
                  </div>
                  <div>
                    <div className="font-bold text-[#003399]">Numéro composé : 08 60 88 80 80</div>
                    <div className="text-[12px] text-[#333333]">Modem : Olitec 56000 V.90 sur COM2</div>
                  </div>
                </div>

                {/* Journal d'étape de numérotation */}
                <div className="win98-inset mb-[10px] bg-white p-[10px] font-retro-mono text-[12px]">
                  <div className="font-bold text-[#003399]">{dialMessages[dialStep]}</div>
                  <div className="mt-[8px] h-[14px] w-full border border-[#808080] bg-[#EEEEEE]">
                    <div
                      className="h-full bg-[#000080] transition-all duration-500"
                      style={{ width: `${Math.min(100, (dialStep + 1) * 20)}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-[8px]">
                  <button
                    type="button"
                    onClick={handleMuteToggle}
                    className="win98-btn min-h-[40px] px-[12px] text-[12.5px] font-bold"
                  >
                    {soundMuted ? '🔇 Son coupé' : '🔊 Couper le son'}
                  </button>

                  {dialStep >= 4 ? (
                    <button
                      type="button"
                      onClick={handleCloseDialModal}
                      className="win98-btn min-h-[40px] px-[16px] text-[13px] font-bold text-[#006600]"
                    >
                      OK — Surfer à 45,2 Kbits/s !
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCloseDialModal}
                      className="win98-btn min-h-[40px] px-[14px] text-[12.5px]"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

Wanadoo1999Module.displayName = 'Wanadoo1999Module';
