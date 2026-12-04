import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { MSN_INITIAL_CONTACTS, MSN_QUICK_SYMBOLS } from '../../data/msnData';
import { MsnContact, MsnMessage, MsnStatus, RetroNavigationState } from '../../types/retro';
import { playMsnWizzSound } from '../../utils/retroAudio';
import { generateMsnReply, tokenizeCarachatEmoticons } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface MsnMessengerModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const STATUS_META: Record<MsnStatus, { label: string; dotColor: string; badgeBg: string }> = {
  online: { label: 'En ligne', dotColor: '#22C55E', badgeBg: '#DCFCE7' },
  busy: { label: 'Occupé', dotColor: '#DC2626', badgeBg: '#FEE2E2' },
  away: { label: 'Absent', dotColor: '#F59E0B', badgeBg: '#FEF3C7' },
  offline: { label: 'Hors ligne', dotColor: '#94A3B8', badgeBg: '#F1F5F9' },
};

const MsnPixelAvatar: React.FC<{ motif: MsnContact['avatarMotif']; bg: string; size?: number }> = ({
  motif,
  bg,
  size = 36,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    shapeRendering="crispEdges"
    className="shrink-0 border border-[#6E97C2]"
  >
    <rect x="0" y="0" width="24" height="24" fill={bg} />
    {motif === 'skater' && (
      <>
        <rect x="6" y="4" width="12" height="4" fill="#111111" />
        <rect x="7" y="8" width="10" height="8" fill="#FDE68A" />
        <rect x="9" y="10" width="2" height="2" fill="#111111" />
        <rect x="13" y="10" width="2" height="2" fill="#111111" />
        <rect x="4" y="18" width="16" height="3" fill="#EF4444" />
        <rect x="6" y="21" width="3" height="2" fill="#FFFFFF" />
        <rect x="15" y="21" width="3" height="2" fill="#FFFFFF" />
      </>
    )}
    {motif === 'butterfly' && (
      <>
        <rect x="4" y="5" width="7" height="7" fill="#F9A8D4" />
        <rect x="13" y="5" width="7" height="7" fill="#F9A8D4" />
        <rect x="5" y="13" width="6" height="6" fill="#F472B6" />
        <rect x="13" y="13" width="6" height="6" fill="#F472B6" />
        <rect x="11" y="4" width="2" height="16" fill="#111111" />
      </>
    )}
    {motif === 'music' && (
      <>
        <rect x="9" y="5" width="10" height="3" fill="#FDE047" />
        <rect x="9" y="8" width="2" height="9" fill="#FDE047" />
        <rect x="17" y="8" width="2" height="7" fill="#FDE047" />
        <rect x="6" y="15" width="5" height="4" fill="#FFFFFF" />
        <rect x="14" y="13" width="5" height="4" fill="#FFFFFF" />
      </>
    )}
    {motif === 'gamer' && (
      <>
        <rect x="4" y="9" width="16" height="8" fill="#E5E7EB" />
        <rect x="6" y="12" width="4" height="2" fill="#111111" />
        <rect x="7" y="11" width="2" height="4" fill="#111111" />
        <rect x="15" y="11" width="2" height="2" fill="#DC2626" />
        <rect x="17" y="13" width="2" height="2" fill="#2563EB" />
      </>
    )}
    {motif === 'sun' && (
      <>
        <rect x="8" y="8" width="8" height="8" fill="#FACC15" />
        <rect x="11" y="3" width="2" height="4" fill="#FDE047" />
        <rect x="11" y="17" width="2" height="4" fill="#FDE047" />
        <rect x="3" y="11" width="4" height="2" fill="#FDE047" />
        <rect x="17" y="11" width="4" height="2" fill="#FDE047" />
      </>
    )}
    {motif === 'football' && (
      <>
        <rect x="6" y="6" width="12" height="12" fill="#FFFFFF" />
        <rect x="10" y="10" width="4" height="4" fill="#111111" />
        <rect x="6" y="6" width="3" height="3" fill="#111111" />
        <rect x="15" y="15" width="3" height="3" fill="#111111" />
      </>
    )}
    {motif === 'cat' && (
      <>
        <rect x="6" y="5" width="3" height="4" fill="#FDE68A" />
        <rect x="15" y="5" width="3" height="4" fill="#FDE68A" />
        <rect x="6" y="8" width="12" height="10" fill="#FDE68A" />
        <rect x="8" y="11" width="2" height="2" fill="#111111" />
        <rect x="14" y="11" width="2" height="2" fill="#111111" />
        <rect x="11" y="14" width="2" height="2" fill="#EC4899" />
      </>
    )}
    {motif === 'star' && (
      <>
        <rect x="10" y="4" width="4" height="16" fill="#4ADE80" />
        <rect x="4" y="10" width="16" height="4" fill="#4ADE80" />
        <rect x="8" y="8" width="8" height="8" fill="#BBF7D0" />
      </>
    )}
  </svg>
);

const RetroSmileyGlyph: React.FC<{ code?: string }> = ({ code }) => {
  if (code === 'heart') {
    return (
      <span className="mx-[1px] inline-block align-middle text-[13px] text-[#E11D48]" title="Cœur">
        ♥
      </span>
    );
  }
  const map: Record<string, string> = {
    smile: '😊',
    wink: '😉',
    tongue: '😛',
    grin: '😃',
    sad: '😢',
    surprised: '😮',
  };
  return (
    <span className="mx-[1px] inline-block align-middle text-[13px]" title={code || 'smiley'}>
      {map[code || 'smile'] || '😊'}
    </span>
  );
};

export const MsnMessengerModule = React.forwardRef<RetroModuleHandle, MsnMessengerModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [pseudo, setPseudo] = useState<string>(() => {
      try {
        return localStorage.getItem('retroweb_msn_pseudo') || '~*xX_Neo_2003_Xx*~';
      } catch {
        return '~*xX_Neo_2003_Xx*~';
      }
    });
    const [personalMsg, setPersonalMsg] = useState<string>(() => {
      try {
        return localStorage.getItem('retroweb_msn_pmsg') || "En train d'écouter : Daft Punk";
      } catch {
        return "En train d'écouter : Daft Punk";
      }
    });
    const [status, setStatus] = useState<MsnStatus>(() => {
      try {
        const saved = localStorage.getItem('retroweb_msn_status') as MsnStatus | null;
        return saved && STATUS_META[saved] ? saved : 'online';
      } catch {
        return 'online';
      }
    });

    const [selectedContactId, setSelectedContactId] = useState<string>('k3vin');
    const [chats, setChats] = useState<Record<string, MsnMessage[]>>(() => {
      try {
        const saved = localStorage.getItem('retroweb_msn_chats');
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
      const initial: Record<string, MsnMessage[]> = {};
      MSN_INITIAL_CONTACTS.forEach((c) => {
        initial[c.id] = c.initialMessages;
      });
      return initial;
    });

    const [draft, setDraft] = useState('');
    const [wizzShaking, setWizzShaking] = useState(false);
    const [replySeed, setReplySeed] = useState(1);
    const [historyStack, setHistoryStack] = useState<string[]>(['k3vin']);
    const chatContainerRef = useRef<HTMLDivElement | null>(null);

    const activeContact = MSN_INITIAL_CONTACTS.find((c) => c.id === selectedContactId) || MSN_INITIAL_CONTACTS[0];
    const activeMessages = chats[activeContact.id] || [];

    const onlineContacts = MSN_INITIAL_CONTACTS.filter((c) => c.status !== 'offline');
    const offlineContacts = MSN_INITIAL_CONTACTS.filter((c) => c.status === 'offline');

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_msn_pseudo', pseudo);
        localStorage.setItem('retroweb_msn_pmsg', personalMsg);
        localStorage.setItem('retroweb_msn_status', status);
      } catch {
        // ignore
      }
    }, [pseudo, personalMsg, status]);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_msn_chats', JSON.stringify(chats));
      } catch {
        // ignore
      }
    }, [chats]);

    useEffect(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, [activeMessages.length, selectedContactId]);

    const selectContact = (id: string) => {
      if (id === selectedContactId) return;
      setSelectedContactId(id);
      setHistoryStack((prev) => [...prev, id]);
    };

    const goBack = () => {
      setHistoryStack((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.slice(0, -1);
        setSelectedContactId(next[next.length - 1]);
        return next;
      });
    };

    const goHome = () => {
      setSelectedContactId('k3vin');
      setHistoryStack(['k3vin']);
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (isActive) {
        onNavChange({
          url: `http://messenger.msn.fr/chat/${activeContact.id}`,
          waybackUrl: 'https://web.archive.org/web/20031015/http://messenger.msn.fr/',
          canGoBack: historyStack.length > 1,
        });
      }
    }, [isActive, activeContact.id, historyStack.length, onNavChange]);

    const formatNowTime = () => {
      const d = new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };

    const appendMessage = (contactId: string, msg: MsnMessage) => {
      setChats((prev) => ({
        ...prev,
        [contactId]: [...(prev[contactId] || []), msg],
      }));
    };

    const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = draft.trim();
      if (!trimmed) return;
      const nowTime = formatNowTime();
      const myMsg: MsnMessage = {
        id: `me-${Date.now()}`,
        sender: 'me',
        senderName: pseudo.trim() || 'Moi',
        time: nowTime,
        text: trimmed,
      };
      appendMessage(activeContact.id, myMsg);
      setDraft('');

      if (activeContact.status === 'offline') {
        appendMessage(activeContact.id, {
          id: `sys-${Date.now() + 1}`,
          sender: 'system',
          senderName: 'MSN',
          time: nowTime,
          text: `${activeContact.pseudo} est hors ligne. Votre message sera transmis à sa prochaine connexion.`,
        });
        return;
      }

      const nextSeed = replySeed + 1;
      setReplySeed(nextSeed);
      const replyText = generateMsnReply(trimmed, activeContact.replies, nextSeed, false);
      const targetId = activeContact.id;
      const targetPseudo = activeContact.pseudo;
      window.setTimeout(() => {
        appendMessage(targetId, {
          id: `rep-${Date.now()}`,
          sender: 'contact',
          senderName: targetPseudo,
          time: formatNowTime(),
          text: replyText,
        });
      }, 450);
    };

    const handleSendWizz = () => {
      playMsnWizzSound();
      setWizzShaking(false);
      window.requestAnimationFrame(() => {
        setWizzShaking(true);
      });
      window.setTimeout(() => setWizzShaking(false), 950);

      const nowTime = formatNowTime();
      appendMessage(activeContact.id, {
        id: `wizz-${Date.now()}`,
        sender: 'system',
        senderName: 'WIZZ',
        time: nowTime,
        text: `Vous venez d'envoyer un Wizz à ${activeContact.pseudo} !`,
        isWizz: true,
      });

      if (activeContact.status !== 'offline') {
        const nextSeed = replySeed + 1;
        setReplySeed(nextSeed);
        const replyText = generateMsnReply('', activeContact.replies, nextSeed, true);
        const targetId = activeContact.id;
        const targetPseudo = activeContact.pseudo;
        window.setTimeout(() => {
          appendMessage(targetId, {
            id: `wrep-${Date.now()}`,
            sender: 'contact',
            senderName: targetPseudo,
            time: formatNowTime(),
            text: replyText,
          });
        }, 650);
      }
    };

    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#D9E7F5] px-[6px] py-[10px] font-retro-sans text-[#111111] dark:bg-slate-900 sm:px-[14px]">
        <div
          className={`mx-auto max-w-[980px] border-2 border-[#3C6FA8] bg-[#EDF5FC] shadow-md ${
            wizzShaking ? 'msn-wizz-active' : ''
          }`}
          data-testid="msn-window"
        >
          {/* Barre supérieure dégradée bleu ciel MSN Messenger 2002-2004 */}
          <div
            className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#6C9AD1] px-[10px] py-[7px]"
            style={{ background: 'linear-gradient(180deg, #CBE3FA 0%, #8CBCEB 48%, #B4D4F4 100%)' }}
          >
            <div className="flex items-center gap-[8px]">
              <svg width="24" height="24" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="13" cy="11" r="4.5" fill="#44B732" stroke="#185C10" strokeWidth="1.5" />
                <path d="M5,28 C5,20 10,17 14,17 C18,17 21,20 21,28 Z" fill="#44B732" stroke="#185C10" strokeWidth="1.5" />
                <circle cx="23" cy="14" r="4.8" fill="#2B84D6" stroke="#003366" strokeWidth="1.5" />
                <path d="M14,31 C14,23 19,20 23,20 C27,20 32,23 32,31 Z" fill="#2B84D6" stroke="#003366" strokeWidth="1.5" />
              </svg>
              <div>
                <div className="font-retro-verdana text-[15px] font-bold text-[#003366]">
                  MSN Messenger <span className="text-[11px] font-normal text-[#1E4E8C]">6.2 (2001-2004)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-[6px]">
              <label htmlFor="msn-status-select" className="text-[12px] font-bold text-[#003366]">
                Statut :
              </label>
              <select
                id="msn-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as MsnStatus)}
                className="win98-inset min-h-[34px] bg-white px-[6px] py-[3px] text-[13px] font-bold text-[#003366]"
              >
                <option value="online">● En ligne</option>
                <option value="busy">● Occupé</option>
                <option value="away">● Absent</option>
                <option value="offline">○ Hors ligne</option>
              </select>
            </div>
          </div>

          {/* Barre Profil Utilisateur : Pseudo + Symboles rapides + Message perso */}
          <div
            className="border-b border-[#8CB4DC] px-[10px] py-[10px]"
            style={{ background: 'linear-gradient(180deg, #F5FAFF 0%, #DCEBFA 100%)' }}
          >
            <div className="grid grid-cols-1 gap-[10px] md:grid-cols-2">
              <div>
                <label htmlFor="msn-pseudo-input" className="mb-[3px] flex items-center gap-[6px] text-[12px] font-bold text-[#003366]">
                  <span
                    className="inline-block h-[10px] w-[10px] border border-[#333333]"
                    style={{ backgroundColor: STATUS_META[status].dotColor }}
                    aria-hidden="true"
                  />
                  Mon pseudo MSN :
                </label>
                <input
                  id="msn-pseudo-input"
                  type="text"
                  value={pseudo}
                  onChange={(e) => setPseudo(e.target.value)}
                  className="win98-inset w-full bg-white px-[8px] py-[6px] text-[14px] font-bold text-[#003366]"
                />
                <div className="mt-[5px] flex flex-wrap items-center gap-[4px]">
                  <span className="text-[11px] text-[#335577]">Symboles :</span>
                  {MSN_QUICK_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setPseudo((p) => `${p}${sym}`)}
                      className="win98-btn min-h-[32px] px-[8px] py-[2px] text-[12px] font-bold text-[#003366]"
                      aria-label={`Insérer le symbole ${sym} dans le pseudo`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="msn-pmsg-input" className="mb-[3px] block text-[12px] font-bold text-[#003366]">
                  Message personnel (♫ musique / humeur) :
                </label>
                <input
                  id="msn-pmsg-input"
                  type="text"
                  value={personalMsg}
                  onChange={(e) => setPersonalMsg(e.target.value)}
                  className="win98-inset w-full bg-white px-[8px] py-[6px] text-[14px] italic text-[#335577]"
                />
                <div className="mt-[5px] text-[11px] text-[#335577]">
                  Statut actuel : <strong>{STATUS_META[status].label}</strong> — Affiché à vos {onlineContacts.length} contacts connectés
                </div>
              </div>
            </div>
          </div>

          {/* Corps principal 2 colonnes : Contacts à gauche (empilé sur mobile) + Chat à droite */}
          <div className="grid grid-cols-1 md:grid-cols-[270px_1fr]">
            {/* Liste de contacts */}
            <aside className="border-b border-[#8CB4DC] bg-[#F7FBFF] p-[8px] md:border-r md:border-b-0">
              <div className="mb-[6px] border-b border-[#B7D2EE] pb-[4px] font-retro-verdana text-[12px] font-bold text-[#003366]">
                En ligne ({onlineContacts.length})
              </div>
              <div className="space-y-[4px]">
                {onlineContacts.map((contact) => {
                  const selected = contact.id === activeContact.id;
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => selectContact(contact.id)}
                      className={`flex w-full cursor-pointer items-center gap-[8px] border p-[6px] text-left ${
                        selected
                          ? 'border-[#316AC5] bg-[#CCE2FA]'
                          : 'border-transparent bg-white hover:border-[#99BEE8] hover:bg-[#EAF3FC]'
                      }`}
                    >
                      <MsnPixelAvatar motif={contact.avatarMotif} bg={contact.avatarBg} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-[5px]">
                          <span
                            className="inline-block h-[8px] w-[8px] shrink-0 border border-[#333333]"
                            style={{ backgroundColor: STATUS_META[contact.status].dotColor }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-[12.5px] font-bold text-[#003366]">{contact.pseudo}</span>
                        </div>
                        <div className="truncate text-[11px] text-[#4B6B8A]">{contact.personalMessage}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-[12px] mb-[6px] border-b border-[#B7D2EE] pb-[4px] font-retro-verdana text-[12px] font-bold text-[#556B82]">
                Hors ligne ({offlineContacts.length})
              </div>
              <div className="space-y-[4px]">
                {offlineContacts.map((contact) => {
                  const selected = contact.id === activeContact.id;
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => selectContact(contact.id)}
                      className={`flex w-full cursor-pointer items-center gap-[8px] border p-[5px] text-left opacity-80 ${
                        selected
                          ? 'border-[#316AC5] bg-[#D8E7F7]'
                          : 'border-transparent bg-[#F1F5F9] hover:border-[#99BEE8]'
                      }`}
                    >
                      <MsnPixelAvatar motif={contact.avatarMotif} bg={contact.avatarBg} size={28} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-bold text-[#475569]">{contact.pseudo}</div>
                        <div className="truncate text-[10.5px] text-[#64748B]">Hors ligne</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Fenêtre de conversation */}
            <div className="flex flex-col bg-[#EAF3FC] p-[10px]">
              {/* En-tête du correspondant */}
              <div className="mb-[8px] flex flex-wrap items-center justify-between gap-[8px] border border-[#8CB4DC] bg-white p-[8px]">
                <div className="flex min-w-0 items-center gap-[8px]">
                  <MsnPixelAvatar motif={activeContact.avatarMotif} bg={activeContact.avatarBg} size={40} />
                  <div className="min-w-0">
                    <div className="truncate font-retro-verdana text-[14px] font-bold text-[#003366]">
                      {activeContact.pseudo}
                    </div>
                    <div className="truncate text-[11.5px] text-[#4B6B8A]">
                      &lt;{activeContact.email}&gt; — {STATUS_META[activeContact.status].label}
                    </div>
                  </div>
                </div>

                {/* Vrai bouton WIZZ */}
                <button
                  type="button"
                  onClick={handleSendWizz}
                  className="win98-btn flex min-h-[44px] items-center gap-[6px] bg-[#FFE8A3] px-[12px] py-[6px] text-[13px] font-bold text-[#991B1B]"
                  title="Envoyer un Wizz (fait trembler la fenêtre + son rétro !)"
                >
                  <span aria-hidden="true">⚡</span>
                  <span>Envoyer un WIZZ !</span>
                </button>
              </div>

              {/* Zone historique de discussion */}
              <div
                ref={chatContainerRef}
                aria-label="Conversation MSN Messenger"
                className="win98-inset h-[290px] overflow-y-auto bg-white p-[10px] text-[14px]"
              >
                {activeMessages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className={`my-[6px] border px-[8px] py-[5px] text-[12.5px] font-bold ${
                          msg.isWizz
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#93C5FD] bg-[#EFF6FF] text-[#1E3A8A]'
                        }`}
                      >
                        [{msg.time}] {msg.isWizz ? '⚡ ' : 'ℹ '}
                        {msg.text}
                      </div>
                    );
                  }
                  const parts = tokenizeCarachatEmoticons(msg.text);
                  return (
                    <div key={msg.id} className="mb-[8px]">
                      <div className="text-[12px] text-[#475569]">
                        <strong className={msg.sender === 'me' ? 'text-[#003399]' : 'text-[#9D174D]'}>
                          {msg.senderName}
                        </strong>{' '}
                        dit ({msg.time}) :
                      </div>
                      <div className="pl-[10px] text-[14px] text-[#111111]">
                        {parts.map((part, idx) =>
                          part.type === 'smiley' ? (
                            <RetroSmileyGlyph key={idx} code={part.code} />
                          ) : (
                            <span key={idx}>{part.value}</span>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Barre smileys rapides + Formulaire d'envoi */}
              <form onSubmit={handleSendMessage} className="mt-[8px] space-y-[6px]">
                <div className="flex flex-wrap items-center gap-[4px]">
                  <span className="text-[11px] font-bold text-[#003366]">Smileys :</span>
                  {[':)', ';)', ':-D', ':-P', ':(', '<3'].map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setDraft((d) => `${d}${d ? ' ' : ''}${emo}`)}
                      className="win98-btn min-h-[30px] px-[7px] text-[12px]"
                    >
                      {emo}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-[6px] sm:flex-row">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Écrire à ${activeContact.pseudo}... (ex. Slt cv ?)`}
                    aria-label="Message MSN Messenger"
                    className="win98-inset min-h-[44px] flex-1 bg-white px-[10px] py-[8px] text-[14px] text-[#000000]"
                  />
                  <button
                    type="submit"
                    className="win98-btn min-h-[44px] px-[18px] py-[8px] text-[13px] font-bold text-[#003366]"
                  >
                    Envoyer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

MsnMessengerModule.displayName = 'MsnMessengerModule';
