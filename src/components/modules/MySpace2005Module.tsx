import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  INITIAL_MYSPACE_COMMENTS,
  INITIAL_TOP_8,
  MYSPACE_SKINS,
  MYSPACE_TRACKS,
  MySpaceComment,
  MySpaceFriend,
  MySpaceSkinId,
} from '../../data/myspaceData';
import { RetroNavigationState } from '../../types/retro';
import { startRetroSynthLoop } from '../../utils/retroAudio';
import { buildWaybackUrl } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface MySpaceModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const MYSPACE_STORAGE_KEY = 'retroweb_myspace_state_v1';

const FriendAvatarSvg: React.FC<{ friend: MySpaceFriend }> = ({ friend }) => (
  <svg viewBox="0 0 80 72" className="h-[64px] w-full border border-[#666666]" aria-hidden="true">
    <rect width="80" height="72" fill={friend.avatarBg} />
    {friend.isTom && (
      <>
        {/* Cult whiteboard behind Tom */}
        <rect x="4" y="4" width="72" height="44" fill="#FFFFFF" stroke="#999999" strokeWidth="1" />
        <line x1="10" y1="14" x2="26" y2="14" stroke="#666666" strokeWidth="1.5" />
        <line x1="10" y1="20" x2="22" y2="20" stroke="#999999" strokeWidth="1.2" />
      </>
    )}
    <circle cx="40" cy="28" r="13" fill="#F2C6A0" stroke="#333333" strokeWidth="1.2" />
    <path d="M27,26 Q40,10 53,26 Q47,18 40,18 Q33,18 27,26 Z" fill="#3B2314" />
    <circle cx="35" cy="27" r="1.5" fill="#111111" />
    <circle cx="45" cy="27" r="1.5" fill="#111111" />
    <path d="M35,34 Q40,38 45,34" fill="none" stroke="#333333" strokeWidth="1.4" />
    <path d="M18,72 C20,49 60,49 62,72 Z" fill={friend.shirtColor} stroke="#333333" strokeWidth="1.2" />
  </svg>
);

