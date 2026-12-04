import React, { useEffect, useImperativeHandle, useState } from 'react';
import { SKYBLOG_FRIENDS, SKYBLOG_INITIAL_ARTICLES } from '../../data/skyblogData';
import { RetroNavigationState, SkyblogArticle } from '../../types/retro';
import { RetroModuleHandle } from './Google1998Module';

interface SkyblogModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const SkyblogIllustration: React.FC<{ kind: SkyblogArticle['illustration']; color: string }> = ({ kind, color }) => (
  <svg
    viewBox="0 0 360 130"
    className="w-full max-w-[360px] border-2 bg-[#111111]"
    style={{ borderColor: color }}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="360" height="130" fill="#0B0B14" />
    {kind === 'potes' && (
      <>
        <rect x="0" y="92" width="360" height="38" fill="#1E293B" />
        <circle cx="80" cy="54" r="16" fill="#FF0099" />
        <rect x="64" y="72" width="32" height="32" fill="#FF0099" />
        <circle cx="180" cy="48" r="18" fill="#00FF00" />
        <rect x="162" y="68" width="36" height="36" fill="#00FF00" />
        <circle cx="280" cy="54" r="16" fill="#00CCFF" />
        <rect x="264" y="72" width="32" height="32" fill="#00CCFF" />
        <text x="12" y="24" fill="#FFFF00" fontFamily="Verdana, sans-serif" fontWeight="bold" fontSize="13">
          ★ BESTAHS 2004 — PARC &amp; SKATE ★
        </text>
      </>
    )}
    {kind === 'musique' && (
      <>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <rect
            key={i}
            x={25 + i * 28}
            y={95 - ((i * 23) % 60)}
            width="18"
            height={((i * 23) % 60) + 18}
            fill={i % 2 === 0 ? '#00FF00' : '#00CCFF'}
          />
        ))}
        <text x="16" y="24" fill="#00FF00" fontFamily="Courier New, monospace" fontWeight="bold" fontSize="14">
          ♫ WINAMP PLAYLIST 128 KBPS ♫
        </text>
      </>
    )}
    {kind === 'poeme' && (
      <>
        {[24, 68, 120, 190, 245, 310, 340].map((x, idx) => (
          <text key={idx} x={x} y={30 + (idx % 3) * 28} fill="#FFFF00" fontSize="18">
            ★
          </text>
        ))}
        <text x="26" y="96" fill="#00CCFF" fontFamily="Comic Sans MS, Verdana, sans-serif" fontWeight="bold" fontSize="15">
          ~* Les vrais amis sont des étoiles *~
        </text>
      </>
    )}
    {kind === 'profil' && (
      <>
        <rect x="24" y="24" width="84" height="84" fill="#222233" stroke="#FFFF00" strokeWidth="2" />
        <circle cx="66" cy="54" r="16" fill="#FFFF00" />
        <rect x="46" y="74" width="40" height="28" fill="#FF0099" />
        <text x="126" y="54" fill="#FFFF00" fontFamily="Verdana, sans-serif" fontWeight="bold" fontSize="16">
          x-t0n-bl0g-2004-x
        </text>
        <text x="126" y="80" fill="#00FF00" fontFamily="Courier New, monospace" fontSize="13">
          1 VISITE = 1 COM !!
        </text>
      </>
    )}
    {kind === 'custom' && (
      <>
        <rect x="12" y="12" width="336" height="106" fill="#141422" stroke={color} strokeWidth="2" />
        <text x="34" y="62" fill={color} fontFamily="Comic Sans MS, Verdana, sans-serif" fontWeight="bold" fontSize="18">
          ★ NOUVEL ARTICLE SKYBLOG ★
        </text>
        <text x="34" y="92" fill="#FFFFFF" fontFamily="Verdana, sans-serif" fontSize="13">
          Lâche tes coms en bas !!
        </text>
      </>
    )}
  </svg>
);

