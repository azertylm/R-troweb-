import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  INITIAL_JV_FORUM,
  JV_CONSOLES,
  JV_ETAJV_CHEATS,
  JV_REVIEWS,
  JvConsole,
  JvForumTopic,
} from '../../data/jeuxvideoData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, filterEtajvCheats } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface JvModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type JvSection = 'tests' | 'etajv' | 'forum';

const JV_FORUM_KEY = 'retroweb_jv_forum_v1';

export const JeuxVideo1999Module = forwardRef<RetroModuleHandle, JvModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [section, setSection] = useState<JvSection>('tests');
    const [consoleFilter, setConsoleFilter] = useState<JvConsole | 'ALL'>('ALL');
    const [selectedReviewId, setSelectedReviewId] = useState<string>(JV_REVIEWS[0].id);
    const [cheatQuery, setCheatQuery] = useState('');

    const [topics, setTopics] = useState<JvForumTopic[]>(() => {
      try {
        const raw = localStorage.getItem(JV_FORUM_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
      return INITIAL_JV_FORUM;
    });
    const [activeTopicId, setActiveTopicId] = useState<string>(INITIAL_JV_FORUM[0].id);
    const [replyAuthor, setReplyAuthor] = useState('');
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
      try {
        localStorage.setItem(JV_FORUM_KEY, JSON.stringify(topics));
      } catch {
        // ignore
      }
    }, [topics]);

    useImperativeHandle(ref, () => ({
      goBack: () => setSection('tests'),
      goHome: () => {
        setSection('tests');
        setConsoleFilter('ALL');
      },
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = `http://www.jeuxvideo.com/${section}/`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.jeuxvideo.com/', '19991119'),
        canGoBack: section !== 'tests',
      });
    }, [isActive, section, onNavChange]);

    const filteredReviews =
      consoleFilter === 'ALL'
        ? JV_REVIEWS
        : JV_REVIEWS.filter((r) => r.console === consoleFilter);

    const activeReview =
      filteredReviews.find((r) => r.id === selectedReviewId) || filteredReviews[0] || JV_REVIEWS[0];

    const filteredCheats = filterEtajvCheats(JV_ETAJV_CHEATS, consoleFilter, cheatQuery);
    const activeTopic = topics.find((t) => t.id === activeTopicId) || topics[0];

    const handlePostReply = (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim() || !activeTopic) return;
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/1999`;
      setTopics((prev) =>
        prev.map((t) =>
          t.id === activeTopic.id
            ? {
                ...t,
                replies: [
                  ...t.replies,
                  {
                    id: `jvr-${Date.now()}`,
                    author: replyAuthor.trim() || 'Gamer_99',
                    date: dateStr,
                    text: replyText.trim(),
                  },
                ],
              }
            : t
        )
      );
      setReplyText('');
    };

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#002244] px-[6px] py-[8px] font-retro-sans text-[#111111]">
        <div className="mx-auto max-w-[920px] border-2 border-[#FF6600] bg-white">
          {/* En-tête culte JeuxVideo.com 1999 */}
          <header className="bg-gradient-to-r from-[#002B5C] via-[#004080] to-[#002B5C] px-[12px] py-[10px] text-white border-b-4 border-[#FF6600]">
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <div>
                <div className="text-[24px] font-black tracking-tight">
                  <span className="text-[#FF6600]">JEUX</span>VIDEO<span className="text-[#FFCC00]">.COM</span>
                </div>
                <div className="text-[11px] text-[#BBD7F5]">
                  L’Encyclopédie des Trucs et Astuces de Jeux Vidéo (ETAJV) • Nov. 1999
                </div>
              </div>
              <div className="flex flex-wrap gap-[4px]">
                {(
                  [
                    { id: 'tests', label: '⭐ Tests /20' },
                    { id: 'etajv', label: '🔑 Astuces ETAJV' },
                    { id: 'forum', label: '💬 Forum 1999' },
                  ] as { id: JvSection; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    className={`min-h-[40px] cursor-pointer border px-[10px] text-[12px] font-bold ${
                      section === s.id
                        ? 'border-[#FFCC00] bg-[#FF6600] text-white'
                        : 'border-white/40 bg-[#001F42] text-[#DCEAFF] hover:bg-[#003366]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {/* Sélecteur de console compact sur mobile */}
          <div className="flex flex-wrap items-center gap-[4px] border-b border-[#CCCCCC] bg-[#E8EFF7] p-[6px] md:hidden">
            <label htmlFor="jv-mobile-console" className="text-[11px] font-bold text-[#003366]">
              Support :
            </label>
            <select
              id="jv-mobile-console"
              value={consoleFilter}
              onChange={(e) => setConsoleFilter(e.target.value as JvConsole | 'ALL')}
              className="win98-inset min-h-[36px] flex-1 bg-white px-[6px] text-[12px] font-bold"
            >
              <option value="ALL">Toutes consoles</option>
              {JV_CONSOLES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Corps principal : Menu latéral consoles + Contenu */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Menu latéral consoles (Desktop) */}
            <aside className="hidden border-r border-[#CCCCCC] bg-[#003366] p-[8px] text-white md:col-span-3 md:block">
              <div className="mb-[6px] border-b border-[#FF6600] pb-[4px] text-[11px] font-bold uppercase text-[#FFCC00]">
                Consoles &amp; PC
              </div>
              <div className="space-y-[4px]">
                <button
                  type="button"
                  onClick={() => setConsoleFilter('ALL')}
                  className={`block min-h-[36px] w-full cursor-pointer px-[8px] text-left text-[12px] font-bold ${
                    consoleFilter === 'ALL' ? 'bg-[#FF6600] text-white' : 'hover:bg-[#004C99]'
                  }`}
                >
                  ▸ Tous supports
                </button>
                {JV_CONSOLES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConsoleFilter(c)}
                    className={`block min-h-[36px] w-full cursor-pointer px-[8px] text-left text-[12px] font-bold ${
                      consoleFilter === c ? 'bg-[#FF6600] text-white' : 'hover:bg-[#004C99]'
                    }`}
                  >
                    ▸ {c}
                  </button>
                ))}
              </div>
              <div className="mt-[14px] border border-[#FF6600] bg-[#002244] p-[8px] text-[11px] text-[#DCEAFF]">
                <div className="font-bold text-[#FFCC00]">ETAJV 1999</div>
                <p className="mt-[4px]">Plus de 4 800 codes de triche et soluces vérifiés par la rédaction !</p>
              </div>
            </aside>

            {/* Zone de contenu */}
            <div className="p-[10px] md:col-span-9">
              {/* RUBRIQUE TESTS CULTES */}
              {section === 'tests' && (
                <div className="space-y-[12px]">
                  <div className="border-b-2 border-[#003366] pb-[4px] text-[14px] font-bold text-[#003366]">
                    ⭐ Tests cultes notés sur 20 ({filteredReviews.length})
                  </div>

                  {/* Liste compacte cliquable */}
                  <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-2">
                    {filteredReviews.map((rev) => (
                      <button
                        key={rev.id}
                        type="button"
                        onClick={() => setSelectedReviewId(rev.id)}
                        className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-[8px] border p-[8px] text-left ${
                          activeReview.id === rev.id
                            ? 'border-[#FF6600] bg-[#FFF4E8]'
                            : 'border-[#CCCCCC] bg-[#F8FAFC] hover:bg-[#EEF4FA]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-bold text-[#003366]">{rev.title}</div>
                          <div className="text-[11px] text-[#555555]">
                            {rev.console} • {rev.year}
                          </div>
                        </div>
                        <span className="shrink-0 border border-[#003366] bg-[#FF6600] px-[8px] py-[4px] font-retro-mono text-[13px] font-bold text-white">
                          {rev.score}/20
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Fiche test détaillée */}
                  {activeReview && (
                    <article className="border-2 border-[#003366] bg-[#FAFBFD] p-[12px] space-y-[8px]">
                      <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#CCCCCC] pb-[6px]">
                        <div>
                          <h2 className="text-[18px] font-bold text-[#003366]">{activeReview.title}</h2>
                          <div className="text-[11px] text-[#555555]">
                            Support : <strong>{activeReview.console}</strong> • Éditeur : {activeReview.publisher} ({activeReview.year})
                          </div>
                        </div>
                        <div className="border-2 border-[#003366] bg-[#FF6600] px-[12px] py-[6px] text-center text-white">
                          <div className="text-[10px] uppercase">Note générale</div>
                          <div className="font-retro-mono text-[20px] font-bold leading-none">{activeReview.score}/20</div>
                        </div>
                      </div>

                      <p className="text-[13px] leading-[1.5]">{activeReview.summary}</p>
                      <p className="border-l-4 border-[#FF6600] bg-[#FFF7EE] p-[8px] text-[12.5px] font-bold text-[#222222]">
                        Verdict JeuxVideo.com : {activeReview.verdict}
                      </p>

                      <div className="grid grid-cols-2 gap-[6px] sm:grid-cols-4 font-retro-mono text-[11px]">
                        <div className="border border-[#CCCCCC] bg-white p-[6px]">
                          Graphismes : <strong>{activeReview.subScores.graphismes}/20</strong>
                        </div>
                        <div className="border border-[#CCCCCC] bg-white p-[6px]">
                          Jouabilité : <strong>{activeReview.subScores.jouabilite}/20</strong>
                        </div>
                        <div className="border border-[#CCCCCC] bg-white p-[6px]">
                          Durée de vie : <strong>{activeReview.subScores.duree}/20</strong>
                        </div>
                        <div className="border border-[#CCCCCC] bg-white p-[6px]">
                          Bande son : <strong>{activeReview.subScores.son}/20</strong>
                        </div>
                      </div>
                    </article>
                  )}
                </div>
              )}

              {/* RUBRIQUE ASTUCES & CODES DE TRICHE (ETAJV) */}
              {section === 'etajv' && (
                <div className="space-y-[10px]">
                  <div className="border-b-2 border-[#FF6600] pb-[4px] text-[14px] font-bold text-[#003366]">
                    🔑 Astuces &amp; Codes de triche (ETAJV)
                  </div>
                  <input
                    type="text"
                    value={cheatQuery}
                    onChange={(e) => setCheatQuery(e.target.value)}
                    placeholder="Rechercher un jeu ou un code (ex: Tomb Raider, GTA, Pokémon, Street Fighter)..."
                    aria-label="Rechercher une astuce ETAJV"
                    className="win98-inset min-h-[38px] w-full bg-white px-[8px] text-[13px]"
                  />

                  <div className="space-y-[8px]">
                    {filteredCheats.map((ch) => (
                      <div key={ch.id} className="border border-[#99BBD9] bg-[#F7FAFD] p-[10px] space-y-[4px]">
                        <div className="flex flex-wrap items-center justify-between gap-[4px]">
                          <strong className="text-[14px] text-[#003366]">{ch.game}</strong>
                          <span className="bg-[#003366] px-[6px] py-[1px] text-[10px] font-bold text-white">
                            {ch.console}
                          </span>
                        </div>
                        <div className="border border-[#FF9933] bg-[#FFF8E8] px-[8px] py-[4px] font-retro-mono text-[12px] font-bold text-[#993300]">
                          CODE : {ch.code}
                        </div>
                        <p className="text-[12.5px] text-[#222222]">{ch.effect}</p>
                      </div>
                    ))}
                    {filteredCheats.length === 0 && (
                      <div className="border border-[#CCCCCC] bg-[#FFFFEE] p-[10px] text-[13px]">
                        Aucune astuce trouvée pour cette recherche. Essayez <strong>GTA</strong>, <strong>Pokémon</strong> ou <strong>Lara Croft</strong>.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* RUBRIQUE FORUM RÉTRO 1999 */}
              {section === 'forum' && (
                <div className="space-y-[12px]">
                  <div className="border-b-2 border-[#003366] pb-[4px] text-[14px] font-bold text-[#003366]">
                    💬 Forum JeuxVideo.com — Sujets cultes 1999
                  </div>

                  <div className="space-y-[4px]">
                    {topics.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTopicId(t.id)}
                        className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-[8px] border px-[8px] py-[6px] text-left text-[12.5px] ${
                          activeTopic.id === t.id
                            ? 'border-[#FF6600] bg-[#FFF4E8] font-bold text-[#003366]'
                            : 'border-[#CCCCCC] bg-white hover:bg-[#F2F6FA]'
                        }`}
                      >
                        <span className="truncate">📄 {t.title}</span>
                        <span className="shrink-0 font-retro-mono text-[11px] text-[#555555]">
                          {t.replies.length} rép.
                        </span>
                      </button>
                    ))}
                  </div>

                  {activeTopic && (
                    <div className="border border-[#003366] bg-[#FAFBFD] p-[10px] space-y-[8px]">
                      <div className="border-b border-[#CCCCCC] pb-[6px]">
                        <div className="text-[15px] font-bold text-[#003366]">{activeTopic.title}</div>
                        <div className="text-[11px] text-[#555555]">
                          Posté par <strong>{activeTopic.author}</strong> ({activeTopic.date}) — {activeTopic.console}
                        </div>
                      </div>

                      <div className="space-y-[6px]">
                        {activeTopic.replies.map((rep) => (
                          <div key={rep.id} className="border border-[#D5E0EC] bg-white p-[8px] text-[12.5px]">
                            <div className="flex justify-between text-[11px] text-[#555555]">
                              <strong className="text-[#FF6600]">{rep.author}</strong>
                              <span>{rep.date}</span>
                            </div>
                            <p className="mt-[4px]">{rep.text}</p>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handlePostReply} className="border-t border-[#CCCCCC] pt-[8px] space-y-[6px]">
                        <div className="text-[12px] font-bold text-[#003366]">Répondre à ce sujet :</div>
                        <div className="flex flex-col gap-[6px] sm:flex-row">
                          <input
                            type="text"
                            value={replyAuthor}
                            onChange={(e) => setReplyAuthor(e.target.value)}
                            placeholder="Votre pseudo"
                            className="win98-inset min-h-[38px] bg-white px-[8px] text-[13px] sm:w-[150px]"
                          />
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Votre message sur le forum..."
                            required
                            className="win98-inset min-h-[38px] flex-1 bg-white px-[8px] text-[13px]"
                          />
                          <button
                            type="submit"
                            className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold"
                          >
                            Poster
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

JeuxVideo1999Module.displayName = 'JeuxVideo1999Module';
