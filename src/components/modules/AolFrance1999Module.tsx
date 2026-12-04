import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AolChatLine, AolEmail, INITIAL_AOL_CHAT, INITIAL_AOL_EMAILS } from '../../data/aolData';
import { RetroNavigationState } from '../../types/retro';
import { playAolMailChime, playModem56kSound } from '../../utils/retroAudio';
import { buildWaybackUrl, resolveAolKeyword } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface AolModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type AolWindowId = 'WELCOME' | 'MAIL' | 'CINEMA' | 'MUSIQUE' | 'CHAT' | 'FORFAIT' | 'UNKNOWN';

const AOL_STORAGE_KEY = 'retroweb_aol_state_v1';

const DIAL_STEPS = [
  { step: 1, label: '1. Initialisation du modem 56k Olitec...', detail: 'ATZ OK — ATDT 08 60 88 80 80' },
  { step: 2, label: '2. Connexion au réseau AOL France...', detail: 'Négociation V.90 à 49 333 bps' },
  { step: 3, label: '3. Vérification du mot de passe...', detail: 'Compte CD « 50 heures offertes » reconnu' },
  { step: 4, label: '4. Bienvenue sur AOL 4.0 !', detail: 'Ouverture du bureau AOL et vérification du courrier...' },
];

export const AolFrance1999Module = forwardRef<RetroModuleHandle, AolModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [phase, setPhase] = useState<'cd-login' | 'connecting' | 'desktop'>(() => {
      try {
        const saved = localStorage.getItem(AOL_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.hasConnectedOnce) return 'desktop';
        }
      } catch {
        // ignore
      }
      return 'cd-login';
    });

    const [pseudo, setPseudo] = useState<string>(() => {
      try {
        const saved = localStorage.getItem(AOL_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.pseudo === 'string' && parsed.pseudo) return parsed.pseudo;
        }
      } catch {
        // ignore
      }
      return 'InvitéAOL99';
    });

    const [dialStep, setDialStep] = useState(0);
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const [soundMuted, setSoundMuted] = useState(false);

    const [activeWindow, setActiveWindow] = useState<AolWindowId>('WELCOME');
    const [windowHistory, setWindowHistory] = useState<AolWindowId[]>(['WELCOME']);
    const [keywordInput, setKeywordInput] = useState('');
    const [unknownKeyword, setUnknownKeyword] = useState('');

    const [emails, setEmails] = useState<AolEmail[]>(() => {
      try {
        const saved = localStorage.getItem(AOL_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.emails) && parsed.emails.length > 0) return parsed.emails;
        }
      } catch {
        // ignore
      }
      return INITIAL_AOL_EMAILS;
    });
    const [selectedEmailId, setSelectedEmailId] = useState<string>(INITIAL_AOL_EMAILS[0].id);

    const [chatLines, setChatLines] = useState<AolChatLine[]>(INITIAL_AOL_CHAT);
    const [chatDraft, setChatDraft] = useState('');
    const chatBoxRef = useRef<HTMLDivElement | null>(null);
    const modemCtrlRef = useRef<{ stop: () => void } | null>(null);
    const timersRef = useRef<number[]>([]);

    const unreadCount = emails.filter((e) => !e.read).length;

    const persist = (connected: boolean, nextPseudo: string, nextEmails: AolEmail[]) => {
      try {
        localStorage.setItem(
          AOL_STORAGE_KEY,
          JSON.stringify({
            hasConnectedOnce: connected,
            pseudo: nextPseudo,
            emails: nextEmails,
          })
        );
      } catch {
        // ignore
      }
    };

    const clearConnectionTimers = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      modemCtrlRef.current?.stop();
      modemCtrlRef.current = null;
    };

    useEffect(() => {
      if (!isActive) {
        clearConnectionTimers();
      }
      return () => {
        clearConnectionTimers();
      };
    }, [isActive]);

    useEffect(() => {
      if (chatBoxRef.current) {
        chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
      }
    }, [chatLines, activeWindow]);

    const openAolWindow = (win: AolWindowId) => {
      setActiveWindow(win);
      setWindowHistory((prev) => [...prev, win]);
    };

    const goBack = () => {
      if (phase !== 'desktop') {
        clearConnectionTimers();
        setPhase('cd-login');
        return;
      }
      setWindowHistory((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.slice(0, -1);
        setActiveWindow(next[next.length - 1]);
        return next;
      });
    };

    const goHome = () => {
      if (phase !== 'desktop') {
        setPhase('desktop');
      }
      setActiveWindow('WELCOME');
      setWindowHistory(['WELCOME']);
    };

    useImperativeHandle(ref, () => ({
      goBack,
      goHome,
    }));

    useEffect(() => {
      if (!isActive) return;
      const suffix =
        phase !== 'desktop'
          ? 'connexion-cd-50h/'
          : activeWindow === 'WELCOME'
            ? ''
            : `mot-cle/${activeWindow.toLowerCase()}/`;
      const url = `http://www.aol.fr/${suffix}`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl(url, '19991012'),
        canGoBack: phase === 'desktop' && windowHistory.length > 1,
      });
    }, [isActive, phase, activeWindow, windowHistory.length, onNavChange]);

    const finishConnection = (announceMail: boolean) => {
      clearConnectionTimers();
      setPhase('desktop');
      setActiveWindow('WELCOME');
      setWindowHistory(['WELCOME']);
      persist(true, pseudo, emails);
      if (announceMail && !soundMuted) {
        playAolMailChime(voiceEnabled);
      }
    };

    const startCdConnection = () => {
      clearConnectionTimers();
      setPhase('connecting');
      setDialStep(0);
      if (!soundMuted) {
        modemCtrlRef.current = playModem56kSound(false);
      }

      const t1 = window.setTimeout(() => setDialStep(1), 900);
      const t2 = window.setTimeout(() => setDialStep(2), 1850);
      const t3 = window.setTimeout(() => setDialStep(3), 2750);
      const t4 = window.setTimeout(() => finishConnection(true), 3600);
      timersRef.current = [t1, t2, t3, t4];
    };

    const handleKeywordSubmit = (e: React.FormEvent, forcedKeyword?: string) => {
      e.preventDefault();
      const raw = (forcedKeyword ?? keywordInput).trim();
      if (!raw) return;
      const resolved = resolveAolKeyword(raw);
      if (resolved === 'UNKNOWN') {
        setUnknownKeyword(raw);
      }
      openAolWindow(resolved);
      if (forcedKeyword) setKeywordInput(forcedKeyword);
    };

    const handleOpenMailbox = () => {
      if (!soundMuted) {
        playAolMailChime(voiceEnabled);
      }
      openAolWindow('MAIL');
    };

    const handleSelectEmail = (id: string) => {
      setSelectedEmailId(id);
      const updated = emails.map((m) => (m.id === id ? { ...m, read: true } : m));
      setEmails(updated);
      persist(true, pseudo, updated);
    };

    const handleSendChat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatDraft.trim()) return;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const userLine: AolChatLine = {
        id: `c-${Date.now()}`,
        author: pseudo || 'InvitéAOL99',
        text: chatDraft.trim(),
        time,
      };
      const botReplies = [
        'Bienvenue dans le salon AOL ! Tape CINEMA ou FORFAIT dans la barre Mots-Clés ;)',
        'Haha trop bien le CD AOL 50h, j’en ai reçu 3 dans ma boîte aux lettres cette semaine !',
        'Oui moi aussi j’ai eu « Vous avez un email ! » en me connectant à 56k !',
      ];
      const reply: AolChatLine = {
        id: `c-bot-${Date.now() + 1}`,
        author: 'Stephane_75',
        text: botReplies[chatLines.length % botReplies.length],
        time,
      };
      setChatLines((prev) => [...prev, userLine, reply]);
      setChatDraft('');
    };

    const selectedEmail = emails.find((e) => e.id === selectedEmailId) || emails[0];

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#004E98] px-[6px] py-[10px] font-retro-sans text-[#000000] sm:px-[14px]">
        <div className="win98-outset mx-auto max-w-[880px] p-[2px]">
          {/* Barre de titre AOL 4.0 */}
          <div className="win98-titlebar flex items-center justify-between gap-[8px] px-[8px] py-[5px]">
            <div className="flex items-center gap-[6px] min-w-0">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                <polygon points="12,2 22,20 2,20" fill="#FFFFFF" />
                <circle cx="12" cy="14" r="3" fill="#003399" />
              </svg>
              <span className="truncate text-[13px] font-bold text-white">
                America Online 4.0 — AOL France (CD 50 heures offertes)
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-[4px]">
              <button
                type="button"
                onClick={() => setSoundMuted((m) => !m)}
                className="win98-btn cursor-pointer px-[6px] py-[1px] text-[11px] font-bold text-[#000000]"
              >
                {soundMuted ? '🔇 Muet' : '🔊 Son'}
              </button>
              {phase === 'desktop' && (
                <button
                  type="button"
                  onClick={() => {
                    clearConnectionTimers();
                    setPhase('cd-login');
                  }}
                  className="win98-btn cursor-pointer px-[6px] py-[1px] text-[11px] font-bold text-[#000000]"
                >
                  Rejouer CD
                </button>
              )}
            </div>
          </div>

          {/* ÉCRAN 1 : CD AOL 50 HEURES OFFERTES (Connexion) */}
          {phase === 'cd-login' && (
            <div className="bg-[#C0C0C0] p-[12px] sm:p-[20px]">
              <div className="mx-auto max-w-[540px] border-2 border-[#003399] bg-white p-[14px]">
                <div className="flex flex-wrap items-center gap-[12px] border-b border-[#CCCCCC] pb-[10px]">
                  {/* CD-ROM SVG rétro */}
                  <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-2 border-[#003399] bg-gradient-to-tr from-[#A5D8FF] via-[#FFFFFF] to-[#FFE066]">
                    <div className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#666666] bg-[#C0C0C0] text-[8px] font-bold text-[#003399]">
                      50h
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="inline-block bg-[#FFCC00] px-[6px] py-[1px] text-[11px] font-bold text-[#000000]">
                      OFFRE DÉCOUVERTE 1999
                    </div>
                    <h2 className="mt-[2px] text-[18px] font-bold text-[#003399]">
                      CD « AOL 50 heures offertes »
                    </h2>
                    <p className="text-[12px] text-[#333333]">
                      Numéro d’accès local France : <strong>08 60 88 80 80</strong> • Modem 56k V.90
                    </p>
                  </div>
                </div>

                <div className="mt-[12px] space-y-[10px]">
                  <div>
                    <label htmlFor="aol-pseudo" className="block text-[12px] font-bold text-[#222222]">
                      Pseudonyme AOL :
                    </label>
                    <input
                      id="aol-pseudo"
                      type="text"
                      value={pseudo}
                      onChange={(e) => setPseudo(e.target.value)}
                      className="win98-inset mt-[4px] min-h-[38px] w-full bg-white px-[8px] text-[14px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="aol-pass" className="block text-[12px] font-bold text-[#222222]">
                      Mot de passe (pré-rempli depuis votre CD) :
                    </label>
                    <input
                      id="aol-pass"
                      type="password"
                      defaultValue="aol50heures"
                      readOnly
                      className="win98-inset mt-[4px] min-h-[38px] w-full bg-[#F4F4F4] px-[8px] text-[14px]"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-[6px] text-[12px] text-[#222222]">
                    <input
                      type="checkbox"
                      checked={voiceEnabled}
                      onChange={(e) => setVoiceEnabled(e.target.checked)}
                    />
                    <span>Activer la voix « Vous avez un email ! » (synthèse vocale)</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-[8px] pt-[4px]">
                    <button
                      type="button"
                      onClick={startCdConnection}
                      className="win98-btn min-h-[44px] flex-1 cursor-pointer bg-[#003399] px-[14px] text-[14px] font-bold text-[#000000]"
                    >
                      🔌 Se connecter (56k)
                    </button>
                    <button
                      type="button"
                      onClick={() => finishConnection(false)}
                      className="win98-btn min-h-[44px] cursor-pointer px-[14px] text-[13px] font-bold text-[#000000]"
                    >
                      Passer →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ÉCRAN 2 : ANIMATION DE CONNEXION PAR ÉTAPES */}
          {phase === 'connecting' && (
            <div className="bg-[#C0C0C0] p-[14px] sm:p-[24px]">
              <div className="win98-outset mx-auto max-w-[460px] p-[12px]">
                <div className="mb-[10px] bg-[#003399] px-[8px] py-[4px] text-[13px] font-bold text-white">
                  Connexion à AOL France en cours...
                </div>

                {/* 3 pictogrammes animés AOL */}
                <div className="mb-[12px] grid grid-cols-3 gap-[8px] text-center">
                  {['Modem 56k', 'Réseau AOL', 'Bienvenue'].map((lbl, idx) => {
                    const active = dialStep >= idx;
                    return (
                      <div
                        key={lbl}
                        className={`win98-inset p-[8px] text-[11px] font-bold ${
                          active ? 'bg-[#FFFFCC] text-[#003399]' : 'bg-[#E0E0E0] text-[#777777]'
                        }`}
                      >
                        <div className="text-[18px]">{idx === 0 ? '☎️' : idx === 1 ? '🌐' : '🏃'}</div>
                        <div className="mt-[2px]">{lbl}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-[6px] text-[12px]">
                  {DIAL_STEPS.map((s, idx) => (
                    <div
                      key={s.step}
                      className={`border px-[8px] py-[5px] ${
                        dialStep >= idx
                          ? 'border-[#003399] bg-white font-bold text-[#003399]'
                          : 'border-[#AAAAAA] bg-[#D8D8D8] text-[#666666]'
                      }`}
                    >
                      <div>{dialStep > idx ? '✓ ' : dialStep === idx ? '▶ ' : '• '}{s.label}</div>
                      {dialStep >= idx && (
                        <div className="font-retro-mono text-[11px] font-normal text-[#444444]">{s.detail}</div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-[12px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => finishConnection(true)}
                    className="win98-btn min-h-[40px] cursor-pointer px-[14px] text-[13px] font-bold"
                  >
                    Passer →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ÉCRAN 3 : BUREAU INTERNE AOL 4.0 */}
          {phase === 'desktop' && (
            <div className="bg-[#C0C0C0]">
              {/* Barre d'outils AOL + Barre de Mots-Clés */}
              <div className="border-b border-[#808080] bg-[#D4D0C8] p-[8px] space-y-[8px]">
                <div className="flex flex-wrap items-center gap-[6px]">
                  <button
                    type="button"
                    onClick={handleOpenMailbox}
                    className={`win98-btn min-h-[44px] cursor-pointer px-[10px] text-[12px] font-bold ${
                      unreadCount > 0 ? 'bg-[#FFF3B0] text-[#990000]' : 'text-[#000000]'
                    }`}
                  >
                    📬 {unreadCount > 0 ? `Vous avez un email ! (${unreadCount})` : 'Courrier (0)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAolWindow('WELCOME')}
                    className="win98-btn min-h-[44px] cursor-pointer px-[10px] text-[12px] font-bold"
                  >
                    🏠 Bienvenue
                  </button>
                  <button
                    type="button"
                    onClick={() => openAolWindow('CHAT')}
                    className="win98-btn min-h-[44px] cursor-pointer px-[10px] text-[12px] font-bold"
                  >
                    💬 Salons Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => openAolWindow('FORFAIT')}
                    className="win98-btn min-h-[44px] cursor-pointer px-[10px] text-[12px] font-bold"
                  >
                    ⏱️ Mon Forfait 50h
                  </button>
                </div>

                {/* Barre de Mots-Clés AOL */}
                <form onSubmit={handleKeywordSubmit} className="flex flex-wrap items-center gap-[6px]">
                  <label htmlFor="aol-keyword-input" className="text-[12px] font-bold text-[#003399]">
                    Mot-Clé AOL :
                  </label>
                  <input
                    id="aol-keyword-input"
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    placeholder="Tapez CINEMA, MUSIQUE, CHAT, FORFAIT..."
                    className="win98-inset min-h-[38px] flex-1 min-w-[170px] bg-white px-[8px] text-[13px]"
                  />
                  <button
                    type="submit"
                    className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold"
                  >
                    OK
                  </button>
                  <div className="flex flex-wrap items-center gap-[4px] text-[11px]">
                    {(['CINEMA', 'MUSIQUE', 'CHAT', 'FORFAIT'] as const).map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={(e) => handleKeywordSubmit(e, kw)}
                        className="cursor-pointer border border-[#003399] bg-white px-[6px] py-[4px] font-bold text-[#003399] hover:bg-[#003399] hover:text-white"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </form>
              </div>

              {/* Surface MDI grise AOL 4.0 */}
              <div className="min-h-[380px] bg-[#808080] p-[8px] sm:p-[14px]">
                {/* FENÊTRE BIENVENUE */}
                {activeWindow === 'WELCOME' && (
                  <div className="win98-outset mx-auto max-w-[740px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>Bienvenue, {pseudo} ! — AOL France</span>
                      <span>18 Octobre 1999</span>
                    </div>
                    <div className="grid grid-cols-1 gap-[10px] bg-white p-[12px] sm:grid-cols-12">
                      {/* Gros bouton boîte aux lettres clignotant */}
                      <div className="sm:col-span-5 flex flex-col justify-between gap-[10px] border border-[#003399] bg-[#EEF5FF] p-[10px] text-center">
                        <div>
                          <div className="text-[11px] font-bold uppercase text-[#003399]">Boîte aux lettres AOL</div>
                          <button
                            type="button"
                            onClick={handleOpenMailbox}
                            className={`win98-btn mt-[8px] flex min-h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-[4px] p-[8px] ${
                              unreadCount > 0 ? 'animate-pulse bg-[#FFE066]' : 'bg-[#E8E8E8]'
                            }`}
                          >
                            <span className="text-[28px]" aria-hidden="true">📬</span>
                            <span className="text-[14px] font-bold text-[#CC0000]">
                              {unreadCount > 0 ? 'Vous avez un email !' : 'Consulter mon courrier'}
                            </span>
                            <span className="text-[11px] text-[#333333]">
                              {unreadCount} non lu(s) • Cliquez ici
                            </span>
                          </button>
                        </div>

                        <label className="flex cursor-pointer items-center justify-center gap-[5px] text-[11px] text-[#222222]">
                          <input
                            type="checkbox"
                            checked={voiceEnabled}
                            onChange={(e) => setVoiceEnabled(e.target.checked)}
                          />
                          <span>Voix « Vous avez un email ! »</span>
                        </label>
                      </div>

                      {/* Chaînes AOL */}
                      <div className="sm:col-span-7 space-y-[8px]">
                        <div className="bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                          Chaînes AOL 4.0 — Mots-Clés populaires
                        </div>
                        <div className="grid grid-cols-2 gap-[8px]">
                          <button
                            type="button"
                            onClick={() => openAolWindow('CINEMA')}
                            className="win98-btn min-h-[54px] cursor-pointer p-[8px] text-left"
                          >
                            <div className="text-[13px] font-bold text-[#003399]">🎬 CINEMA</div>
                            <div className="text-[11px] text-[#333333]">Matrix, Star Wars, séances</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAolWindow('MUSIQUE')}
                            className="win98-btn min-h-[54px] cursor-pointer p-[8px] text-left"
                          >
                            <div className="text-[13px] font-bold text-[#003399]">🎵 MUSIQUE</div>
                            <div className="text-[11px] text-[#333333]">Top 50 &amp; hits 1999</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAolWindow('CHAT')}
                            className="win98-btn min-h-[54px] cursor-pointer p-[8px] text-left"
                          >
                            <div className="text-[13px] font-bold text-[#003399]">💬 CHAT</div>
                            <div className="text-[11px] text-[#333333]">Salons en direct AOL</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAolWindow('FORFAIT')}
                            className="win98-btn min-h-[54px] cursor-pointer p-[8px] text-left"
                          >
                            <div className="text-[13px] font-bold text-[#003399]">💿 FORFAIT</div>
                            <div className="text-[11px] text-[#333333]">Suivi CD 50h offertes</div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* FENÊTRE COURRIER */}
                {activeWindow === 'MAIL' && (
                  <div className="win98-outset mx-auto max-w-[760px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>📬 Boîte aux lettres AOL — {pseudo}@aol.fr</span>
                      <button
                        type="button"
                        onClick={() => openAolWindow('WELCOME')}
                        className="win98-btn cursor-pointer px-[6px] text-[11px] font-bold text-[#000000]"
                      >
                        ×
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-[8px] bg-[#C0C0C0] p-[8px] sm:grid-cols-12">
                      <div className="sm:col-span-5 win98-inset bg-white">
                        {emails.map((mail) => (
                          <button
                            key={mail.id}
                            type="button"
                            onClick={() => handleSelectEmail(mail.id)}
                            className={`block w-full cursor-pointer border-b border-[#DDDDDD] px-[8px] py-[8px] text-left text-[12px] ${
                              selectedEmail?.id === mail.id ? 'bg-[#003399] text-white' : 'bg-white text-[#000000] hover:bg-[#EEF5FF]'
                            }`}
                          >
                            <div className="font-bold">
                              {!mail.read ? '● ' : ''}
                              {mail.from}
                            </div>
                            <div className="truncate text-[11px]">{mail.subject}</div>
                          </button>
                        ))}
                      </div>
                      <div className="sm:col-span-7 win98-inset bg-white p-[10px]">
                        {selectedEmail && (
                          <>
                            <div className="border-b border-[#CCCCCC] pb-[6px] text-[12px]">
                              <div><strong>De :</strong> {selectedEmail.from}</div>
                              <div><strong>Objet :</strong> {selectedEmail.subject}</div>
                              <div className="text-[11px] text-[#555555]"><strong>Date :</strong> {selectedEmail.date}</div>
                            </div>
                            <pre className="mt-[8px] whitespace-pre-wrap font-retro-sans text-[13px] leading-[1.5] text-[#111111]">
                              {selectedEmail.body}
                            </pre>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* FENÊTRE MOT-CLÉ CINEMA */}
                {activeWindow === 'CINEMA' && (
                  <div className="win98-outset mx-auto max-w-[700px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>🎬 Mot-Clé AOL : CINEMA — À l’affiche en 1999</span>
                      <button type="button" onClick={() => openAolWindow('WELCOME')} className="win98-btn cursor-pointer px-[6px] text-[11px] text-[#000000]">×</button>
                    </div>
                    <div className="bg-white p-[12px] space-y-[8px] text-[13px]">
                      <div className="border border-[#003399] bg-[#EEF5FF] p-[8px]">
                        <strong>1. Star Wars : Épisode I — La Menace Fantôme</strong> (Sortie 13 oct. 1999) — Note membres AOL : ★★★★☆
                      </div>
                      <div className="border border-[#CCCCCC] bg-[#FAFAFA] p-[8px]">
                        <strong>2. Matrix</strong> (Keanu Reeves, Laurence Fishburne) — Toujours n°1 des discussions sur AOL Chat !
                      </div>
                      <div className="border border-[#CCCCCC] bg-[#FAFAFA] p-[8px]">
                        <strong>3. Le Projet Blair Witch</strong> — Le phénomène Internet de l’année, budget 60 000 $.
                      </div>
                    </div>
                  </div>
                )}

                {/* FENÊTRE MOT-CLÉ MUSIQUE */}
                {activeWindow === 'MUSIQUE' && (
                  <div className="win98-outset mx-auto max-w-[700px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>🎵 Mot-Clé AOL : MUSIQUE — Top Singles Octobre 1999</span>
                      <button type="button" onClick={() => openAolWindow('WELCOME')} className="win98-btn cursor-pointer px-[6px] text-[11px] text-[#000000]">×</button>
                    </div>
                    <div className="bg-white p-[12px] space-y-[6px] text-[13px]">
                      <div>1. <strong>Eiffel 65</strong> — Blue (Da Ba Dee) • Single Or</div>
                      <div>2. <strong>Lou Bega</strong> — Mambo No. 5 (A Little Bit of...)</div>
                      <div>3. <strong>Britney Spears</strong> — ...Baby One More Time</div>
                      <div>4. <strong>Mylène Farmer</strong> — L’Âme-Stram-Gram</div>
                      <div>5. <strong>Daft Punk</strong> — Homework (Toujours culte dans les clubs)</div>
                    </div>
                  </div>
                )}

                {/* FENÊTRE MOT-CLÉ CHAT */}
                {activeWindow === 'CHAT' && (
                  <div className="win98-outset mx-auto max-w-[700px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>💬 Mot-Clé AOL : CHAT — Salon France Général</span>
                      <button type="button" onClick={() => openAolWindow('WELCOME')} className="win98-btn cursor-pointer px-[6px] text-[11px] text-[#000000]">×</button>
                    </div>
                    <div className="bg-[#C0C0C0] p-[8px] space-y-[8px]">
                      <div ref={chatBoxRef} className="win98-inset h-[200px] overflow-y-auto bg-white p-[8px] text-[13px] space-y-[4px]">
                        {chatLines.map((line) => (
                          <div key={line.id}>
                            <span className="font-retro-mono text-[11px] text-[#666666]">[{line.time}] </span>
                            <strong className="text-[#003399]">{line.author} :</strong> {line.text}
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleSendChat} className="flex gap-[6px]">
                        <input
                          type="text"
                          value={chatDraft}
                          onChange={(e) => setChatDraft(e.target.value)}
                          placeholder="Écrire dans le salon AOL..."
                          className="win98-inset min-h-[38px] flex-1 bg-white px-[8px] text-[13px]"
                        />
                        <button type="submit" className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold">
                          Envoyer
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* FENÊTRE MOT-CLÉ FORFAIT */}
                {activeWindow === 'FORFAIT' && (
                  <div className="win98-outset mx-auto max-w-[700px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>💿 Mot-Clé AOL : FORFAIT — Suivi CD 50 heures offertes</span>
                      <button type="button" onClick={() => openAolWindow('WELCOME')} className="win98-btn cursor-pointer px-[6px] text-[11px] text-[#000000]">×</button>
                    </div>
                    <div className="bg-white p-[12px] space-y-[8px] text-[13px]">
                      <div className="border border-[#003399] bg-[#FFFFDD] p-[10px]">
                        <strong>Votre offre active :</strong> CD Découverte 50 heures tout compris (valable 1 mois).
                      </div>
                      <div><strong>Temps consommé :</strong> 12h 35min / 50h 00min</div>
                      <div className="win98-inset h-[18px] w-full bg-[#E0E0E0] p-[2px]">
                        <div className="h-full w-[25%] bg-[#003399]" />
                      </div>
                      <p className="text-[12px] text-[#444444]">
                        Rappel : pour éviter le basculement automatique sur l’abonnement mensuel de 99 F/mois, pensez à appeler le service client AOL avant la fin des 30 jours.
                      </p>
                    </div>
                  </div>
                )}

                {/* MOT-CLÉ INCONNU */}
                {activeWindow === 'UNKNOWN' && (
                  <div className="win98-outset mx-auto max-w-[560px] bg-[#C0C0C0] p-[2px]">
                    <div className="flex items-center justify-between bg-[#003399] px-[8px] py-[4px] text-[12px] font-bold text-white">
                      <span>Mot-Clé AOL introuvable</span>
                      <button type="button" onClick={() => openAolWindow('WELCOME')} className="win98-btn cursor-pointer px-[6px] text-[11px] text-[#000000]">×</button>
                    </div>
                    <div className="bg-white p-[12px] text-[13px] space-y-[8px]">
                      <p>
                        Le mot-clé <strong>« {unknownKeyword} »</strong> n’existe pas sur AOL France 4.0.
                      </p>
                      <p>Essayez : <strong>CINEMA</strong>, <strong>MUSIQUE</strong>, <strong>CHAT</strong>, <strong>FORFAIT</strong> ou <strong>MAIL</strong>.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

AolFrance1999Module.displayName = 'AolFrance1999Module';
