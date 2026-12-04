import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { RETRO_PAGES } from '../../data/retroPages';
import {
  INITIAL_YAHOO_QA,
  YAHOO_DIRECTORY,
  YAHOO_DISPATCHES_1999,
  YahooDirectoryItem,
  YahooDispatch,
  YahooQaQuestion,
} from '../../data/yahooData';
import { RetroNavigationState, RetroPage } from '../../types/retro';
import { buildWaybackUrl, searchRetroSites } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';
import { RetroModuleHandle } from './Google1998Module';

interface YahooModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type YahooView =
  | { kind: 'home' }
  | { kind: 'category'; category: YahooDirectoryItem }
  | { kind: 'search'; query: string; results: RetroPage[] }
  | { kind: 'dispatch'; dispatch: YahooDispatch }
  | { kind: 'qa' }
  | { kind: 'page'; page: RetroPage };

const YAHOO_QA_STORAGE_KEY = 'retroweb_yahoo_qa_v1';

export const YahooFrance1998Module = forwardRef<RetroModuleHandle, YahooModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [history, setHistory] = useState<YahooView[]>([{ kind: 'home' }]);
    const [searchInput, setSearchInput] = useState('');
    const [qaList, setQaList] = useState<YahooQaQuestion[]>(() => {
      try {
        const raw = localStorage.getItem(YAHOO_QA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
      return INITIAL_YAHOO_QA;
    });

    const [expandedQaId, setExpandedQaId] = useState<string>('qa-1');
    const [answerDrafts, setAnswerDrafts] = useState<Record<string, { author: string; text: string }>>({});
    const [newQAuthor, setNewQAuthor] = useState('');
    const [newQCategory, setNewQCategory] = useState('Informatique & Internet');
    const [newQTitle, setNewQTitle] = useState('');
    const [newQDetail, setNewQDetail] = useState('');
    const [qaNotice, setQaNotice] = useState<string | null>(null);

    const currentView = history[history.length - 1];

    useEffect(() => {
      try {
        localStorage.setItem(YAHOO_QA_STORAGE_KEY, JSON.stringify(qaList));
      } catch {
        // ignore
      }
    }, [qaList]);

    const pushView = (view: YahooView) => {
      setHistory((prev) => [...prev, view]);
    };

    const goBack = () => {
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const goHome = () => {
      setHistory([{ kind: 'home' }]);
    };

    useImperativeHandle(ref, () => ({
      goBack,
      goHome,
    }));

    useEffect(() => {
      if (!isActive) return;
      let url = 'http://fr.yahoo.com/';
      if (currentView.kind === 'category') {
        url = `http://fr.yahoo.com/dir/${currentView.category.id}/`;
      } else if (currentView.kind === 'search') {
        url = `http://fr.search.yahoo.com/bin/search?p=${encodeURIComponent(currentView.query)}`;
      } else if (currentView.kind === 'dispatch') {
        url = `http://fr.news.yahoo.com/depeches/${currentView.dispatch.id}.html`;
      } else if (currentView.kind === 'qa') {
        url = 'http://fr.answers.yahoo.com/';
      } else if (currentView.kind === 'page') {
        url = currentView.page.url;
      }

      onNavChange({
        url,
        waybackUrl: buildWaybackUrl(url, '19981202'),
        canGoBack: history.length > 1,
      });
    }, [isActive, currentView, history.length, onNavChange]);

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      const q = searchInput.trim();
      if (!q) return;
      const results = searchRetroSites(q, RETRO_PAGES, 'all');
      pushView({ kind: 'search', query: q, results });
    };

    const openRetroSlug = (slug?: string) => {
      if (!slug) return;
      const page = RETRO_PAGES.find((p) => p.slug === slug);
      if (page) pushView({ kind: 'page', page });
    };

    const handlePostAnswer = (questionId: string, e: React.FormEvent) => {
      e.preventDefault();
      const draft = answerDrafts[questionId];
      if (!draft || !draft.text.trim()) return;
      const author = draft.author.trim() || 'Internaute_99';
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/1999`;

      setQaList((prev) =>
        prev.map((q) =>
          q.id === questionId
            ? {
                ...q,
                answers: [
                  ...q.answers,
                  {
                    id: `ans-${Date.now()}`,
                    author,
                    date: dateStr,
                    text: draft.text.trim(),
                  },
                ],
              }
            : q
        )
      );
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: { author, text: '' } }));
      setQaNotice('Votre réponse a bien été publiée dans Yahoo! Questions/Réponses.');
    };

    const handlePostQuestion = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newQTitle.trim()) return;
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/1999`;
      const created: YahooQaQuestion = {
        id: `qa-${Date.now()}`,
        category: newQCategory,
        author: newQAuthor.trim() || 'Surfeur_56k',
        date: dateStr,
        title: newQTitle.trim(),
        detail: newQDetail.trim() || 'Merci pour votre aide !',
        answers: [],
      };
      setQaList((prev) => [created, ...prev]);
      setExpandedQaId(created.id);
      setNewQTitle('');
      setNewQDetail('');
      setQaNotice('Votre question est maintenant en ligne sur Yahoo! Q/R (enregistrée localement).');
    };

    if (currentView.kind === 'page') {
      return (
        <div className="min-h-[calc(100vh-148px)] bg-white px-[8px] py-[10px]">
          <RetroPageViewer
            page={currentView.page}
            onNavigateSlug={(slug) => openRetroSlug(slug)}
            onBackToOrigin={goBack}
            originLabel="Yahoo! France 1998"
          />
        </div>
      );
    }

    const leftCol = YAHOO_DIRECTORY.slice(0, 4);
    const rightCol = YAHOO_DIRECTORY.slice(4, 8);

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-white px-[8px] py-[10px] font-retro-serif text-[#000000] dark:bg-[#f7f7f0]">
        <div className="mx-auto max-w-[820px]">
          {/* En-tête culte Yahoo! France 1998 */}
          <header className="border-b-2 border-[#CC0000] pb-[8px] text-center">
            <div className="flex flex-wrap items-center justify-center gap-[8px]">
              <button
                type="button"
                onClick={goHome}
                className="cursor-pointer border-0 bg-transparent p-0 font-retro-serif text-[32px] font-bold tracking-tight text-[#CC0000] sm:text-[38px]"
                aria-label="Accueil Yahoo! France"
              >
                Yahoo!<span className="ml-[4px] align-super font-retro-sans text-[13px] font-bold text-[#000099]">France</span>
              </button>
              <span className="border border-[#999999] bg-[#FFFFCC] px-[6px] py-[2px] font-retro-sans text-[11px] font-bold text-[#333333]">
                Annuaire &amp; Portail 1998
              </span>
            </div>

            {/* Barre de liens rapides style Yahoo 1998 */}
            <nav aria-label="Services Yahoo! France" className="mt-[6px] flex flex-wrap items-center justify-center gap-x-[10px] gap-y-[4px] font-retro-sans text-[12px]">
              <button
                type="button"
                onClick={goHome}
                className={`cursor-pointer border-0 bg-transparent p-0 underline ${
                  currentView.kind === 'home' ? 'font-bold text-[#CC0000]' : 'text-[#0000CC]'
                }`}
              >
                Annuaire
              </button>
              <span className="text-[#888888]">|</span>
              <button
                type="button"
                onClick={() => pushView({ kind: 'dispatch', dispatch: YAHOO_DISPATCHES_1999[0] })}
                className={`cursor-pointer border-0 bg-transparent p-0 underline ${
                  currentView.kind === 'dispatch' ? 'font-bold text-[#CC0000]' : 'text-[#0000CC]'
                }`}
              >
                Dépêches 1999
              </button>
              <span className="text-[#888888]">|</span>
              <button
                type="button"
                onClick={() => pushView({ kind: 'qa' })}
                className={`cursor-pointer border-0 bg-transparent p-0 underline ${
                  currentView.kind === 'qa' ? 'font-bold text-[#CC0000]' : 'text-[#0000CC]'
                }`}
              >
                Yahoo! Questions/Réponses ({qaList.length})
              </button>
              <span className="text-[#888888]">|</span>
              <button
                type="button"
                onClick={() => openRetroSlug('lequipe')}
                className="cursor-pointer border-0 bg-transparent p-0 text-[#0000CC] underline"
              >
                Sports 98
              </button>
            </nav>

            {/* Barre de recherche Yahoo! */}
            <form onSubmit={handleSearch} className="mt-[10px] flex flex-wrap items-center justify-center gap-[6px] bg-[#EFEFEF] px-[8px] py-[8px] border border-[#CCCCCC]">
              <label htmlFor="yahoo-search-input" className="sr-only">
                Rechercher dans Yahoo! France
              </label>
              <input
                id="yahoo-search-input"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Ex: Wanadoo, FF7, Matrix, 56k..."
                className="win98-inset min-h-[38px] w-full max-w-[340px] bg-white px-[8px] py-[4px] font-retro-sans text-[14px] text-[#000000]"
              />
              <button
                type="submit"
                className="win98-btn min-h-[38px] cursor-pointer px-[14px] font-retro-sans text-[13px] font-bold text-[#000000]"
              >
                Rechercher
              </button>
            </form>
          </header>

          {/* VUE ACCUEIL : Annuaire 2 colonnes + Dépêches 1999 + Aperçu Q/R */}
          {currentView.kind === 'home' && (
            <div className="mt-[12px] space-y-[14px]">
              {/* Bandeau Dépêches du jour 1999 */}
              <section className="border border-[#CC0000] bg-[#FFFDF0] p-[10px]">
                <div className="mb-[6px] flex flex-wrap items-center justify-between gap-[6px] border-b border-[#E5C98B] pb-[4px]">
                  <h2 className="font-retro-sans text-[13px] font-bold uppercase text-[#CC0000]">
                    ★ Dépêches du jour (1999)
                  </h2>
                  <span className="font-retro-sans text-[11px] text-[#555555]">
                    Cliquez sur un titre pour lire la dépêche
                  </span>
                </div>
                <ul className="space-y-[5px] font-retro-sans text-[13px]">
                  {YAHOO_DISPATCHES_1999.map((d) => (
                    <li key={d.id} className="flex flex-wrap items-baseline gap-[6px]">
                      <span className="font-retro-mono text-[11px] font-bold text-[#666666]">[{d.time}]</span>
                      <button
                        type="button"
                        onClick={() => pushView({ kind: 'dispatch', dispatch: d })}
                        className="cursor-pointer border-0 bg-transparent p-0 text-left font-bold text-[#0000CC] underline hover:text-[#CC0000]"
                      >
                        {d.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Arborescence Annuaire sur 2 colonnes (empilées sur mobile) */}
              <section aria-label="Annuaire thématique Yahoo! France">
                <div className="mb-[8px] border-b border-[#CCCCCC] bg-[#E8EEF7] px-[8px] py-[4px] font-retro-sans text-[12px] font-bold text-[#000066]">
                  📁 Annuaire Yahoo! France — 16 412 sites francophones classés à la main
                </div>
                <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
                  {[leftCol, rightCol].map((col, colIdx) => (
                    <div key={colIdx} className="space-y-[10px]">
                      {col.map((cat) => (
                        <div key={cat.id} className="border-b border-dotted border-[#CCCCCC] pb-[8px]">
                          <button
                            type="button"
                            onClick={() => pushView({ kind: 'category', category: cat })}
                            className="cursor-pointer border-0 bg-transparent p-0 text-left font-retro-serif text-[16px] font-bold text-[#0000CC] underline hover:text-[#CC0000]"
                          >
                            📁 {cat.name}
                          </button>
                          <span className="ml-[5px] font-retro-sans text-[12px] text-[#555555]">
                            ({cat.count})
                          </span>
                          <div className="mt-[2px] font-retro-sans text-[12px] leading-[1.4] text-[#333333]">
                            {cat.subcategories.map((sub, i) => (
                              <React.Fragment key={sub}>
                                <button
                                  type="button"
                                  onClick={() => pushView({ kind: 'category', category: cat })}
                                  className="cursor-pointer border-0 bg-transparent p-0 text-[#000099] underline hover:text-[#CC0000]"
                                >
                                  {sub}
                                </button>
                                {i < cat.subcategories.length - 1 ? ', ' : '...'}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>

              {/* Encart Yahoo! Questions/Réponses */}
              <section className="border border-[#006633] bg-[#F2FFF5] p-[10px]">
                <div className="mb-[8px] flex flex-wrap items-center justify-between gap-[6px]">
                  <h2 className="font-retro-sans text-[14px] font-bold text-[#006633]">
                    ❓ Yahoo! Questions/Réponses — Les questions cultes
                  </h2>
                  <button
                    type="button"
                    onClick={() => pushView({ kind: 'qa' })}
                    className="win98-btn min-h-[36px] cursor-pointer px-[10px] font-retro-sans text-[12px] font-bold text-[#000000]"
                  >
                    Poser une question / Répondre →
                  </button>
                </div>
                <ul className="space-y-[6px] font-retro-sans text-[13px]">
                  {qaList.slice(0, 5).map((q) => (
                    <li key={q.id} className="flex flex-wrap items-center justify-between gap-[4px] border-b border-dotted border-[#B8DFC2] pb-[4px]">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedQaId(q.id);
                          pushView({ kind: 'qa' });
                        }}
                        className="cursor-pointer border-0 bg-transparent p-0 text-left font-bold text-[#0000CC] underline hover:text-[#CC0000]"
                      >
                        {q.title}
                      </button>
                      <span className="font-retro-mono text-[11px] text-[#006633]">
                        ({q.answers.length} rép.)
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {/* VUE CATÉGORIE */}
          {currentView.kind === 'category' && (
            <div className="mt-[12px] space-y-[12px]">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#CCCCCC] pb-[6px] font-retro-sans text-[13px]">
                <div>
                  <button type="button" onClick={goHome} className="cursor-pointer border-0 bg-transparent p-0 text-[#0000CC] underline">
                    Accueil Yahoo!
                  </button>{' '}
                  &gt; <strong>{currentView.category.name}</strong> ({currentView.category.count} sites)
                </div>
                <button type="button" onClick={goBack} className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold">
                  ← Retour
                </button>
              </div>

              <div className="border border-[#CCCCCC] bg-[#F8F8F8] p-[10px] font-retro-sans text-[13px]">
                <div className="mb-[6px] font-bold text-[#333333]">Sous-dossiers de {currentView.category.name} :</div>
                <div className="flex flex-wrap gap-[8px]">
                  {currentView.category.subcategories.map((sub, idx) => (
                    <span key={sub} className="border border-[#999999] bg-white px-[8px] py-[4px] text-[12px]">
                      📁 <strong>{sub}</strong> ({Math.max(48, Math.round(currentView.category.count / (idx + 3)))})
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-[10px]">
                <h3 className="font-retro-sans text-[13px] font-bold uppercase text-[#CC0000]">
                  Sites sélectionnés par l’équipe Yahoo! France :
                </h3>
                {currentView.category.featuredSites.map((site) => (
                  <div key={site.url} className="border border-[#CCCCCC] bg-white p-[10px] font-retro-sans">
                    <div className="flex flex-wrap items-center justify-between gap-[6px]">
                      {site.retroSlug ? (
                        <button
                          type="button"
                          onClick={() => openRetroSlug(site.retroSlug)}
                          className="cursor-pointer border-0 bg-transparent p-0 text-left text-[15px] font-bold text-[#0000CC] underline hover:text-[#CC0000]"
                        >
                          {site.title}
                        </button>
                      ) : (
                        <span className="text-[15px] font-bold text-[#000066]">{site.title}</span>
                      )}
                      <span className="font-retro-mono text-[11px] text-[#006600]">{site.url}</span>
                    </div>
                    <p className="mt-[4px] text-[13px] text-[#333333]">{site.description}</p>
                    {site.retroSlug && (
                      <button
                        type="button"
                        onClick={() => openRetroSlug(site.retroSlug)}
                        className="win98-btn mt-[6px] min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold"
                      >
                        Ouvrir la page archivée →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VUE DÉPÊCHE 1999 */}
          {currentView.kind === 'dispatch' && (
            <div className="mt-[12px] space-y-[12px]">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#CCCCCC] pb-[6px] font-retro-sans text-[12px]">
                <span>
                  <button type="button" onClick={goHome} className="cursor-pointer border-0 bg-transparent p-0 text-[#0000CC] underline">
                    Yahoo! France
                  </button>{' '}
                  &gt; Actualités &gt; <strong>{currentView.dispatch.category}</strong>
                </span>
                <button type="button" onClick={goBack} className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold">
                  ← Retour
                </button>
              </div>

              <article className="border border-[#CCCCCC] bg-[#FFFDF8] p-[12px]">
                <div className="font-retro-sans text-[11px] font-bold uppercase text-[#CC0000]">
                  {currentView.dispatch.source} • {currentView.dispatch.time}
                </div>
                <h2 className="mt-[4px] font-retro-serif text-[20px] font-bold text-[#000000]">
                  {currentView.dispatch.title}
                </h2>
                <p className="mt-[6px] font-retro-sans text-[13px] font-bold text-[#333333]">
                  {currentView.dispatch.summary}
                </p>
                <div className="mt-[10px] space-y-[8px] font-retro-serif text-[14px] leading-[1.6] text-[#111111]">
                  {currentView.dispatch.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </article>

              <div className="border border-[#CCCCCC] bg-[#F4F4F4] p-[8px] font-retro-sans text-[12px]">
                <strong className="text-[#CC0000]">Autres dépêches du jour :</strong>
                <ul className="mt-[4px] space-y-[4px]">
                  {YAHOO_DISPATCHES_1999.filter((d) => d.id !== currentView.dispatch.id).map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => pushView({ kind: 'dispatch', dispatch: d })}
                        className="cursor-pointer border-0 bg-transparent p-0 text-left text-[#0000CC] underline"
                      >
                        [{d.time}] {d.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* VUE RECHERCHE */}
          {currentView.kind === 'search' && (
            <div className="mt-[12px] space-y-[10px] font-retro-sans">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#CCCCCC] pb-[6px] text-[13px]">
                <span>
                  Résultats Yahoo! pour <strong>« {currentView.query} »</strong> ({currentView.results.length} sites)
                </span>
                <button type="button" onClick={goHome} className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold">
                  ← Accueil Yahoo!
                </button>
              </div>
              {currentView.results.length === 0 ? (
                <div className="border border-[#CCCCCC] bg-[#FFFFEE] p-[12px] text-[13px]">
                  Aucun site trouvé dans l’annuaire 1998 pour cette requête. Essayez <strong>Wanadoo</strong>,{' '}
                  <strong>FF7</strong>, <strong>L’Équipe</strong> ou <strong>56k</strong>.
                </div>
              ) : (
                <ul className="space-y-[10px]">
                  {currentView.results.map((page) => (
                    <li key={page.slug} className="border-b border-dotted border-[#CCCCCC] pb-[8px]">
                      <button
                        type="button"
                        onClick={() => pushView({ kind: 'page', page })}
                        className="cursor-pointer border-0 bg-transparent p-0 text-left text-[15px] font-bold text-[#0000CC] underline hover:text-[#CC0000]"
                      >
                        {page.title}
                      </button>
                      <div className="font-retro-mono text-[11px] text-[#006600]">{page.url}</div>
                      <p className="mt-[2px] text-[13px] text-[#333333]">{page.snippet}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* VUE YAHOO! QUESTIONS/RÉPONSES */}
          {currentView.kind === 'qa' && (
            <div className="mt-[12px] space-y-[14px] font-retro-sans">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b-2 border-[#006633] pb-[6px]">
                <h2 className="text-[16px] font-bold text-[#006633]">
                  ❓ Yahoo! Questions/Réponses — Entraide &amp; Questions cultes
                </h2>
                <button type="button" onClick={goHome} className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold">
                  ← Retour Annuaire
                </button>
              </div>

              {qaNotice && (
                <div className="border border-[#006633] bg-[#E6FFE9] px-[10px] py-[6px] text-[12px] font-bold text-[#004422]">
                  ✓ {qaNotice}
                </div>
              )}

              {/* Formulaire poser une nouvelle question */}
              <form onSubmit={handlePostQuestion} className="border border-[#006633] bg-[#F4FFF6] p-[10px] space-y-[8px]">
                <div className="text-[13px] font-bold text-[#006633]">Poser une nouvelle question :</div>
                <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2">
                  <input
                    type="text"
                    value={newQAuthor}
                    onChange={(e) => setNewQAuthor(e.target.value)}
                    placeholder="Votre pseudo (ex: Kevin_59)"
                    className="win98-inset min-h-[38px] bg-white px-[8px] text-[13px]"
                  />
                  <select
                    value={newQCategory}
                    onChange={(e) => setNewQCategory(e.target.value)}
                    className="win98-inset min-h-[38px] bg-white px-[8px] text-[13px]"
                    aria-label="Catégorie de la question"
                  >
                    <option value="Informatique & Internet">Informatique &amp; Internet</option>
                    <option value="Loisirs & Jeux Vidéo">Loisirs &amp; Jeux Vidéo</option>
                    <option value="Arts & Culture">Arts &amp; Culture</option>
                    <option value="Vie pratique">Vie pratique</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newQTitle}
                  onChange={(e) => setNewQTitle(e.target.value)}
                  placeholder="Votre question (ex: Comment graver un CD en 4x sans planter ?)"
                  required
                  className="win98-inset min-h-[38px] w-full bg-white px-[8px] text-[13px]"
                />
                <textarea
                  rows={2}
                  value={newQDetail}
                  onChange={(e) => setNewQDetail(e.target.value)}
                  placeholder="Détails supplémentaires (facultatif)..."
                  className="win98-inset w-full bg-white p-[8px] text-[13px]"
                />
                <button
                  type="submit"
                  className="win98-btn min-h-[38px] cursor-pointer px-[14px] text-[13px] font-bold text-[#000000]"
                >
                  Publier ma question
                </button>
              </form>

              {/* Liste des questions */}
              <div className="space-y-[10px]">
                {qaList.map((q) => {
                  const isOpen = expandedQaId === q.id;
                  const draft = answerDrafts[q.id] || { author: '', text: '' };
                  return (
                    <div key={q.id} className="border border-[#CCCCCC] bg-white">
                      <button
                        type="button"
                        onClick={() => setExpandedQaId(isOpen ? '' : q.id)}
                        aria-expanded={isOpen}
                        className="flex w-full cursor-pointer items-center justify-between gap-[8px] bg-[#F5F7FA] px-[10px] py-[8px] text-left hover:bg-[#EAF0FA]"
                      >
                        <div>
                          <div className="text-[11px] font-bold text-[#006633]">
                            {q.category} • par {q.author} ({q.date})
                          </div>
                          <div className="mt-[2px] text-[14px] font-bold text-[#0000CC]">{q.title}</div>
                        </div>
                        <span className="shrink-0 border border-[#999999] bg-white px-[6px] py-[2px] font-retro-mono text-[11px]">
                          {q.answers.length} rép. {isOpen ? '▲' : '▼'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#DDDDDD] p-[10px] space-y-[10px]">
                          <p className="text-[13px] text-[#222222]">{q.detail}</p>

                          <div className="space-y-[6px]">
                            <div className="text-[12px] font-bold text-[#333333]">
                              Réponses ({q.answers.length}) :
                            </div>
                            {q.answers.length === 0 ? (
                              <div className="text-[12px] italic text-[#666666]">
                                Aucune réponse pour le moment. Soyez le premier à répondre !
                              </div>
                            ) : (
                              q.answers.map((ans) => (
                                <div
                                  key={ans.id}
                                  className={`border p-[8px] text-[13px] ${
                                    ans.isBest ? 'border-[#006633] bg-[#F2FFF5]' : 'border-[#DDDDDD] bg-[#FAFAFA]'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-[4px] text-[11px]">
                                    <span className="font-bold text-[#000066]">
                                      {ans.isBest ? '★ Meilleure réponse — ' : ''}
                                      {ans.author}
                                    </span>
                                    <span className="text-[#666666]">{ans.date}</span>
                                  </div>
                                  <p className="mt-[4px] text-[#111111]">{ans.text}</p>
                                </div>
                              ))
                            )}
                          </div>

                          <form
                            onSubmit={(e) => handlePostAnswer(q.id, e)}
                            className="border-t border-dotted border-[#CCCCCC] pt-[8px] space-y-[6px]"
                          >
                            <div className="text-[12px] font-bold text-[#006633]">Ajouter une réponse :</div>
                            <div className="flex flex-col gap-[6px] sm:flex-row">
                              <input
                                type="text"
                                value={draft.author}
                                onChange={(e) =>
                                  setAnswerDrafts((prev) => ({
                                    ...prev,
                                    [q.id]: { ...draft, author: e.target.value },
                                  }))
                                }
                                placeholder="Pseudo"
                                className="win98-inset min-h-[38px] w-full bg-white px-[8px] text-[13px] sm:w-[150px]"
                              />
                              <input
                                type="text"
                                value={draft.text}
                                onChange={(e) =>
                                  setAnswerDrafts((prev) => ({
                                    ...prev,
                                    [q.id]: { ...draft, text: e.target.value },
                                  }))
                                }
                                placeholder="Votre réponse..."
                                required
                                className="win98-inset min-h-[38px] flex-1 bg-white px-[8px] text-[13px]"
                              />
                              <button
                                type="submit"
                                className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold"
                              >
                                Répondre
                              </button>
                            </div>
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pied de page Yahoo! 1998 */}
          <footer className="mt-[18px] border-t border-[#CCCCCC] pt-[8px] text-center font-retro-sans text-[11px] text-[#555555]">
            Copyright © 1998-1999 Yahoo! France — Tous droits réservés • Annuaire francophone reconstitué
          </footer>
        </div>
      </div>
    );
  }
);

YahooFrance1998Module.displayName = 'YahooFrance1998Module';
