import React, { useEffect, useImperativeHandle, useState } from 'react';
import { RETRO_PAGES } from '../../data/retroPages';
import { BabelDirection, RetroNavigationState, RetroPage } from '../../types/retro';
import { buildWaybackUrl, searchRetroSites, translateBabelFish } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';
import { RetroModuleHandle } from './Google1998Module';

interface AltaVista1998ModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type AltaVistaView =
  | { type: 'home' }
  | { type: 'results'; query: string; lang: string }
  | { type: 'babelfish' }
  | { type: 'page'; slug: string };

const BABEL_PRESETS: { label: string; text: string; dir: BabelDirection }[] = [
  { label: '« Mon modem 56k rame » (FR → EN)', text: 'Mon modem 56k rame', dir: 'fr-en' },
  { label: '« Ne décroche pas le téléphone » (FR → EN)', text: 'Ne décroche pas le téléphone', dir: 'fr-en' },
  { label: '« C’est de la balle » (FR → EN)', text: "C'est de la balle", dir: 'fr-en' },
  { label: '« All your base are belong to us » (EN → FR)', text: 'All your base are belong to us', dir: 'en-fr' },
  { label: '« Je surfe sur Internet » (FR → ES)', text: 'Je surfe sur Internet', dir: 'fr-es' },
  { label: '« Mon modem 56k rame » (FR → DE)', text: 'Mon modem 56k rame', dir: 'fr-de' },
];

const BabelFishLogo: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" aria-hidden="true" className="shrink-0">
    <rect x="0" y="0" width="46" height="32" fill="#003366" stroke="#6699CC" strokeWidth="1.5" />
    {/* Poisson jaune Babel Fish */}
    <polygon points="8,16 2,9 2,23" fill="#FFCC00" />
    <ellipse cx="24" cy="16" rx="14" ry="9" fill="#FFCC00" stroke="#996600" strokeWidth="1.5" />
    <circle cx="31" cy="14" r="2.2" fill="#000000" />
    <circle cx="31.5" cy="13.5" r="0.7" fill="#FFFFFF" />
    <path d="M18,10 Q23,16 18,22" fill="none" stroke="#CC8800" strokeWidth="1.5" />
  </svg>
);