export const MySpace2005Module = forwardRef<RetroModuleHandle, MySpaceModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [skin, setSkin] = useState<MySpaceSkinId>(() => {
      try {
        const raw = localStorage.getItem(MYSPACE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (['classic', 'rock-emo', 'stars-2000', 'fluo'].includes(parsed.skin)) return parsed.skin;
        }
      } catch {
        // ignore
      }
      return 'classic';
    });

    const [top8, setTop8] = useState<MySpaceFriend[]>(() => {
      try {
        const raw = localStorage.getItem(MYSPACE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.top8) && parsed.top8.length === 8) return parsed.top8;
        }
      } catch {
        // ignore
      }
      return INITIAL_TOP_8;
    });

    const [comments, setComments] = useState<MySpaceComment[]>(() => {
      try {
        const raw = localStorage.getItem(MYSPACE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.comments) && parsed.comments.length > 0) return parsed.comments;
        }
      } catch {
        // ignore
      }
      return INITIAL_MYSPACE_COMMENTS;
    });

    const [editingTop8, setEditingTop8] = useState(false);
    const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const audioCtrlRef = useRef<{ stop: () => void } | null>(null);

    const [commentAuthor, setCommentAuthor] = useState('');
    const [commentText, setCommentText] = useState('');

    useEffect(() => {
      try {
        localStorage.setItem(MYSPACE_STORAGE_KEY, JSON.stringify({ skin, top8, comments }));
      } catch {
        // ignore
      }
    }, [skin, top8, comments]);

    // Auto-stop synth audio when module becomes hidden or unmounts
    useEffect(() => {
      if (!isActive && isPlaying) {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
        setIsPlaying(false);
      }
    }, [isActive, isPlaying]);

    useEffect(() => {
      return () => {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({
      goBack: () => setEditingTop8(false),
      goHome: () => setEditingTop8(false),
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = 'http://www.myspace.com/retroweb2005';
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.myspace.com/', '20051025'),
        canGoBack: editingTop8,
      });
    }, [isActive, editingTop8, onNavChange]);

    const togglePlay = () => {
      if (isPlaying) {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = null;
        setIsPlaying(false);
      } else {
        const track = MYSPACE_TRACKS[selectedTrackIdx];
        audioCtrlRef.current = startRetroSynthLoop(track.patternIndex);
        setIsPlaying(true);
      }
    };

    const selectTrack = (idx: number) => {
      setSelectedTrackIdx(idx);
      if (isPlaying) {
        audioCtrlRef.current?.stop();
        audioCtrlRef.current = startRetroSynthLoop(MYSPACE_TRACKS[idx].patternIndex);
      }
    };

    const moveFriend = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= top8.length) return;
      setTop8((prev) => {
        const copy = [...prev];
        const tmp = copy[index];
        copy[index] = copy[target];
        copy[target] = tmp;
        return copy;
      });
    };

    const renameFriend = (id: string, nextName: string) => {
      setTop8((prev) => prev.map((f) => (f.id === id ? { ...f, name: nextName } : f)));
    };

    const handleAddComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!commentText.trim()) return;
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')} Oct 2005 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setComments((prev) => [
        {
          id: `mc-${Date.now()}`,
          author: commentAuthor.trim() || 'Ami_MySpace',
          date: dateStr,
          text: commentText.trim(),
        },
        ...prev,
      ]);
      setCommentText('');
    };

    // Theme palettes faithful to 2005 MySpace custom profiles
    const skinStyles: Record<
      MySpaceSkinId,
      {
        outerBg: string;
        cardBg: string;
        text: string;
        headerBg: string;
        blueBoxBorder: string;
        blueBoxHeader: string;
        orangeHeaderBg: string;
        orangeHeaderText: string;
        linkText: string;
      }
    > = {
      classic: {
        outerBg: 'bg-[#E5E5E5]',
        cardBg: 'bg-white',
        text: 'text-[#000000]',
        headerBg: 'bg-[#003399]',
        blueBoxBorder: 'border-[#6699CC]',
        blueBoxHeader: 'bg-[#6699CC] text-white',
        orangeHeaderBg: 'bg-[#FFCC99]',
        orangeHeaderText: 'text-[#FF6600]',
        linkText: 'text-[#003399]',
      },
      'rock-emo': {
        outerBg: 'bg-[#0C0C0C]',
        cardBg: 'bg-[#181818]',
        text: 'text-[#F3F3F3]',
        headerBg: 'bg-[#7F0000]',
        blueBoxBorder: 'border-[#CC0000]',
        blueBoxHeader: 'bg-[#990000] text-white',
        orangeHeaderBg: 'bg-[#2B0000]',
        orangeHeaderText: 'text-[#FF4444]',
        linkText: 'text-[#FF6666]',
      },
      'stars-2000': {
        outerBg: 'bg-[#081036]',
        cardBg: 'bg-[#101C4D]',
        text: 'text-[#EEF4FF]',
        headerBg: 'bg-[#002277]',
        blueBoxBorder: 'border-[#66A3FF]',
        blueBoxHeader: 'bg-[#264D99] text-[#FFFF99]',
        orangeHeaderBg: 'bg-[#1B3475]',
        orangeHeaderText: 'text-[#FFE066]',
        linkText: 'text-[#80C1FF]',
      },
      fluo: {
        outerBg: 'bg-[#1B0033]',
        cardBg: 'bg-[#29004D]',
        text: 'text-[#FFFFFF]',
        headerBg: 'bg-[#C4007A]',
        blueBoxBorder: 'border-[#00FFCC]',
        blueBoxHeader: 'bg-[#00997A] text-[#FFFF00]',
        orangeHeaderBg: 'bg-[#FF00AA]',
        orangeHeaderText: 'text-[#FFFF00]',
        linkText: 'text-[#00FFCC]',
      },
    };

    const st = skinStyles[skin];
    const currentTrack = MYSPACE_TRACKS[selectedTrackIdx];

    return (
      <div
        className={`min-h-[calc(100vh-148px)] w-full px-[6px] py-[8px] font-retro-sans ${st.outerBg} ${st.text}`}
        style={
          skin === 'stars-2000'
            ? {
                backgroundImage:
                  'radial-gradient(#FFFFFF 1px, transparent 1px), radial-gradient(#FFEE88 1px, transparent 1px)',
                backgroundSize: '36px 36px',
                backgroundPosition: '0 0, 18px 18px',
              }
            : undefined
        }
      >
        <div className={`mx-auto max-w-[860px] border border-[#666666] ${st.cardBg}`}>
          {/* Barre supérieure MySpace (#003399 classique) */}
          <div className={`${st.headerBg} px-[10px] py-[8px] text-white`}>
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <div className="flex items-center gap-[8px]">
                <span className="text-[20px] font-bold tracking-tight">MySpace.com</span>
                <span className="text-[11px] opacity-85">a place for friends (2005)</span>
              </div>

              {/* Sélecteur des 4 skins rétro */}
              <div className="flex flex-wrap items-center gap-[4px]">
                <span className="text-[11px] font-bold">Thème :</span>
                {MYSPACE_SKINS.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setSkin(sk.id)}
                    aria-pressed={skin === sk.id}
                    className={`min-h-[30px] cursor-pointer border px-[7px] text-[11px] font-bold ${
                      skin === sk.id
                        ? 'border-[#FFFF00] bg-[#FFFF00] text-[#000000]'
                        : 'border-white/50 bg-black/25 text-white hover:bg-black/45'
                    }`}
                  >
                    {sk.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Barre de liens MySpace */}
          <div className="flex flex-wrap items-center gap-x-[10px] gap-y-[4px] border-b border-[#999999] bg-[#6699CC] px-[10px] py-[4px] text-[11px] font-bold text-white">
            <span>Accueil</span> | <span>Parcourir</span> | <span>Recherche</span> | <span>Inviter</span> |{' '}
            <span>Musique</span> | <span>Blog</span> | <span>Top 8</span>
          </div>

          {/* Corps 2 colonnes (gauche profil / droite lecteur + Top 8 + mur) */}
          <div className="grid grid-cols-1 gap-[12px] p-[10px] md:grid-cols-12">
            {/* COLONNE GAUCHE (5/12) */}
            <div className="space-y-[10px] md:col-span-5">
              {/* Carte Profil */}
              <div className={`border ${st.blueBoxBorder} p-[8px]`}>
                <h2 className="text-[18px] font-bold">Alex_Retro2005</h2>
                <div className="mt-[6px] flex gap-[10px]">
                  <div className="h-[100px] w-[100px] shrink-0 border border-[#333333] bg-[#B1D0F0] p-[4px]">
                    <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
                      <rect width="80" height="80" fill="#B1D0F0" />
                      <circle cx="40" cy="30" r="15" fill="#F2C6A0" stroke="#222" strokeWidth="1.5" />
                      <path d="M23,28 Q40,8 57,28 Z" fill="#1F2937" />
                      <rect x="29" y="26" width="9" height="5" fill="#111" />
                      <rect x="42" y="26" width="9" height="5" fill="#111" />
                      <line x1="38" y1="28" x2="42" y2="28" stroke="#111" strokeWidth="1.5" />
                      <path d="M16,80 C18,52 62,52 64,80 Z" fill="#003399" />
                    </svg>
                  </div>
                  <div className="text-[12px] leading-[1.45]">
                    <div className="italic">« La musique adoucit le 56k »</div>
                    <div className="mt-[6px]">20 ans • Lille, France</div>
                    <div className="mt-[4px] inline-flex items-center gap-[4px] border border-[#009900] bg-[#E6FFE6] px-[5px] py-[1px] text-[11px] font-bold text-[#006600]">
                      ● En ligne maintenant !
                    </div>
                    <div className="mt-[4px] text-[11px] opacity-80">Dernière connexion : 16/10/2005</div>
                  </div>
                </div>
              </div>

              {/* Encadré Contacter Alex */}
              <div className={`border ${st.blueBoxBorder}`}>
                <div className={`${st.blueBoxHeader} px-[8px] py-[4px] text-[12px] font-bold`}>
                  Contacter Alex_Retro2005
                </div>
                <div className="grid grid-cols-2 gap-[6px] p-[8px] text-[11px] font-bold">
                  <span className={st.linkText}>✉ Envoyer un message</span>
                  <span className={st.linkText}>➕ Ajouter aux amis</span>
                  <span className={st.linkText}>⭐ Ajouter aux favoris</span>
                  <span className={st.linkText}>💬 Message instantané</span>
                </div>
              </div>

              {/* Encadré Centres d'intérêt (style B1D0F0 MySpace) */}
              <div className={`border ${st.blueBoxBorder}`}>
                <div className={`${st.blueBoxHeader} px-[8px] py-[4px] text-[12px] font-bold`}>
                  Centres d’intérêt
                </div>
                <div className="divide-y divide-[#99BBE8] text-[12px]">
                  <div className="grid grid-cols-12">
                    <div className="col-span-4 bg-[#B1D0F0] p-[6px] font-bold text-[#003399]">Musique</div>
                    <div className="col-span-8 p-[6px]">
                      Linkin Park, Daft Punk, Kyo, Green Day, Franz Ferdinand, Indochine
                    </div>
                  </div>
                  <div className="grid grid-cols-12">
                    <div className="col-span-4 bg-[#B1D0F0] p-[6px] font-bold text-[#003399]">Films</div>
                    <div className="col-span-8 p-[6px]">
                      Matrix, Le Seigneur des Anneaux, Amélie Poulain, Donnie Darko
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* COLONNE DROITE (7/12) : Mini-lecteur audio + Top 8 + Mur de commentaires */}
            <div className="space-y-[12px] md:col-span-7">
              {/* MINI-LECTEUR AUDIO MYSPACE EN HAUT À DROITE */}
              <div className="border-2 border-[#333333] bg-[#D8D8D8] p-[8px] text-[#000000]">
                <div className="flex flex-wrap items-center justify-between gap-[6px] bg-[#222222] px-[8px] py-[5px] text-[#00FF66]">
                  <div className="min-w-0">
                    <div className="font-retro-mono text-[10px] uppercase text-[#CCCCCC]">
                      MySpace Music Player (Flash 7)
                    </div>
                    <div className="truncate font-retro-mono text-[12px] font-bold">
                      {isPlaying ? '▶ ' : '■ '}
                      {currentTrack.artist} — {currentTrack.title} ({currentTrack.duration})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className={`win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold ${
                      isPlaying ? 'bg-[#FFCC00] text-[#000000]' : 'text-[#000000]'
                    }`}
                  >
                    {isPlaying ? '■ Stop' : '▶ Play'}
                  </button>
                </div>

                {/* Liste de pistes cliquables */}
                <div className="mt-[6px] grid grid-cols-1 gap-[3px] sm:grid-cols-2">
                  {MYSPACE_TRACKS.map((tr, idx) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => selectTrack(idx)}
                      className={`flex min-h-[34px] cursor-pointer items-center justify-between border px-[6px] text-left text-[11px] ${
                        selectedTrackIdx === idx
                          ? 'border-[#003399] bg-[#003399] font-bold text-white'
                          : 'border-[#999999] bg-white text-[#111111] hover:bg-[#EEF4FF]'
                      }`}
                    >
                      <span className="truncate">♫ {tr.title}</span>
                      <span className="ml-[4px] shrink-0 font-retro-mono text-[10px]">{tr.duration}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* TOP 8 DES AMIS (grille 4×2 avec Tom n°1, réorganisable & renommable) */}
              <div className={`border ${st.blueBoxBorder}`}>
                <div className={`${st.orangeHeaderBg} ${st.orangeHeaderText} flex flex-wrap items-center justify-between gap-[6px] px-[8px] py-[5px]`}>
                  <span className="text-[13px] font-bold">
                    Top 8 des amis d’Alex_Retro2005 (8 / 142 amis)
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingTop8((e) => !e)}
                    className="win98-btn min-h-[32px] cursor-pointer px-[8px] text-[11px] font-bold text-[#000000]"
                  >
                    {editingTop8 ? '✓ Terminer l’édition' : '✎ Modifier mon Top 8'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-[8px] p-[8px] sm:grid-cols-4">
                  {top8.map((friend, idx) => (
                    <div
                      key={friend.id}
                      className="flex flex-col items-center border border-[#CCCCCC]/60 p-[5px] text-center"
                    >
                      <div className="mb-[3px] text-[10px] font-bold opacity-75">#{idx + 1}</div>
                      {editingTop8 ? (
                        <input
                          type="text"
                          value={friend.name}
                          onChange={(e) => renameFriend(friend.id, e.target.value)}
                          aria-label={`Renommer ami numéro ${idx + 1}`}
                          className="win98-inset mb-[4px] h-[28px] w-full bg-white px-[4px] text-center text-[11px] font-bold text-[#000000]"
                        />
                      ) : (
                        <div className={`mb-[4px] w-full truncate text-[12px] font-bold ${st.linkText}`}>
                          {friend.name}
                        </div>
                      )}

                      <FriendAvatarSvg friend={friend} />

                      {editingTop8 ? (
                        <div className="mt-[4px] flex items-center justify-center gap-[4px]">
                          <button
                            type="button"
                            onClick={() => moveFriend(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Déplacer ${friend.name} vers la gauche`}
                            className="win98-btn h-[28px] w-[30px] cursor-pointer text-[11px] font-bold text-[#000000] disabled:opacity-40"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFriend(idx, 1)}
                            disabled={idx === top8.length - 1}
                            aria-label={`Déplacer ${friend.name} vers la droite`}
                            className="win98-btn h-[28px] w-[30px] cursor-pointer text-[11px] font-bold text-[#000000] disabled:opacity-40"
                          >
                            →
                          </button>
                        </div>
                      ) : (
                        <div className="mt-[3px] w-full truncate text-[10px] opacity-80">{friend.tagline}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* MUR DE COMMENTAIRES */}
              <div className={`border ${st.blueBoxBorder}`}>
                <div className={`${st.orangeHeaderBg} ${st.orangeHeaderText} px-[8px] py-[5px] text-[13px] font-bold`}>
                  Commentaires des amis ({comments.length})
                </div>

                <form onSubmit={handleAddComment} className="border-b border-[#CCCCCC]/60 p-[8px] space-y-[6px]">
                  <div className="flex flex-col gap-[6px] sm:flex-row">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder="Ton pseudo MySpace"
                      className="win98-inset min-h-[38px] w-full bg-white px-[8px] text-[13px] text-[#000000] sm:w-[160px]"
                    />
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Laisse un commentaire sur le mur (ex: PC4PC !)..."
                      required
                      className="win98-inset min-h-[38px] flex-1 bg-white px-[8px] text-[13px] text-[#000000]"
                    />
                    <button
                      type="submit"
                      className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold text-[#000000]"
                    >
                      Poster
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-[#CCCCCC]/60 p-[8px]">
                  {comments.map((c) => (
                    <div key={c.id} className="py-[8px] text-[12.5px]">
                      <div className="flex flex-wrap items-center justify-between gap-[4px]">
                        <strong className={st.linkText}>{c.author}</strong>
                        <span className="text-[11px] opacity-75">{c.date}</span>
                      </div>
                      <p className="mt-[4px] leading-[1.45]">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

MySpace2005Module.displayName = 'MySpace2005Module';