export const SkyblogModule = React.forwardRef<RetroModuleHandle, SkyblogModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [articles, setArticles] = useState<SkyblogArticle[]>(() => {
      try {
        const saved = localStorage.getItem('retroweb_skyblog_articles');
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
      return SKYBLOG_INITIAL_ARTICLES;
    });

    const [visits, setVisits] = useState<number>(() => {
      try {
        const saved = Number(localStorage.getItem('retroweb_skyblog_visits'));
        return saved ? saved + 1 : 4829;
      } catch {
        return 4829;
      }
    });

    const [openComArticleId, setOpenComArticleId] = useState<string | null>('sb-1');
    const [comAuthor, setComAuthor] = useState('');
    const [comText, setComText] = useState('');
    const [showNewForm, setShowNewForm] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newColor, setNewColor] = useState<SkyblogArticle['accentColor']>('#FF0099');
    const [newBody, setNewBody] = useState('');
    const [bannerMsg, setBannerMsg] = useState<string | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_skyblog_articles', JSON.stringify(articles));
        localStorage.setItem('retroweb_skyblog_visits', String(visits));
      } catch {
        // ignore
      }
    }, [articles, visits]);

    const goBack = () => {
      if (showNewForm) {
        setShowNewForm(false);
      }
    };

    const goHome = () => {
      setShowNewForm(false);
      setBannerMsg(null);
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (isActive) {
        onNavChange({
          url: showNewForm
            ? 'http://x-t0n-bl0g-2004-x.skyblog.com/admin/nouvel-article.html'
            : 'http://x-t0n-bl0g-2004-x.skyblog.com/',
          waybackUrl: 'https://web.archive.org/web/20040615/http://www.skyblog.com/',
          canGoBack: showNewForm,
        });
      }
    }, [isActive, showNewForm, onNavChange]);

    const handleAddComment = (e: React.FormEvent, articleId: string) => {
      e.preventDefault();
      if (!comText.trim()) return;
      const authorClean = comAuthor.trim() || 'visiteur-2004';
      setArticles((prev) =>
        prev.map((art) =>
          art.id === articleId
            ? {
                ...art,
                comments: [
                  ...art.comments,
                  {
                    id: `com-${Date.now()}`,
                    author: authorClean,
                    date: "Aujourd'hui",
                    text: comText.trim(),
                  },
                ],
              }
            : art
        )
      );
      setComText('');
      setBannerMsg(`Ton commentaire signé « ${authorClean} » a bien été lâché !`);
    };

    const handlePublishArticle = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTitle.trim() || !newBody.trim()) return;
      const created: SkyblogArticle = {
        id: `sb-${Date.now()}`,
        title: newTitle.trim(),
        date: "Publié aujourd'hui — Édition 2004",
        accentColor: newColor,
        illustration: 'custom',
        body: newBody.trim(),
        baseCommentsCount: 0,
        comments: [],
      };
      setArticles((prev) => [created, ...prev]);
      setNewTitle('');
      setNewBody('');
      setShowNewForm(false);
      setOpenComArticleId(created.id);
      setVisits((v) => v + 1);
      setBannerMsg('Nouvel article publié sur ton Skyblog !!');
    };

    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#000000] px-[6px] py-[10px] font-skyblog text-[#FFFFFF] sm:px-[14px]">
        <div className="mx-auto max-w-[980px]">
          {/* Barre Skyrock / Skyblog haut de page */}
          <div className="mb-[10px] flex flex-wrap items-center justify-between gap-[8px] border-2 border-[#0066FF] bg-[#111111] px-[12px] py-[8px]">
            <div className="flex items-center gap-[8px]">
              <span className="inline-flex h-[32px] w-[32px] items-center justify-center border-2 border-[#FF0099] bg-[#000000] font-retro-verdana text-[22px] font-black text-[#FFFF00]">
                S
              </span>
              <div>
                <div className="text-[17px] font-bold text-[#FF0099]">x-t0n-bl0g-2004-x.skyblog.com</div>
                <div className="text-[11px] text-[#00FF00]">★ Bienvenue sur mon Skyblog officiel — Lâche tes coms !! ★</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="min-h-[44px] cursor-pointer border-2 border-[#00FF00] bg-[#003300] px-[12px] py-[6px] text-[13px] font-bold text-[#00FF00] hover:bg-[#004D00]"
            >
              {showNewForm ? '✕ Fermer le formulaire' : '✎ Publier un nouvel article'}
            </button>
          </div>

          {bannerMsg && (
            <div
              role="status"
              className="mb-[10px] border border-[#00FF00] bg-[#002200] px-[12px] py-[8px] text-[13px] font-bold text-[#00FF00]"
            >
              ★ {bannerMsg}
            </div>
          )}

          {/* Formulaire "Publier un nouvel article" */}
          {showNewForm && (
            <form
              onSubmit={handlePublishArticle}
              className="mb-[12px] space-y-[10px] border-2 border-[#FF0099] bg-[#161622] p-[12px]"
            >
              <h2 className="text-[16px] font-bold text-[#FF0099]">★ Publier un nouvel article sur mon Skyblog</h2>
              <div>
                <label htmlFor="sb-new-title" className="mb-[3px] block text-[13px] font-bold text-[#FFFF00]">
                  Titre de l’article :
                </label>
                <input
                  id="sb-new-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="ex. ★ Ma nouvelle coupe de cheveux trop stylée ★"
                  className="w-full border border-[#0066FF] bg-[#000000] px-[10px] py-[8px] text-[14px] text-white"
                />
              </div>

              <div>
                <span className="mb-[4px] block text-[13px] font-bold text-[#FFFF00]">Couleur fluo du titre :</span>
                <div className="flex flex-wrap gap-[6px]">
                  {(
                    [
                      { hex: '#FF0099', label: 'Rose fluo' },
                      { hex: '#00FF00', label: 'Vert fluo' },
                      { hex: '#00CCFF', label: 'Bleu électrique' },
                      { hex: '#FFFF00', label: 'Jaune Sky' },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setNewColor(c.hex)}
                      className={`min-h-[38px] cursor-pointer border-2 px-[10px] py-[4px] text-[12px] font-bold ${
                        newColor === c.hex ? 'bg-[#222233]' : 'bg-[#000000]'
                      }`}
                      style={{ borderColor: c.hex, color: c.hex }}
                    >
                      {newColor === c.hex ? '✓ ' : ''}
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="sb-new-body" className="mb-[3px] block text-[13px] font-bold text-[#FFFF00]">
                  Texte de ton article :
                </label>
                <textarea
                  id="sb-new-body"
                  required
                  rows={4}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Raconte ta journée, tes potes ou ta musique du moment..."
                  className="w-full border border-[#0066FF] bg-[#000000] p-[10px] text-[14px] text-white"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] cursor-pointer border-2 border-[#FF0099] bg-[#FF0099] px-[16px] py-[8px] text-[14px] font-bold text-black hover:bg-[#FF33AD]"
              >
                Publier l’article !
              </button>
            </form>
          )}

          {/* Layout 2 colonnes : Profil à gauche (empilé en haut sur mobile) + Articles à droite */}
          <div className="grid grid-cols-1 gap-[12px] md:grid-cols-[240px_1fr]">
            {/* Colonne Profil */}
            <aside className="space-y-[10px]">
              <div className="border-2 border-[#0066FF] bg-[#141420] p-[10px]">
                <div className="mb-[6px] border-b border-[#0066FF] pb-[4px] text-[14px] font-bold text-[#FF0099]">
                  Profil du blogueur
                </div>
                <div className="mb-[8px] flex items-center gap-[8px]">
                  <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border-2 border-[#00FF00] bg-[#000000] text-[22px] font-black text-[#FFFF00]">
                    x_x
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-bold text-[#00FF00]">x-t0n-bl0g-2004-x</div>
                    <div className="text-[11px] text-[#CCCCCC]">Créé le 03/05/2004</div>
                    <div className="text-[11px] text-[#00CCFF]">France • 16 ans</div>
                  </div>
                </div>
                <div className="border border-[#333344] bg-[#000000] p-[6px] text-center font-retro-mono text-[12px]">
                  <div className="text-[#CCCCCC]">Compteur de visites :</div>
                  <div className="mt-[2px] text-[17px] font-bold tracking-widest text-[#00FF00] tabular-nums">
                    {String(visits).padStart(6, '0')}
                  </div>
                </div>
              </div>

              <div className="border-2 border-[#0066FF] bg-[#141420] p-[10px]">
                <div className="mb-[6px] border-b border-[#0066FF] pb-[4px] text-[13px] font-bold text-[#FFFF00]">
                  ★ Mes Amis Préférés
                </div>
                <ul className="space-y-[4px] text-[12px]">
                  {SKYBLOG_FRIENDS.map((f) => (
                    <li key={f.name} className="flex items-center justify-between border-b border-[#222233] pb-[3px]">
                      <span className="text-[#00CCFF]">♥ {f.name}</span>
                      <span className="text-[10px] text-[#00FF00]">[online]</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-2 border-[#333344] bg-[#111111] p-[10px] text-[12px] text-[#CCCCCC]">
                <div className="mb-[4px] font-bold text-[#FF0099]">Liens cultes 2004 :</div>
                <div>• Skyrock FM 96.0</div>
                <div>• Radio Libre Difool</div>
                <div>• Top 100 Skyblogs</div>
              </div>
            </aside>

            {/* Liste des articles */}
            <div className="space-y-[14px]">
              {articles.map((article) => {
                const totalComs = article.baseCommentsCount + article.comments.length;
                const isComOpen = openComArticleId === article.id;

                return (
                  <article
                    key={article.id}
                    className="border-2 border-[#0066FF] bg-[#14141F] p-[12px]"
                  >
                    <h3
                      className="border-b border-[#333355] pb-[6px] text-[17px] font-bold"
                      style={{ color: article.accentColor }}
                    >
                      {article.title}
                    </h3>
                    <div className="mt-[4px] mb-[10px] text-[11px] text-[#94A3B8]">Posté le {article.date}</div>

                    <div className="mb-[10px]">
                      <SkyblogIllustration kind={article.illustration} color={article.accentColor} />
                    </div>

                    <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#FFFFFF]">
                      {article.body}
                    </p>

                    {/* Barre de commentaires */}
                    <div className="mt-[12px] flex flex-wrap items-center justify-between gap-[8px] border-t border-[#333355] pt-[8px]">
                      <span className="text-[12.5px] font-bold text-[#00FF00]">
                        {totalComs} commentaires
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenComArticleId(isComOpen ? null : article.id)}
                        className="min-h-[42px] cursor-pointer border-2 border-[#FF0099] bg-[#26001A] px-[12px] py-[5px] text-[13px] font-bold text-[#FF0099] hover:bg-[#40002B]"
                      >
                        💬 Lâche tes coms ! ({totalComs})
                      </button>
                    </div>

                    {/* Zone commentaires + formulaire */}
                    {isComOpen && (
                      <div className="mt-[10px] border border-[#333355] bg-[#090910] p-[10px]">
                        <div className="mb-[8px] space-y-[6px]">
                          {article.comments.length === 0 ? (
                            <p className="text-[12.5px] text-[#94A3B8]">
                              Sois le premier à lâcher un com sur cet article !!
                            </p>
                          ) : (
                            article.comments.map((c) => (
                              <div key={c.id} className="border-b border-[#222233] pb-[5px] text-[13px]">
                                <span className="font-bold text-[#00CCFF]">{c.author}</span>{' '}
                                <span className="text-[11px] text-[#94A3B8]">({c.date}) :</span>
                                <div className="mt-[2px] text-[#FFFFFF]">{c.text}</div>
                              </div>
                            ))
                          )}
                        </div>

                        <form onSubmit={(e) => handleAddComment(e, article.id)} className="space-y-[6px]">
                          <input
                            type="text"
                            value={comAuthor}
                            onChange={(e) => setComAuthor(e.target.value)}
                            placeholder="Ton pseudo ou ton Skyblog (optionnel)"
                            aria-label="Ton pseudo pour le commentaire"
                            className="w-full border border-[#444466] bg-[#000000] px-[8px] py-[6px] text-[14px] text-white"
                          />
                          <div className="flex flex-col gap-[6px] sm:flex-row">
                            <input
                              type="text"
                              required
                              value={comText}
                              onChange={(e) => setComText(e.target.value)}
                              placeholder="Écris ton com ici (ex. Trop stylé ton blog !!)..."
                              aria-label="Ton commentaire Skyblog"
                              className="min-h-[44px] flex-1 border border-[#FF0099] bg-[#000000] px-[8px] py-[6px] text-[14px] text-white"
                            />
                            <button
                              type="submit"
                              className="min-h-[44px] cursor-pointer border-2 border-[#00FF00] bg-[#003300] px-[14px] py-[6px] text-[13px] font-bold text-[#00FF00]"
                            >
                              Valider le com !
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

SkyblogModule.displayName = 'SkyblogModule';