export const AltaVista1998Module = React.forwardRef<RetroModuleHandle, AltaVista1998ModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [history, setHistory] = useState<AltaVistaView[]>([{ type: 'home' }]);
    const [queryInput, setQueryInput] = useState('');
    const [searchLang, setSearchLang] = useState('fr');
    const [babelInput, setBabelInput] = useState('Mon modem 56k rame');
    const [babelDir, setBabelDir] = useState<BabelDirection>('fr-en');
    const [babelOutput, setBabelOutput] = useState(() => translateBabelFish('Mon modem 56k rame', 'fr-en'));

    const currentView = history[history.length - 1];

    const pushView = (v: AltaVistaView) => setHistory((prev) => [...prev, v]);
    const goBack = () => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    const goHome = () => setHistory([{ type: 'home' }]);

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      const canGoBack = history.length > 1;
      if (currentView.type === 'home') {
        onNavChange({
          url: 'http://www.altavista.com/',
          waybackUrl: 'https://web.archive.org/web/19981205/http://www.altavista.com/',
          canGoBack,
        });
      } else if (currentView.type === 'babelfish') {
        onNavChange({
          url: 'http://babelfish.altavista.com/translate.dyn',
          waybackUrl: 'https://web.archive.org/web/19990427/http://babelfish.altavista.com/',
          canGoBack,
        });
      } else if (currentView.type === 'results') {
        const qEnc = encodeURIComponent(currentView.query).replace(/%20/g, '+');
        onNavChange({
          url: `http://www.altavista.com/cgi-bin/query?pg=q&kl=${currentView.lang}&q=${qEnc}`,
          waybackUrl: `https://web.archive.org/web/19981205/http://www.altavista.com/`,
          canGoBack,
        });
      } else {
        const found = RETRO_PAGES.find((p) => p.slug === currentView.slug);
        onNavChange({
          url: found ? found.url : 'http://www.altavista.com/',
          waybackUrl: found ? found.waybackUrl : buildWaybackUrl('http://www.altavista.com/', '19981205'),
          canGoBack,
        });
      }
    }, [isActive, history, currentView, onNavChange]);

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      const cleaned = queryInput.trim() || 'Wanadoo';
      setQueryInput(cleaned);
      pushView({ type: 'results', query: cleaned, lang: searchLang });
    };

    const handleTranslate = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setBabelOutput(translateBabelFish(babelInput, babelDir));
    };

    if (currentView.type === 'page') {
      const page = RETRO_PAGES.find((p) => p.slug === currentView.slug) || RETRO_PAGES[0];
      return (
        <div className="min-h-[calc(100vh-150px)] bg-[#E6EBF0] px-[8px] py-[8px] dark:bg-slate-950">
          <RetroPageViewer
            page={page}
            onNavigateSlug={(slug) => pushView({ type: 'page', slug })}
            onBackToOrigin={goBack}
            originLabel="AltaVista 1998"
          />
        </div>
      );
    }

    const HeaderBanner = (
      <div className="mb-[14px] flex flex-wrap items-center justify-between gap-[10px] border-b-2 border-[#003366] bg-[#EEF3F8] p-[10px]">
        <button
          type="button"
          onClick={goHome}
          className="flex cursor-pointer items-center gap-[8px] bg-transparent p-0 text-left"
        >
          <svg width="42" height="32" viewBox="0 0 42 32" aria-hidden="true">
            <rect x="0" y="0" width="42" height="19" fill="#6FA4D8" />
            <polygon points="0,21 14,6 25,21" fill="#004488" />
            <polygon points="16,21 29,4 42,21" fill="#002255" />
            <polygon points="11,9 14,6 17,9" fill="#FFFFFF" />
            <polygon points="26,7 29,4 32,7" fill="#FFFFFF" />
            <rect x="0" y="21" width="42" height="11" fill="#003366" />
          </svg>
          <div>
            <div className="font-retro-sans text-[24px] leading-none font-bold tracking-tight text-[#003366]">
              Alta<span className="text-[#0066AA]">Vista</span>
              <span className="ml-[5px] text-[11px] font-normal text-[#556677]">Digital 1998</span>
            </div>
            <div className="text-[11px] text-[#445566]">You know what you’re looking for.</div>
          </div>
        </button>

        <div className="flex flex-wrap gap-[6px]">
          <button
            type="button"
            onClick={goHome}
            className="win98-btn min-h-[40px] px-[10px] text-[12.5px] font-bold text-[#003366]"
          >
            Recherche Web
          </button>
          <button
            type="button"
            onClick={() => pushView({ type: 'babelfish' })}
            className="win98-btn flex min-h-[40px] items-center gap-[6px] bg-[#FFF8CC] px-[10px] text-[12.5px] font-bold text-[#003366]"
          >
            <span>🐟</span>
            <span>Traducteur Babel Fish</span>
          </button>
        </div>
      </div>
    );

    if (currentView.type === 'babelfish') {
      return (
        <div className="min-h-[calc(100vh-150px)] bg-[#FFFFFF] px-[10px] py-[12px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          <div className="mx-auto max-w-[860px]">
            {HeaderBanner}

            <div className="border-2 border-[#003366] bg-[#F4F7FA] p-[12px] text-[#000000]">
              <div className="mb-[10px] flex flex-wrap items-center gap-[10px] border-b border-[#AABBCC] pb-[8px]">
                <BabelFishLogo />
                <div>
                  <h2 className="font-retro-verdana text-[17px] font-bold text-[#003366]">
                    AltaVista Babel Fish Translation (SYSTRAN 1999)
                  </h2>
                  <p className="text-[12px] text-[#445566]">
                    Traduction automatique instantanée — fidèle aux traductions littérales un peu bancales de 1999 !
                  </p>
                </div>
              </div>

              <form onSubmit={handleTranslate} className="space-y-[10px]">
                <div>
                  <label htmlFor="babel-text" className="mb-[4px] block text-[13px] font-bold text-[#003366]">
                    Texte à traduire :
                  </label>
                  <textarea
                    id="babel-text"
                    rows={3}
                    value={babelInput}
                    onChange={(e) => setBabelInput(e.target.value)}
                    className="win98-inset w-full bg-white p-[8px] text-[14px] text-[#000000]"
                    placeholder="Saisissez une phrase..."
                  />
                </div>

                <div className="flex flex-col gap-[8px] sm:flex-row sm:items-center">
                  <label htmlFor="babel-dir" className="text-[13px] font-bold text-[#003366]">
                    Traduire de :
                  </label>
                  <select
                    id="babel-dir"
                    value={babelDir}
                    onChange={(e) => {
                      const nextDir = e.target.value as BabelDirection;
                      setBabelDir(nextDir);
                      setBabelOutput(translateBabelFish(babelInput, nextDir));
                    }}
                    className="win98-inset min-h-[42px] bg-white px-[8px] py-[6px] text-[14px] text-[#000000]"
                  >
                    <option value="fr-en">Français vers Anglais</option>
                    <option value="en-fr">Anglais vers Français</option>
                    <option value="fr-es">Français vers Espagnol</option>
                    <option value="es-fr">Espagnol vers Français</option>
                    <option value="fr-de">Français vers Allemand</option>
                    <option value="de-fr">Allemand vers Français</option>
                  </select>
                  <button
                    type="submit"
                    className="win98-btn min-h-[44px] px-[16px] py-[6px] text-[13px] font-bold text-[#003366]"
                  >
                    Traduire avec Babel Fish
                  </button>
                </div>
              </form>

              {/* Résultat de la traduction */}
              <div className="mt-[12px] border border-[#003366] bg-[#FFFFE6] p-[12px]">
                <div className="mb-[4px] font-retro-verdana text-[12px] font-bold uppercase text-[#003366]">
                  Résultat Babel Fish (1999) :
                </div>
                <div data-testid="babelfish-result" className="font-retro-mono text-[15px] font-bold text-[#000000]">
                  {babelOutput || 'Entrez une phrase puis cliquez sur « Traduire avec Babel Fish ».'}
                </div>
              </div>

              {/* Phrases cultes de démonstration */}
              <div className="mt-[12px]">
                <div className="mb-[6px] text-[12px] font-bold text-[#003366]">
                  Phrases cultes de démonstration 1999 (cliquez pour tester) :
                </div>
                <div className="flex flex-wrap gap-[6px]">
                  {BABEL_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setBabelInput(preset.text);
                        setBabelDir(preset.dir);
                        setBabelOutput(translateBabelFish(preset.text, preset.dir));
                      }}
                      className="win98-btn min-h-[36px] px-[8px] py-[4px] text-[12px] text-[#003366]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (currentView.type === 'results') {
      const matches: RetroPage[] = searchRetroSites(currentView.query, RETRO_PAGES);
      const waybackQueryUrl = `https://web.archive.org/web/*/${encodeURIComponent(currentView.query)}`;

      return (
        <div className="min-h-[calc(100vh-150px)] bg-[#FFFFFF] px-[10px] py-[12px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          <div className="mx-auto max-w-[860px]">
            {HeaderBanner}

            <form
              onSubmit={handleSearch}
              className="mb-[12px] flex flex-col gap-[6px] border border-[#99B2CC] bg-[#E8EFF6] p-[10px] text-[#000000] sm:flex-row"
            >
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                aria-label="Recherche AltaVista 1998"
                className="win98-inset min-h-[42px] flex-1 bg-white px-[8px] text-[14px]"
              />
              <select
                value={searchLang}
                onChange={(e) => setSearchLang(e.target.value)}
                aria-label="Langue de recherche AltaVista"
                className="win98-inset min-h-[42px] bg-white px-[6px] text-[13px]"
              >
                <option value="XX">Toutes langues</option>
                <option value="fr">Français</option>
                <option value="en">Anglais</option>
                <option value="de">Allemand</option>
                <option value="es">Espagnol</option>
              </select>
              <button type="submit" className="win98-btn min-h-[44px] px-[16px] text-[13px] font-bold text-[#003366]">
                Search
              </button>
            </form>

            <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[6px] border-y border-[#003366] bg-[#DDE7F2] px-[10px] py-[5px] text-[12.5px] text-[#000000]">
              <span>
                AltaVista a trouvé <strong>{matches.length}</strong> documents pour <strong>« {currentView.query} »</strong>
              </span>
              <a
                href={waybackQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="retro-link font-bold"
              >
                Rechercher sur web.archive.org ↗
              </a>
            </div>

            {matches.length > 0 ? (
              <ol className="list-decimal space-y-[14px] pl-[22px]">
                {matches.map((p) => (
                  <li key={p.slug}>
                    <div className="font-bold">
                      <button
                        type="button"
                        onClick={() => pushView({ type: 'page', slug: p.slug })}
                        className="retro-link text-left text-[15px] dark:text-blue-300"
                      >
                        {p.title}
                      </button>
                    </div>
                    <p className="mt-[2px] text-[13.5px] text-[#222222] dark:text-slate-300">{p.snippet}</p>
                    <div className="mt-[2px] flex flex-wrap gap-[10px] text-[12px]">
                      <span className="font-retro-mono text-[#006600] dark:text-emerald-400">
                        URL: {p.url} • {p.date}
                      </span>
                      <a
                        href={p.waybackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#003399] underline dark:text-indigo-300"
                      >
                        Wayback 1998 ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setBabelInput(p.title);
                          setBabelDir('fr-en');
                          setBabelOutput(translateBabelFish(p.title, 'fr-en'));
                          pushView({ type: 'babelfish' });
                        }}
                        className="text-[#003399] underline dark:text-indigo-300"
                      >
                        [Traduire]
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="border border-[#99B2CC] bg-[#FFFFE6] p-[14px] text-[14px] text-[#000000]">
                Aucun document exact dans l’index local 1998 pour « {currentView.query} ». Essayez{' '}
                <strong>Wanadoo</strong>, <strong>Winamp</strong>, <strong>FF7</strong> ou{' '}
                <a href={waybackQueryUrl} target="_blank" rel="noopener noreferrer" className="retro-link font-bold">
                  consultez web.archive.org ↗
                </a>
                .
              </div>
            )}
          </div>
        </div>
      );
    }

    // Accueil sobre blanc & bleu-gris AltaVista 1998
    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#FFFFFF] px-[10px] py-[14px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
        <div className="mx-auto max-w-[860px]">
          {HeaderBanner}

          {/* Formulaire de recherche AltaVista 1998 */}
          <form
            onSubmit={handleSearch}
            className="border-2 border-[#003366] bg-[#E8EFF6] p-[14px] text-[#000000]"
          >
            <div className="mb-[8px] flex flex-wrap items-center gap-[8px] text-[13px]">
              <label htmlFor="av-search-input" className="font-bold text-[#003366]">
                Rechercher sur le Web en :
              </label>
              <select
                id="av-lang-select"
                value={searchLang}
                onChange={(e) => setSearchLang(e.target.value)}
                className="win98-inset min-h-[36px] bg-white px-[6px] text-[13px]"
              >
                <option value="XX">Toutes les langues</option>
                <option value="fr">Français</option>
                <option value="en">Anglais</option>
                <option value="de">Allemand</option>
                <option value="es">Espagnol</option>
              </select>
            </div>

            <div className="flex flex-col gap-[8px] sm:flex-row">
              <input
                id="av-search-input"
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ex. +wanadoo +56k, Winamp, Matrix, Bug 2000..."
                className="win98-inset min-h-[44px] flex-1 bg-white px-[10px] py-[8px] text-[14px]"
              />
              <button
                type="submit"
                className="win98-btn min-h-[44px] px-[20px] py-[8px] text-[14px] font-bold text-[#003366]"
              >
                Search
              </button>
            </div>

            <div className="mt-[8px] flex flex-wrap gap-x-[12px] gap-y-[4px] text-[12px] text-[#334455]">
              <span>Astuce AltaVista 1998 : utilisez +mot pour exiger un terme.</span>
              <button
                type="button"
                onClick={() => {
                  setQueryInput('Wanadoo');
                  pushView({ type: 'results', query: 'Wanadoo', lang: searchLang });
                }}
                className="retro-link"
              >
                Tester « Wanadoo »
              </button>
              <button
                type="button"
                onClick={() => {
                  setQueryInput('Winamp');
                  pushView({ type: 'results', query: 'Winamp', lang: searchLang });
                }}
                className="retro-link"
              >
                Tester « Winamp »
              </button>
            </div>
          </form>

          {/* Encart direct Babel Fish */}
          <div className="mt-[14px] flex flex-col items-start justify-between gap-[10px] border-2 border-[#CC9900] bg-[#FFFFE6] p-[12px] text-[#000000] sm:flex-row sm:items-center">
            <div className="flex items-center gap-[10px]">
              <BabelFishLogo />
              <div>
                <div className="font-retro-verdana text-[15px] font-bold text-[#003366]">
                  Nouveau ! Traduisez le Web avec Babel Fish
                </div>
                <div className="text-[12.5px] text-[#333333]">
                  Français ↔ Anglais, Espagnol, Allemand — Traductions littérales typiques de 1998-1999.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushView({ type: 'babelfish' })}
              className="win98-btn min-h-[44px] shrink-0 px-[14px] text-[13px] font-bold text-[#003366]"
            >
              Ouvrir Babel Fish »
            </button>
          </div>

          {/* Index thématique rapide AltaVista */}
          <div className="mt-[14px] grid grid-cols-1 gap-[10px] text-[#000000] sm:grid-cols-2">
            <div className="border border-[#B0C4D8] bg-[#F5F8FB] p-[10px]">
              <h3 className="mb-[6px] border-b border-[#B0C4D8] pb-[4px] font-retro-verdana text-[13px] font-bold text-[#003366]">
                Catégories AltaVista France
              </h3>
              <div className="flex flex-wrap gap-x-[12px] gap-y-[6px] text-[13px]">
                {['Informatique', 'Jeux Vidéo', 'Musique', 'Cinéma', 'Sports', 'Pages Perso'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setQueryInput(cat);
                      pushView({ type: 'results', query: cat, lang: searchLang });
                    }}
                    className="retro-link"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-[#B0C4D8] bg-[#F5F8FB] p-[10px]">
              <h3 className="mb-[6px] border-b border-[#B0C4D8] pb-[4px] font-retro-verdana text-[13px] font-bold text-[#003366]">
                Index direct (140 millions de pages en 1998)
              </h3>
              <div className="flex flex-wrap gap-x-[10px] gap-y-[5px] text-[12.5px]">
                {RETRO_PAGES.slice(0, 8).map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => pushView({ type: 'page', slug: p.slug })}
                    className="retro-link"
                  >
                    {p.title.split(' — ')[0].split(' - ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

AltaVista1998Module.displayName = 'AltaVista1998Module';
