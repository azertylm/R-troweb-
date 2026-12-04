import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ICQ_CONTACTS, IcqMessage, IcqStatus, INITIAL_ICQ_HISTORY } from '../../data/icqData';
import { RetroNavigationState } from '../../types/retro';
import { playIcqUhOh } from '../../utils/retroAudio';
import { buildWaybackUrl, generateIcqReply } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface IcqModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const ICQ_STORAGE_KEY = 'retroweb_icq_state_v1';

const FlowerIcon: React.FC<{ online: boolean; size?: number }> = ({ online, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <ellipse
        key={deg}
        cx="12"
        cy="5"
        rx="2.3"
        ry="4.2"
        fill={online ? '#00B800' : '#CC0000'}
        stroke="#111111"
        strokeWidth="0.6"
        transform={`rotate(${deg} 12 12)`}
      />
    ))}
    <circle cx="12" cy="12" r="3.2" fill={online ? '#FFEE00' : '#FF9999'} stroke="#111111" strokeWidth="0.6" />
  </svg>
);

export const Icq1998Module = forwardRef<RetroModuleHandle, IcqModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [uin, setUin] = useState<string>(() => {
      try {
        const raw = localStorage.getItem(ICQ_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.uin === 'string' && /^\d{7,8}$/.test(parsed.uin)) return parsed.uin;
        }
      } catch {
        // ignore
      }
      return '48291042';
    });

    const [editingUin, setEditingUin] = useState(false);
    const [uinDraft, setUinDraft] = useState(uin);

    const [status, setStatus] = useState<IcqStatus>(() => {
      try {
        const raw = localStorage.getItem(ICQ_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (['Online', 'Away', 'N/A', 'DND'].includes(parsed.status)) return parsed.status;
        }
      } catch {
        // ignore
      }
      return 'Online';
    });

    const [muted, setMuted] = useState(false);
    const [selectedUin, setSelectedUin] = useState<string>(ICQ_CONTACTS[0].uin);
    const [mobileShowChat, setMobileShowChat] = useState(false);
    const [messagesByUin, setMessagesByUin] = useState<Record<string, IcqMessage[]>>(() => {
      try {
        const raw = localStorage.getItem(ICQ_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.messagesByUin && typeof parsed.messagesByUin === 'object') {
            return { ...INITIAL_ICQ_HISTORY, ...parsed.messagesByUin };
          }
        }
      } catch {
        // ignore
      }
      return INITIAL_ICQ_HISTORY;
    });

    const [draft, setDraft] = useState('');
    const [uhOhFlash, setUhOhFlash] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement | null>(null);
    const replyTimerRef = useRef<number | null>(null);

    const activeContact = ICQ_CONTACTS.find((c) => c.uin === selectedUin) || ICQ_CONTACTS[0];
    const activeMessages = messagesByUin[selectedUin] || [];

    useEffect(() => {
      try {
        localStorage.setItem(
          ICQ_STORAGE_KEY,
          JSON.stringify({ uin, status, messagesByUin })
        );
      } catch {
        // ignore
      }
    }, [uin, status, messagesByUin]);

    useEffect(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, [activeMessages, selectedUin, mobileShowChat]);

    useEffect(() => {
      return () => {
        if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      };
    }, []);

    const goBack = () => {
      if (mobileShowChat) setMobileShowChat(false);
    };

    const goHome = () => {
      setMobileShowChat(false);
    };

    useImperativeHandle(ref, () => ({
      goBack,
      goHome,
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = `http://www.icq.com/uin/${uin}`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.icq.com/', '19981202'),
        canGoBack: mobileShowChat,
      });
    }, [isActive, uin, mobileShowChat, onNavChange]);

    const handleSaveUin = (e: React.FormEvent) => {
      e.preventDefault();
      const cleaned = uinDraft.replace(/\D/g, '').slice(0, 8);
      if (cleaned.length >= 7) {
        setUin(cleaned);
        setUinDraft(cleaned);
        setEditingUin(false);
      }
    };

    const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      const text = draft.trim();
      if (!text) return;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const targetUin = activeContact.uin;

      const userMsg: IcqMessage = {
        id: `m-${Date.now()}`,
        sender: 'me',
        text,
        time,
      };

      setMessagesByUin((prev) => ({
        ...prev,
        [targetUin]: [...(prev[targetUin] || []), userMsg],
      }));
      setDraft('');

      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = window.setTimeout(() => {
        const replyText = generateIcqReply(text, activeContact.replies, activeMessages.length);
        const replyMsg: IcqMessage = {
          id: `r-${Date.now()}`,
          sender: 'them',
          text: replyText,
          time,
        };
        setMessagesByUin((prev) => ({
          ...prev,
          [targetUin]: [...(prev[targetUin] || []), replyMsg],
        }));
        playIcqUhOh(muted);
        setUhOhFlash(true);
        window.setTimeout(() => setUhOhFlash(false), 1200);
      }, 650);
    };

    const onlineContacts = ICQ_CONTACTS.filter((c) => c.online);
    const offlineContacts = ICQ_CONTACTS.filter((c) => !c.online);

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#008080] px-[8px] py-[12px] font-retro-sans text-[#000000]">
        <div className="mx-auto flex max-w-[760px] flex-col items-start justify-center gap-[12px] sm:flex-row">
          {/* FENÊTRE ÉTROITE ICQ 98b (Liste de contacts) */}
          <div className={`win98-outset w-full sm:w-[250px] shrink-0 p-[2px] ${mobileShowChat ? 'hidden sm:block' : 'block'}`}>
            <div className="win98-titlebar flex items-center justify-between gap-[4px] px-[6px] py-[4px]">
              <div className="flex items-center gap-[5px] min-w-0">
                <FlowerIcon online={status !== 'DND'} size={15} />
                <span className="truncate text-[12px] font-bold text-white">ICQ 98b — #{uin}</span>
              </div>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Activer le son Uh-Oh' : 'Couper le son Uh-Oh'}
                className="win98-btn cursor-pointer px-[5px] py-[1px] text-[10px] font-bold text-[#000000]"
              >
                {muted ? '🔇' : '🔊'}
              </button>
            </div>

            {/* Bloc Mon UIN */}
            <div className="border-b border-[#808080] bg-[#D4D0C8] p-[6px] text-[11px]">
              {!editingUin ? (
                <div className="flex items-center justify-between gap-[4px]">
                  <span>
                    Mon UIN : <strong className="font-retro-mono text-[#000080]">{uin}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUinDraft(uin);
                      setEditingUin(true);
                    }}
                    className="win98-btn cursor-pointer px-[6px] py-[2px] text-[10px] font-bold"
                  >
                    Modifier
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveUin} className="flex items-center gap-[4px]">
                  <input
                    type="text"
                    value={uinDraft}
                    onChange={(e) => setUinDraft(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    placeholder="7-8 chiffres"
                    aria-label="Numéro UIN à 7 ou 8 chiffres"
                    className="win98-inset h-[28px] w-[110px] bg-white px-[4px] font-retro-mono text-[12px]"
                  />
                  <button type="submit" className="win98-btn h-[28px] cursor-pointer px-[6px] text-[11px] font-bold">
                    OK
                  </button>
                </form>
              )}
            </div>

            {/* Liste Contacts En ligne / Hors ligne */}
            <div className="win98-inset m-[4px] h-[270px] overflow-y-auto bg-white p-[4px] text-[12px]">
              <div className="border-b border-[#CCCCCC] bg-[#EFEFEF] px-[4px] py-[2px] text-[10px] font-bold uppercase text-[#006600]">
                Online ({onlineContacts.length})
              </div>
              {onlineContacts.map((c) => (
                <button
                  key={c.uin}
                  type="button"
                  onClick={() => {
                    setSelectedUin(c.uin);
                    setMobileShowChat(true);
                  }}
                  className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-[6px] px-[6px] py-[4px] text-left ${
                    selectedUin === c.uin ? 'bg-[#000080] text-white' : 'hover:bg-[#E8F0FF]'
                  }`}
                >
                  <span className="flex items-center gap-[5px] font-bold truncate">
                    <FlowerIcon online={true} size={13} />
                    <span>{c.nickname}</span>
                  </span>
                  <span className="font-retro-mono text-[10px] opacity-80">{c.uin}</span>
                </button>
              ))}

              <div className="mt-[6px] border-b border-[#CCCCCC] bg-[#EFEFEF] px-[4px] py-[2px] text-[10px] font-bold uppercase text-[#990000]">
                Offline ({offlineContacts.length})
              </div>
              {offlineContacts.map((c) => (
                <button
                  key={c.uin}
                  type="button"
                  onClick={() => {
                    setSelectedUin(c.uin);
                    setMobileShowChat(true);
                  }}
                  className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-[6px] px-[6px] py-[4px] text-left ${
                    selectedUin === c.uin ? 'bg-[#000080] text-white' : 'text-[#555555] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <span className="flex items-center gap-[5px] truncate">
                    <FlowerIcon online={false} size={13} />
                    <span>{c.nickname}</span>
                  </span>
                  <span className="font-retro-mono text-[10px] opacity-75">{c.uin}</span>
                </button>
              ))}
            </div>

            {/* Barre inférieure ICQ : Statut + Test Uh-Oh */}
            <div className="space-y-[4px] bg-[#C0C0C0] p-[4px]">
              <div className="flex items-center gap-[4px]">
                <label htmlFor="icq-status-select" className="text-[11px] font-bold">
                  Statut :
                </label>
                <select
                  id="icq-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as IcqStatus)}
                  className="win98-inset h-[32px] flex-1 bg-white px-[4px] text-[12px] font-bold"
                >
                  <option value="Online">🟢 Online</option>
                  <option value="Away">🟡 Away</option>
                  <option value="N/A">🟠 N/A</option>
                  <option value="DND">🔴 DND (Ne pas déranger)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  playIcqUhOh(muted);
                  setUhOhFlash(true);
                  window.setTimeout(() => setUhOhFlash(false), 900);
                }}
                className="win98-btn min-h-[36px] w-full cursor-pointer text-[11px] font-bold"
              >
                🔔 Tester le son « Uh-Oh! »
              </button>
            </div>
          </div>

          {/* FENÊTRE DE MESSAGE ICQ 98b */}
          <div className={`win98-outset w-full flex-1 p-[2px] ${mobileShowChat ? 'block' : 'hidden sm:block'}`}>
            <div className="win98-titlebar flex items-center justify-between gap-[6px] px-[8px] py-[4px]">
              <div className="flex items-center gap-[6px] min-w-0">
                <FlowerIcon online={activeContact.online} size={15} />
                <span className="truncate text-[12px] font-bold text-white">
                  Message — {activeContact.nickname} (UIN #{activeContact.uin})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                className="win98-btn cursor-pointer px-[8px] py-[1px] text-[11px] font-bold text-[#000000] sm:hidden"
              >
                ← Contacts
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[#808080] bg-[#D4D0C8] px-[8px] py-[4px] text-[11px]">
              <span>{activeContact.note}</span>
              {uhOhFlash && (
                <span className="border border-[#000000] bg-[#FFFF00] px-[6px] py-[1px] font-bold text-[#CC0000]">
                  ♪ Uh-Oh!
                </span>
              )}
            </div>

            <div
              ref={chatContainerRef}
              className="win98-inset m-[6px] h-[240px] overflow-y-auto bg-white p-[8px] text-[13px] space-y-[6px]"
            >
              {activeMessages.length === 0 ? (
                <div className="text-[12px] italic text-[#666666]">
                  Envoyez un message à {activeContact.nickname} (UIN #{activeContact.uin})...
                </div>
              ) : (
                activeMessages.map((msg) => (
                  <div key={msg.id} className="leading-[1.4]">
                    <span className="font-retro-mono text-[11px] text-[#777777]">[{msg.time}] </span>
                    <strong className={msg.sender === 'me' ? 'text-[#0000CC]' : 'text-[#008000]'}>
                      {msg.sender === 'me' ? `Moi (#${uin})` : activeContact.nickname} :
                    </strong>{' '}
                    <span>{msg.text}</span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex flex-col gap-[6px] p-[6px] sm:flex-row">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Écrire à ${activeContact.nickname}...`}
                className="win98-inset min-h-[40px] flex-1 bg-white px-[8px] text-[13px]"
              />
              <button
                type="submit"
                className="win98-btn min-h-[40px] cursor-pointer px-[14px] text-[13px] font-bold"
              >
                Envoyer
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }
);

Icq1998Module.displayName = 'Icq1998Module';
