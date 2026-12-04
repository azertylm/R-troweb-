import React, { useEffect, useImperativeHandle, useState } from 'react';
import { RETRO_PAGES } from '../../data/retroPages';
import {
  VOILA_DIRECTORY,
  VOILA_HOROSCOPE,
  VOILA_TV_PROGRAM,
  VOILA_WEATHER_CITIES,
  VoilaCityWeather,
} from '../../data/voilaData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, searchRetroSites } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';
import { RetroModuleHandle } from './Google1998Module';

interface Voila1999ModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type VoilaView = { type: 'portal' } | { type: 'search'; query: string } | { type: 'page'; slug: string };

const PixelWeatherIcon: React.FC<{ condition: VoilaCityWeather['condition'] }> = ({ condition }) => (
  <svg width="42" height="42" viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges" className="shrink-0">
    <rect x="0" y="0" width="32" height="32" fill="#D9EEFF" stroke="#003399" strokeWidth="1.5" />
    {condition === 'sun' && (
      <>
        <rect x="11" y="11" width="10" height="10" fill="#FFCC00" stroke="#CC6600" strokeWidth="1" />
        <rect x="15" y="4" width="2" height="5" fill="#FF9900" />
        <rect x="15" y="23" width="2" height="5" fill="#FF9900" />
        <rect x="4" y="15" width="5" height="2" fill="#FF9900" />
        <rect x="23" y="15" width="5" height="2" fill="#FF9900" />
      </>
    )}
    {condition === 'cloud-sun' && (
      <>
        <rect x="16" y="6" width="8" height="8" fill="#FFCC00" />
        <rect x="6" y="15" width="16" height="8" fill="#FFFFFF" stroke="#667788" strokeWidth="1" />
        <rect x="10" y="12" width="10" height="5" fill="#FFFFFF" />
      </>
    )}
    {condition === 'cloud' && (
      <>
        <rect x="6" y="14" width="20" height="9" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
        <rect x="10" y="10" width="12" height="6" fill="#E2E8F0" />
      </>
    )}
    {condition === 'rain' && (
      <>
        <rect x="6" y="8" width="20" height="9" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
        <rect x="9" y="20" width="2" height="6" fill="#0066CC" />
        <rect x="15" y="21" width="2" height="6" fill="#0066CC" />
        <rect x="21" y="20" width="2" height="6" fill="#0066CC" />
      </>
    )}
  </svg>
);

