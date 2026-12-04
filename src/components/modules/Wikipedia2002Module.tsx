import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { INITIAL_WIKI_ARTICLES, WIKI_ORDER, WikiArticle } from '../../data/wikipediaData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface WikiModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const WIKI_STORAGE_KEY = 'retroweb_wiki_2002_v1';

export const Wikipedia2002Module = forwardRef<RetroModuleHandle, WikiModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [articles, setArticles] = useState<Record<string, WikiArticle>>(() => {
      try {
        const raw = localStorage.getItem(WIKI_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return { ...INITIAL_WIKI_ARTICLES, ...parsed };
          }
        }
      } catch {
        // ignore
      }
      return INITIAL_WIKI_ARTICLES;
    });

    const [history, setHistory] = useState<string[]>(['Internet']);
    const [isEditing, setIsEditing] = useState(false);
    const [draftContent, setDraftContent] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [notice, setNotice] = useState<string | null>(null);

    const currentSlug = history[history.length - 1];
    const currentArticle = articles[currentSlug];

    useEffect(() => {
      try {
        localStorage.setItem(WIKI_STORAGE_KEY, JSON.stringify(articles));
      } catch {
        // ignore
      }
    }, [articles]);

    const openSlug = (slug: string) => {
      setIsEditing(false);
      setNotice(null);
      setHistory((prev) => [...prev, slug]);
    };

    const goBack = () => {
      if (isEditing) {
        setIsEditing(false);
        return;
      }
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const goHome = () => {
      setIsEditing(false);
      setNotice(null);
      setHistory(['Internet']);
    };

    useImperativeHandle(ref, () => ({
      goBack,
      goHome,
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = `http://fr.wikipedia.org/wiki/${encodeURIComponent(currentSlug.replace(/\s+/g, '_'))}`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://fr.wikipedia.org/', '20021015'),
        canGoBack: history.length > 1 || isEditing,
      });
    }, [isActive, currentSlug, history.length, isEditing, onNavChange]);

    const startEdit = () => {
      setDraftContent(
        currentArticle?.content ||
          `${currentSlug} est une ébauche à compléter sur Wikipédia 2002.\n\nVous pouvez utiliser la syntaxe [[Internet]] pour créer des liens internes.`
      );
      setIsEditing(true);
      setNotice(null);
    };

    const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      const now = new Date();
      const dateStr = `${now.getDate()} octobre 2002`;
      setArticles((prev) => ({
        ...prev,
        [currentSlug]: {
          slug: currentSlug,
          title: currentArticle?.title || currentSlug,
          lastModified: `${dateStr} (modifié localement)`,
          content: draftContent.trim() || 'Article vide.',
        },
      }));
      setIsEditing(false);
      setNotice('Modifications enregistrées dans votre Wikipédia 2002 local.');
    };

    const handleResetArticle = () => {
      if (INITIAL_WIKI_ARTICLES[currentSlug]) {
        setArticles((prev) => ({
          ...prev,
          [currentSlug]: INITIAL_WIKI_ARTICLES[currentSlug],
        }));
        setIsEditing(false);
        setNotice('Article réinitialisé à sa version originale de 2002.');
      }
    };

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      const q = searchInput.trim();
      if (!q) return;
      const found = Object.keys(articles).find(
        (slug) => slug.toLowerCase().includes(q.toLowerCase())
      );
      openSlug(found || q);
      setSearchInput('');
    };

    // Rendu du texte wiki avec liens bleus (existants) et liens rouges (à créer)
    const renderWikiParagraph = (paragraph: string, pIdx: number) => {
      const parts = paragraph.split(/(\[\[[^\]]+\]\])/g);
      return (
        <p key={pIdx} className="mb-[10px] leading-[1.6]">
          {parts.map((part, idx) => {
            const match = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
            if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
            const targetSlug = match[1].trim();
            const label = (match[2] || targetSlug).trim();
            const exists = Boolean(articles[targetSlug]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => openSlug(targetSlug)}
                title={exists ? targetSlug : `${targetSlug} (page inexistante — cliquer pour créer)`}
                className={`cursor-pointer border-0 bg-transparent p-0 underline ${
                  exists ? 'text-[#0000CC] hover:text-[#000080]' : 'text-[#BA0000] hover:text-[#800000]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </p>
      );
    };

    const totalArticles = 2418 + Math.max(0, Object.keys(articles).length - WIKI_ORDER.length);

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-white px-[6px] py-[8px] font-retro-serif text-[#000000]">
        <div className="mx-auto max-w-[900px] border border-[#CCCCCC] bg-white">
          {/* En-tête ultra-dépouillé Wikipédia 2002 */}
          <header className="border-b border-[#AAAAAA] bg-[#F8F9FA] px-[10px] py-[8px]">
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <div className="flex items-center gap-[10px]">
                <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true" className="shrink-0">
                  <circle cx="21" cy="21" r="19" fill="#E8E8E8" stroke="#555555" strokeWidth="1.5" />
                  <ellipse cx="21" cy="21" rx="10" ry="19" fill="none" stroke="#888888" strokeWidth="1" />
                  <line x1="2" y1="21" x2="40" y2="21" stroke="#888888" strokeWidth="1" />
                  <text x="10" y="28" fill="#111111" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="22">
                    W
                  </text>
                </svg>
                <div>
                  <div className="text-[20px] font-bold tracking-wide">WIKIPÉDIA</div>
                  <div className="font-retro-sans text-[11px] text-[#333333]">
                    Vous êtes sur l’encyclopédie libre — <strong>{totalArticles.toLocaleString('fr-FR')} articles</strong> en français (2002)
                  </div>
                </div>
              </div>

              <form onSubmit={handleSearch} className="flex items-center gap-[4px] font-retro-sans">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Consulter un article..."
                  aria-label="Rechercher sur Wikipédia 2002"
                  className="win98-inset min-h-[34px] w-[160px] bg-white px-[6px] text-[12px]"
                />
                <button type="submit" className="win98-btn min-h-[34px] cursor-pointer px-[8px] text-[12px]">
                  Consulter
                </button>
              </form>
            </div>
          </header>

          {/* Corps : Barre latérale liens bleus + Article */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Sidebar 2002 */}
            <aside className="border-b border-[#CCCCCC] bg-[#F5F5F5] p-[10px] font-retro-sans text-[12px] md:col-span-3 md:border-r md:border-b-0">
              <div className="font-bold text-[#333333] mb-[6px]">Navigation</div>
              <ul className="flex flex-wrap gap-x-[12px] gap-y-[4px] md:block md:space-y-[4px]">
                {WIKI_ORDER.map((slug) => (
                  <li key={slug}>
                    <button
                      type="button"
                      onClick={() => openSlug(slug)}
                      className={`cursor-pointer border-0 bg-transparent p-0 text-left underline ${
                        currentSlug === slug ? 'font-bold text-[#000000]' : 'text-[#0000CC]'
                      }`}
                    >
                      {slug}
                    </button>
                  </li>
                ))}
              </ul>
              <hr className="my-[10px] border-[#CCCCCC]" />
              <div className="text-[11px] text-[#444444]">
                <div><span className="text-[#0000CC] underline">Lien bleu</span> : article existant</div>
                <div className="mt-[2px]"><span className="text-[#BA0000] underline">Lien rouge</span> : page à créer</div>
              </div>
            </aside>

            {/* Zone article / édition */}
            <article className="p-[12px] md:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#AAAAAA] pb-[6px]">
                <h1 className="text-[24px] font-normal text-[#000000]">{currentSlug}</h1>
                <div className="flex flex-wrap items-center gap-[6px] font-retro-sans">
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={startEdit}
                      className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[12px] font-bold text-[#000000]"
                    >
                      ✎ Modifier cette page
                    </button>
                  )}
                  {INITIAL_WIKI_ARTICLES[currentSlug] && (
                    <button
                      type="button"
                      onClick={handleResetArticle}
                      className="win98-btn min-h-[36px] cursor-pointer px-[8px] text-[11px] text-[#000000]"
                    >
                      ↺ Réinitialiser l’article
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-[4px] font-retro-sans text-[11px] italic text-[#555555]">
                Un article de Wikipédia, l’encyclopédie libre (GNU FDL).
              </div>

              {notice && (
                <div className="mt-[8px] border border-[#007700] bg-[#EEFFEE] px-[8px] py-[5px] font-retro-sans text-[12px] font-bold text-[#005500]">
                  ✓ {notice}
                </div>
              )}

              {/* MODE ÉDITION WIKI */}
              {isEditing ? (
                <form onSubmit={handleSaveEdit} className="mt-[10px] space-y-[8px] font-retro-sans">
                  <div className="border border-[#CC9900] bg-[#FFFFEE] p-[8px] text-[12px]">
                    <strong>Modification de « {currentSlug} » :</strong> utilisez <code>[[Nom article]]</code> pour insérer des liens internes bleus ou rouges.
                  </div>
                  <textarea
                    rows={9}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    aria-label={`Contenu wiki de ${currentSlug}`}
                    className="win98-inset w-full bg-white p-[8px] font-retro-mono text-[13px] leading-[1.5]"
                  />
                  <div className="flex flex-wrap items-center gap-[8px]">
                    <button
                      type="submit"
                      className="win98-btn min-h-[40px] cursor-pointer px-[14px] text-[13px] font-bold"
                    >
                      Sauvegarder
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="win98-btn min-h-[40px] cursor-pointer px-[12px] text-[12px]"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : currentArticle ? (
                /* LECTURE D'UN ARTICLE EXISTANT */
                <div className="mt-[12px] text-[15px]">
                  {currentArticle.content.split('\n\n').map((para, i) => renderWikiParagraph(para, i))}

                  <div className="mt-[16px] border-t border-[#CCCCCC] pt-[6px] font-retro-sans text-[11px] text-[#555555]">
                    Dernière modification de cette page : {currentArticle.lastModified}.
                  </div>
                </div>
              ) : (
                /* PAGE INEXISTANTE (LIEN ROUGE) */
                <div className="mt-[12px] space-y-[10px] border border-[#CC6666] bg-[#FFF5F5] p-[12px] font-retro-sans text-[13px]">
                  <p>
                    <strong>Wikipédia ne possède pas encore d’article avec ce nom exact (« {currentSlug} »).</strong>
                  </p>
                  <p>
                    En 2002, tout visiteur peut contribuer à enrichir l’encyclopédie libre ! Cliquez sur le bouton ci-dessous pour créer cet article localement.
                  </p>
                  <button
                    type="button"
                    onClick={startEdit}
                    className="win98-btn min-h-[40px] cursor-pointer px-[12px] text-[12px] font-bold"
                  >
                    ✚ Créer l’article « {currentSlug} »
                  </button>
                </div>
              )}
            </article>
          </div>
        </div>
      </div>
    );
  }
);

Wikipedia2002Module.displayName = 'Wikipedia2002Module';
