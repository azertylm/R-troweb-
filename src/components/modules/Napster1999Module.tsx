import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  INITIAL_NAPSTER_CHAT,
  NAPSTER_CATALOG,
  NapsterChatLine,
  NapsterTrack,
  NapsterTransfer,
} from '../../data/napsterData';
import { RetroNavigationState } from '../../types/retro';
import { startRetroSynthLoop } from '../../utils/retroAudio';
import { buildWaybackUrl, filterRetroCatalog } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface NapsterModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type NapsterTab = 'search' | 'transfer' | 'library' | 'chat';

const NAPSTER_LIB_KEY = 'retroweb_napster_lib_v1';

export const Napster1999Module = forwardRef<RetroModuleHandle, NapsterModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [tab, setTab] = useState<NapsterTab>('search');
    const [query, setQuery] = useState('');
    const [genreFilter, setGenreFilter] = useState<string>('ALL');

    const [transfers, setTransfers] = useState<NapsterTransfer[]>([]);
    const [library, setLibrary] = useState<NapsterTrack[]>(() => {
      try {
        const raw = localStorage.getItem(NAPSTER_LIB_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
      return [NAPSTER_CATALOG[0]];
    });

    const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
    const audioCtrlRef = useRef<{ stop: () => void } | null>(null);

    const [chatLines, setChatLines] = useState<NapsterChatLine[]>(INITIAL_NAPSTER_CHAT);
    const [chatDraft, setChatDraft] = useState('');
    const chatBoxRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem(NAPSTER_LIB_KEY, JSON.stringify(library));
      } catch {
        // ignore
      }
    }, [library]);

    // Auto-stop audio when hidden or unmounted
    useEffect(() => {
      if (!isActive && playingTrackId) {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
        setPlayingTrackId(null);
      }
    }, [isActive, playingTrackId]);

    useEffect(() => {
      return () => {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
      };
    }, []);

    // Progress Napster downloads only while module is active
    useEffect(() => {
      if (!isActive) return;
      const timer = window.setInterval(() => {
        setTransfers((prev) => {
          const newlyCompleted: NapsterTrack[] = [];
          const next = prev.map((tr) => {
            if (tr.status === 'Terminé') return tr;
            const inc = tr.track.connection === 'T1' ? 28 : tr.track.connection === 'Cable' ? 20 : 12;
            const nextProg = Math.min(100, tr.progress + inc);
            if (nextProg >= 100) {
              newlyCompleted.push(tr.track);
              return { ...tr, progress: 100, speedKbs: 0, status: 'Terminé' as const };
            }
            return { ...tr, progress: nextProg };
          });

          if (newlyCompleted.length > 0) {
            setLibrary((libPrev) => {
              const ids = new Set(libPrev.map((t) => t.id));
              const additions = newlyCompleted.filter((t) => !ids.has(t.id));
              return additions.length > 0 ? [...additions, ...libPrev] : libPrev;
            });
          }
          return next;
        });
      }, 700);
      return () => window.clearInterval(timer);
    }, [isActive]);

    useEffect(() => {
      if (chatBoxRef.current) {
        chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
      }
    }, [chatLines, tab]);

    useImperativeHandle(ref, () => ({
      goBack: () => setTab('search'),
      goHome: () => setTab('search'),
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = `http://www.napster.com/${tab}/`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.napster.com/', '19991128'),
        canGoBack: tab !== 'search',
      });
    }, [isActive, tab, onNavChange]);

    const handleDownloadTrack = (track: NapsterTrack) => {
      const exists = transfers.some((t) => t.track.id === track.id && t.status === 'En cours');
      if (!exists) {
        const speedKbs = track.connection === 'T1' ? 48.2 : track.connection === 'Cable' ? 22.6 : 4.8;
        setTransfers((prev) => [
          {
            id: `nt-${Date.now()}`,
            track,
            progress: 10,
            speedKbs,
            status: 'En cours',
          },
          ...prev,
        ]);
      }
      setTab('transfer');
    };

    const handleTogglePlay = (track: NapsterTrack) => {
      if (playingTrackId === track.id) {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
        setPlayingTrackId(null);
      } else {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = startRetroSynthLoop(track.patternIndex);
        setPlayingTrackId(track.id);
      }
    };

    const handleSendChat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatDraft.trim()) return;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setChatLines((prev) => [
        ...prev,
        { id: `nc-${Date.now()}`, user: 'Moi_56k', text: chatDraft.trim(), time },
        {
          id: `nc-bot-${Date.now() + 1}`,
          user: 'MP3_Collector_99',
          text: 'Top ! Pense à écouter tes MP3 téléchargés dans l’onglet Library ;)',
          time,
        },
      ]);
      setChatDraft('');
    };

    const filteredTracks = filterRetroCatalog(
      NAPSTER_CATALOG.map((t) => ({ ...t, category: t.genre })),
      query,
      genreFilter
    );

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#334466] px-[6px] py-[10px] font-retro-sans text-[#000000] sm:px-[12px]">
        <div className="win98-outset mx-auto max-w-[900px] bg-[#C0C0C0] p-[2px]">
          {/* Barre de titre Napster v2.0 Beta */}
          <div className="win98-titlebar flex items-center justify-between gap-[6px] px-[8px] py-[5px]">
            <div className="flex items-center gap-[6px] min-w-0">
              <span className="text-[14px]" aria-hidden="true">🎧</span>
              <span className="truncate text-[13px] font-bold text-white">
                Napster v2.0 Beta 5 — Partage MP3 1999
              </span>
            </div>
            <span className="shrink-0 font-retro-mono text-[11px] text-[#FFFF99]">
              Serveur : napster.com
            </span>
          </div>

          {/* Barre d'onglets Napster : Search, Transfer, Library, Chat */}
          <div className="flex flex-wrap items-center gap-[4px] border-b border-[#808080] bg-[#D4D0C8] p-[6px]">
            {(
              [
                { id: 'search', label: '🔍 Search' },
                { id: 'transfer', label: `⬇️ Transfer (${transfers.length})` },
                { id: 'library', label: `🎵 Library (${library.length})` },
                { id: 'chat', label: '💬 Chat (#MP3_France)' },
              ] as { id: NapsterTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`win98-btn min-h-[40px] cursor-pointer px-[12px] text-[12px] font-bold ${
                  tab === t.id ? 'win98-btn-active bg-white text-[#000080]' : 'text-[#000000]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Corps principal Napster */}
          <div className="min-h-[380px] bg-[#C0C0C0] p-[8px]">
            {/* TAB SEARCH */}
            {tab === 'search' && (
              <div className="space-y-[10px]">
                <div className="flex flex-wrap items-center gap-[6px] border border-[#808080] bg-[#D4D0C8] p-[8px]">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Artiste ou titre (ex: Daft Punk, IAM, Nirvana, Oasis)..."
                    aria-label="Rechercher un MP3 sur Napster"
                    className="win98-inset min-h-[38px] flex-1 min-w-[180px] bg-white px-[8px] text-[13px]"
                  />
                  <select
                    value={genreFilter}
                    onChange={(e) => setGenreFilter(e.target.value)}
                    aria-label="Genre musical Napster"
                    className="win98-inset min-h-[38px] bg-white px-[6px] text-[12px]"
                  >
                    <option value="ALL">Tous genres (90s)</option>
                    <option value="Rock">Rock</option>
                    <option value="Rap FR">Rap FR</option>
                    <option value="Pop">Pop</option>
                    <option value="Électro">Électro</option>
                  </select>
                </div>

                <div className="win98-inset overflow-x-auto bg-white">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-[#808080] bg-[#D4D0C8] text-[11px]">
                        <th className="p-[6px]">Nom du fichier</th>
                        <th className="p-[6px] whitespace-nowrap">Taille</th>
                        <th className="p-[6px] whitespace-nowrap">Bitrate</th>
                        <th className="p-[6px] whitespace-nowrap">Connexion</th>
                        <th className="p-[6px] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {filteredTracks.map((tr) => {
                        const inLib = library.some((l) => l.id === tr.id);
                        return (
                          <tr key={tr.id} className="hover:bg-[#E8F0FF]">
                            <td className="p-[6px] font-bold text-[#000080] break-all">
                              {tr.name}
                              {inLib && (
                                <span className="ml-[5px] bg-[#E6FFE6] px-[4px] py-[1px] text-[10px] text-[#006600]">
                                  Dans Library
                                </span>
                              )}
                            </td>
                            <td className="p-[6px] whitespace-nowrap font-retro-mono text-[11px]">{tr.size}</td>
                            <td className="p-[6px] whitespace-nowrap font-retro-mono text-[11px]">{tr.bitrate}</td>
                            <td className="p-[6px] whitespace-nowrap font-retro-mono text-[11px] font-bold">
                              <span
                                className={
                                  tr.connection === 'T1'
                                    ? 'text-[#007700]'
                                    : tr.connection === 'Cable'
                                      ? 'text-[#0055AA]'
                                      : 'text-[#AA5500]'
                                }
                              >
                                {tr.connection}
                              </span>
                            </td>
                            <td className="p-[6px] text-right">
                              <button
                                type="button"
                                onClick={() => handleDownloadTrack(tr)}
                                className="win98-btn min-h-[36px] cursor-pointer px-[8px] text-[11px] font-bold"
                              >
                                ⬇️ Download
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB TRANSFER */}
            {tab === 'transfer' && (
              <div className="space-y-[8px]">
                <div className="text-[12px] font-bold">Transferts MP3 en cours et terminés :</div>
                {transfers.length === 0 ? (
                  <div className="win98-inset bg-white p-[14px] text-center text-[13px]">
                    Aucun téléchargement lancé. Cliquez sur <strong>Download</strong> dans l’onglet <strong>Search</strong> !
                  </div>
                ) : (
                  <div className="space-y-[8px]">
                    {transfers.map((tr) => (
                      <div key={tr.id} className="win98-inset bg-white p-[8px] space-y-[6px]">
                        <div className="flex flex-wrap items-center justify-between gap-[6px]">
                          <strong className="text-[12.5px] text-[#000080] break-all">{tr.track.name}</strong>
                          <span className="font-retro-mono text-[11px] font-bold">
                            {tr.status === 'Terminé' ? '✓ Terminé (ajouté à Library)' : `${tr.speedKbs} ko/s (${tr.track.connection})`}
                          </span>
                        </div>
                        <div className="h-[18px] w-full border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white bg-[#E0E0E0] p-[2px]">
                          <div
                            className="h-full bg-[#000080] transition-all"
                            style={{ width: `${tr.progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-retro-mono text-[11px]">
                          <span>{tr.track.bitrate} • {tr.track.size}</span>
                          <div className="flex items-center gap-[8px]">
                            <span>{tr.progress}%</span>
                            {tr.status === 'Terminé' && (
                              <button
                                type="button"
                                onClick={() => setTab('library')}
                                className="win98-btn min-h-[30px] cursor-pointer px-[8px] text-[11px] font-bold"
                              >
                                Ouvrir Library →
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB LIBRARY */}
            {tab === 'library' && (
              <div className="space-y-[10px]">
                <div className="flex flex-wrap items-center justify-between gap-[6px] text-[12px]">
                  <strong>Ma Bibliothèque MP3 locale ({library.length} titres)</strong>
                  <span className="text-[11px] text-[#333333]">
                    Aperçu audio chiptune/rétro généré en local (Web Audio API)
                  </span>
                </div>

                <div className="win98-inset divide-y divide-[#E5E5E5] bg-white">
                  {library.map((track) => {
                    const isPlaying = playingTrackId === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`flex flex-wrap items-center justify-between gap-[8px] p-[8px] ${
                          isPlaying ? 'bg-[#FFFFDD]' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[13px] text-[#000080] break-all">
                            {isPlaying ? '♫ ' : ''}
                            {track.artist} — {track.title}
                          </div>
                          <div className="font-retro-mono text-[11px] text-[#555555]">
                            {track.name} • {track.bitrate} • {track.size}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePlay(track)}
                          className={`win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold ${
                            isPlaying ? 'bg-[#FFCC00]' : ''
                          }`}
                        >
                          {isPlaying ? '■ Stop' : '▶ Écouter'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CHAT */}
            {tab === 'chat' && (
              <div className="space-y-[8px]">
                <div className="text-[12px] font-bold text-[#000080]">Salon #MP3_France — Napster Chat</div>
                <div
                  ref={chatBoxRef}
                  className="win98-inset h-[240px] overflow-y-auto bg-white p-[8px] text-[13px] space-y-[5px]"
                >
                  {chatLines.map((line) => (
                    <div key={line.id}>
                      <span className="font-retro-mono text-[11px] text-[#666666]">[{line.time}] </span>
                      <strong className="text-[#000080]">&lt;{line.user}&gt;</strong> {line.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-[6px]">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder="Parler dans #MP3_France..."
                    className="win98-inset min-h-[38px] flex-1 bg-white px-[8px] text-[13px]"
                  />
                  <button type="submit" className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold">
                    Envoyer
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Barre de compteur en bas de Napster */}
          <div className="flex flex-wrap items-center justify-between gap-[6px] border-t border-[#808080] bg-[#D4D0C8] px-[8px] py-[5px] font-retro-mono text-[11px] font-bold text-[#000066]">
            <span>1 420 812 fichiers partagés — 14 230 utilisateurs connectés</span>
            <span>Library : {library.length} MP3</span>
          </div>
        </div>
      </div>
    );
  }
);

Napster1999Module.displayName = 'Napster1999Module';