export const Voila1999Module = React.forwardRef<RetroModuleHandle, Voila1999ModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [history, setHistory] = useState<VoilaView[]>([{ type: 'portal' }]);
    const [searchInput, setSearchInput] = useState('');
    const [selectedCity, setSelectedCity] = useState('Paris');
    const [selectedSignId, setSelectedSignId] = useState('belier');
    const [selectedTvIdx, setSelectedTvIdx] = useState<number>(0);

    const currentView = history[history.length - 1];
    const pushView = (v: VoilaView) => setHistory((prev) => [...prev, v]);
    const goBack = () => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    const goHome = () => setHistory([{ type: 'portal' }]);

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      const canGoBack = history.length > 1;
      if (currentView.type === 'portal') {
        onNavChange({
          url: 'http://www.voila.fr/',
          waybackUrl: 'https://web.archive.org/web/19991104/http://www.voila.fr/',
          canGoBack,
        });
      } else if (currentView.type === 'search') {
        onNavChange({
          url: `http://search.voila.fr/cgi-bin/voila?kw=${encodeURIComponent(currentView.query)}`,
          waybackUrl: 'https://web.archive.org/web/19991104/http://www.voila.fr/',
          canGoBack,
        });
      } else {
        const found = RETRO_PAGES.find((p) => p.slug === currentView.slug);
        onNavChange({
          url: found ? found.url : 'http://www.voila.fr/',
          waybackUrl: found ? found.waybackUrl : buildWaybackUrl('http://www.voila.fr/', '19991104'),
          canGoBack,
        });
      }
    }, [isActive, history, currentView, onNavChange]);

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      const q = searchInput.trim() || 'Météo';
      setSearchInput(q);
      pushView({ type: 'search', query: q });
    };

    if (currentView.type === 'page') {
      const page = RETRO_PAGES.find((p) => p.slug === currentView.slug) || RETRO_PAGES[0];
      return (
        <div className="min-h-[calc(100vh-150px)] bg-[#FFF5EB] px-[8px] py-[8px] dark:bg-slate-950">
          <RetroPageViewer
            page={page}
            onNavigateSlug={(slug) => pushView({ type: 'page', slug })}
            onBackToOrigin={goBack}
            originLabel="Voila.fr 1999"
          />
        </div>
      );
    }

    const weather = VOILA_WEATHER_CITIES.find((c) => c.city === selectedCity) || VOILA_WEATHER_CITIES[0];
    const horoscope = VOILA_HOROSCOPE.find((h) => h.id === selectedSignId) || VOILA_HOROSCOPE[0];

    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#F2F4F8] px-[6px] py-[10px] font-retro-sans text-[#000000] dark:bg-slate-900 sm:px-[14px]">
        <div className="mx-auto max-w-[980px] border-2 border-[#003399] bg-[#FFFFFF]">
          {/* Bannière Orange #FF6600 & Bleu #003399 France Télécom */}
          <div className="flex flex-wrap items-center justify-between gap-[8px] bg-[#003399] px-[12px] py-[8px] text-white">
            <button
              type="button"
              onClick={goHome}
              className="flex cursor-pointer items-center gap-[8px] bg-transparent p-0 text-left"
            >
              <span className="inline-flex h-[36px] w-[36px] items-center justify-center border-2 border-white bg-[#FF6600] font-retro-verdana text-[24px] font-black text-[#003399]">
                V
              </span>
              <div>
                <div className="font-retro-verdana text-[22px] leading-none font-black tracking-tight text-white">
                  voila<span className="text-[#FF9900]">.fr</span>
                </div>
                <div className="text-[11px] text-[#CCE0FF]">Le portail francophone de France Télécom (1999)</div>
              </div>
            </button>

            <div className="border border-[#FF9900] bg-[#FF6600] px-[8px] py-[3px] text-[11.5px] font-bold text-[#001A4D]">
              ★ Annuaire • Météo • Horoscope • Programme TV
            </div>
          </div>

          {/* Barre de recherche intégrée Voila */}
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-[6px] border-b-2 border-[#FF6600] bg-[#FFF2E5] p-[10px] sm:flex-row sm:items-center"
          >
            <label htmlFor="voila-search" className="shrink-0 font-retro-verdana text-[13px] font-bold text-[#003399]">
              Rechercher sur Voila :
            </label>
            <input
              id="voila-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ex. JeuxVideo, Météo, Zidane, Wanadoo..."
              className="win98-inset min-h-[42px] flex-1 bg-white px-[8px] text-[14px]"
            />
            <button
              type="submit"
              className="min-h-[44px] cursor-pointer border-2 border-[#003399] bg-[#FF6600] px-[16px] text-[13px] font-bold text-white hover:bg-[#E55B00]"
            >
              Voila !
            </button>
          </form>

          {currentView.type === 'search' ? (
            <div className="p-[12px]">
              <div className="mb-[10px] flex items-center justify-between border-b border-[#CCCCCC] pb-[6px]">
                <h2 className="font-retro-verdana text-[15px] font-bold text-[#003399]">
                  Résultats Voila.fr pour « {currentView.query} »
                </h2>
                <button type="button" onClick={goHome} className="win98-btn min-h-[38px] px-[10px] text-[12px]">
                  ← Retour au portail
                </button>
              </div>
              <div className="space-y-[10px]">
                {searchRetroSites(currentView.query, RETRO_PAGES).map((p) => (
                  <div key={p.slug} className="border-b border-[#EEEEEE] pb-[8px]">
                    <button
                      type="button"
                      onClick={() => pushView({ type: 'page', slug: p.slug })}
                      className="retro-link text-left text-[15px] font-bold"
                    >
                      {p.title}
                    </button>
                    <p className="text-[13px] text-[#333333]">{p.snippet}</p>
                    <div className="font-retro-mono text-[11px] text-[#006600]">{p.url}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* 4 Blocs interactifs du Portail Voila.fr 1999 */
            <div className="grid grid-cols-1 gap-[12px] p-[10px] md:grid-cols-2 sm:p-[14px]">
              {/* Bloc 1 : Annuaire thématique cliquable */}
              <section className="border border-[#003399] bg-[#FFFFFF]">
                <div className="bg-[#003399] px-[10px] py-[6px] font-retro-verdana text-[13px] font-bold text-white">
                  1. Annuaire thématique francophone
                </div>
                <div className="divide-y divide-[#E2E8F0] p-[10px]">
                  {VOILA_DIRECTORY.map((cat) => (
                    <div key={cat.id} className="py-[7px] first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-[6px]">
                        <span className="font-bold text-[#FF6600]">{cat.name}</span>
                        <span className="text-[11px] text-[#64748B]">{cat.count}</span>
                      </div>
                      <p className="mt-[2px] text-[12px] text-[#334155]">{cat.description}</p>
                      <div className="mt-[4px] flex flex-wrap gap-x-[10px] gap-y-[4px] text-[12.5px]">
                        {cat.links.map((lnk) => (
                          <button
                            key={lnk.slug}
                            type="button"
                            onClick={() => pushView({ type: 'page', slug: lnk.slug })}
                            className="retro-link"
                          >
                            {lnk.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Bloc 2 : Météo France 1999 */}
              <section className="border border-[#003399] bg-[#FFFFFF]">
                <div className="bg-[#FF6600] px-[10px] py-[6px] font-retro-verdana text-[13px] font-bold text-white">
                  2. Météo France 1999
                </div>
                <div className="p-[10px]">
                  <div className="mb-[8px] flex flex-wrap gap-[5px]">
                    {VOILA_WEATHER_CITIES.map((c) => (
                      <button
                        key={c.city}
                        type="button"
                        onClick={() => setSelectedCity(c.city)}
                        className={`min-h-[38px] cursor-pointer border px-[9px] py-[4px] text-[12.5px] font-bold ${
                          selectedCity === c.city
                            ? 'border-[#003399] bg-[#003399] text-white'
                            : 'border-[#CCCCCC] bg-[#F8FAFC] text-[#003399] hover:bg-[#FFF2E5]'
                        }`}
                      >
                        {c.city}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-[12px] border border-[#99B3CC] bg-[#F0F7FF] p-[10px]">
                    <PixelWeatherIcon condition={weather.condition} />
                    <div>
                      <div className="font-retro-verdana text-[16px] font-bold text-[#003399]">{weather.city}</div>
                      <div className="text-[14px] font-bold text-[#CC3300] tabular-nums">
                        Min {weather.tempMin}°C / Max {weather.tempMax}°C
                      </div>
                      <div className="text-[12.5px] text-[#222222]">{weather.summary}</div>
                      <div className="text-[11.5px] text-[#475569]">Vent : {weather.wind}</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Bloc 3 : Horoscope du jour (12 signes cliquables) */}
              <section className="border border-[#003399] bg-[#FFFFFF]">
                <div className="bg-[#003399] px-[10px] py-[6px] font-retro-verdana text-[13px] font-bold text-white">
                  3. Horoscope du jour (12 signes)
                </div>
                <div className="p-[10px]">
                  <div className="mb-[8px] grid grid-cols-3 gap-[4px] sm:grid-cols-4">
                    {VOILA_HOROSCOPE.map((sign) => (
                      <button
                        key={sign.id}
                        type="button"
                        onClick={() => setSelectedSignId(sign.id)}
                        className={`min-h-[36px] cursor-pointer border px-[4px] py-[3px] text-[11.5px] font-bold ${
                          selectedSignId === sign.id
                            ? 'border-[#FF6600] bg-[#FF6600] text-white'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#003399] hover:bg-[#EEF4FF]'
                        }`}
                      >
                        {sign.symbol} {sign.name}
                      </button>
                    ))}
                  </div>

                  <div className="border border-[#FFCC99] bg-[#FFF9F0] p-[10px] text-[13px]">
                    <div className="font-retro-verdana text-[14px] font-bold text-[#003399]">
                      {horoscope.symbol} {horoscope.name}{' '}
                      <span className="text-[11px] font-normal text-[#64748B]">({horoscope.dates})</span>
                    </div>
                    <ul className="mt-[6px] space-y-[4px] text-[12.5px]">
                      <li>
                        <strong>Amour :</strong> {horoscope.amour}
                      </li>
                      <li>
                        <strong>Travail :</strong> {horoscope.travail}
                      </li>
                      <li>
                        <strong>Chance :</strong> {horoscope.chance}
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Bloc 4 : Programme TV du soir (1999) */}
              <section className="border border-[#003399] bg-[#FFFFFF]">
                <div className="bg-[#FF6600] px-[10px] py-[6px] font-retro-verdana text-[13px] font-bold text-white">
                  4. Programme TV du soir (1999)
                </div>
                <div className="p-[10px]">
                  <div className="space-y-[5px]">
                    {VOILA_TV_PROGRAM.map((show, idx) => {
                      const active = selectedTvIdx === idx;
                      return (
                        <button
                          key={`${show.channel}-${show.time}`}
                          type="button"
                          onClick={() => setSelectedTvIdx(idx)}
                          className={`flex w-full cursor-pointer items-center gap-[8px] border p-[6px] text-left text-[12.5px] ${
                            active
                              ? 'border-[#003399] bg-[#EEF4FF]'
                              : 'border-[#E2E8F0] bg-white hover:bg-[#FFF8F0]'
                          }`}
                        >
                          <span
                            className="w-[62px] shrink-0 px-[4px] py-[2px] text-center text-[11px] font-bold text-white"
                            style={{ backgroundColor: show.channelBg }}
                          >
                            {show.channel}
                          </span>
                          <span className="w-[44px] shrink-0 font-retro-mono text-[11.5px] font-bold text-[#CC3300]">
                            {show.time}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-bold text-[#003399]">{show.title}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Fiche du programme sélectionné */}
                  <div className="mt-[8px] border border-[#99B3CC] bg-[#F8FAFC] p-[8px] text-[12.5px]">
                    <div className="font-bold text-[#003399]">
                      {VOILA_TV_PROGRAM[selectedTvIdx].channel} — {VOILA_TV_PROGRAM[selectedTvIdx].time} :{' '}
                      {VOILA_TV_PROGRAM[selectedTvIdx].title}
                    </div>
                    <div className="text-[11px] text-[#FF6600]">{VOILA_TV_PROGRAM[selectedTvIdx].genre}</div>
                    <p className="mt-[3px] text-[#222222]">{VOILA_TV_PROGRAM[selectedTvIdx].summary}</p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Voila1999Module.displayName = 'Voila1999Module';
