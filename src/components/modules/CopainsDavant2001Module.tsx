import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  COPAINS_CITIES,
  COPAINS_SCHOOLS,
  CopainsMemory,
  CopainsSchool,
  INITIAL_COPAINS_MEMORIES,
} from '../../data/copainsData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, filterCopainsSchools } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface CopainsModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const COPAINS_STORAGE_KEY = 'retroweb_copains_memories_v1';

const RetroClassPhoto: React.FC<{
  school: CopainsSchool;
  selectedHotspotNum: number | null;
  onSelectHotspot: (num: number) => void;
}> = ({ school, selectedHotspotNum, onSelectHotspot }) => {
  const palettes = {
    sepia: { sky: '#D9C8A9', wall: '#BFA782', bench: '#6E5539', text: '#4A3621' },
    warm: { sky: '#DFC7A7', wall: '#C7A97E', bench: '#785838', text: '#4F351C' },
    vintage: { sky: '#CFC4B0', wall: '#B4A58C', bench: '#5E5142', text: '#3A3127' },
    cool: { sky: '#C2CED8', wall: '#9FB0BF', bench: '#4E5D6B', text: '#24313D' },
  };
  const pal = palettes[school.photoTone];

  return (
    <div className="relative w-full overflow-hidden border-2 border-[#336699] bg-[#E8DEC8]">
      <svg viewBox="0 0 600 300" className="block h-auto w-full" aria-label={`Photo de classe ${school.name} ${school.year}`}>
        {/* Décor cour d'école rétro */}
        <rect width="600" height="300" fill={pal.sky} />
        <rect x="0" y="75" width="600" height="175" fill={pal.wall} />
        {/* Fenêtres bâtiment scolaire */}
        {[30, 120, 210, 300, 390, 480].map((x) => (
          <g key={x}>
            <rect x={x} y="92" width="62" height="58" fill="#EFE7D6" stroke={pal.text} strokeWidth="2" />
            <line x1={x + 31} y1="92" x2={x + 31} y2="150" stroke={pal.text} strokeWidth="1.5" />
            <line x1={x} y1="121" x2={x + 62} y2="121" stroke={pal.text} strokeWidth="1.5" />
          </g>
        ))}
        {/* Sol + Banc en bois */}
        <rect x="0" y="242" width="600" height="58" fill="#8C7A62" />
        <rect x="70" y="210" width="460" height="14" fill={pal.bench} stroke="#2B1F14" strokeWidth="1.5" />

        {/* Silhouettes élèves correspondant aux hotspots */}
        {school.hotspots.map((hs, i) => {
          const cx = (hs.xPercent / 100) * 600;
          const cy = (hs.yPercent / 100) * 300;
          const shirtPalette = ['#4A5D7A', '#7A4A4A', '#4A6E56', '#7A6B4A', '#5E4A7A', '#3B596A'];
          const shirt = shirtPalette[i % shirtPalette.length];
          return (
            <g key={hs.number}>
              <circle cx={cx} cy={cy} r="20" fill="#E8CFAF" stroke="#3B2B1C" strokeWidth="1.5" />
              <path
                d={`M${cx - 20},${cy - 4} Q${cx},${cy - 28} ${cx + 20},${cy - 4} Z`}
                fill={i % 2 === 0 ? '#4A3423' : '#735334'}
              />
              <circle cx={cx - 6} cy={cy - 1} r="2" fill="#2A1E15" />
              <circle cx={cx + 6} cy={cy - 1} r="2" fill="#2A1E15" />
              <path d={`M${cx - 6},${cy + 8} Q${cx},${cy + 13} ${cx + 6},${cy + 8}`} fill="none" stroke="#3B2B1C" strokeWidth="1.5" />
              <path
                d={`M${cx - 28},${cy + 62} C${cx - 26},${cy + 24} ${cx + 26},${cy + 24} ${cx + 28},${cy + 62} Z`}
                fill={shirt}
                stroke="#2B1F14"
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        {/* Pancarte de classe en bas */}
        <rect x="215" y="255" width="170" height="30" fill="#FFFDF5" stroke="#333333" strokeWidth="2" />
        <text x="300" y="275" textAnchor="middle" fill="#222222" fontSize="13" fontWeight="bold" fontFamily="monospace">
          {school.classLabel} — {school.year}
        </text>
      </svg>

      {/* Hotspots numérotés cliquables par-dessus la photo */}
      {school.hotspots.map((hs) => {
        const active = selectedHotspotNum === hs.number;
        return (
          <button
            key={hs.number}
            type="button"
            onClick={() => onSelectHotspot(hs.number)}
            aria-label={`Élève numéro ${hs.number} : ${hs.name}`}
            style={{
              left: `${Math.min(94, hs.xPercent + 4)}%`,
              top: `${Math.max(10, hs.yPercent - 9)}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full border-2 font-retro-sans text-[11px] font-bold shadow sm:h-[32px] sm:w-[32px] sm:text-[12px] ${
              active
                ? 'border-white bg-[#FF6600] text-white scale-110'
                : 'border-[#003366] bg-[#FFFF00] text-[#003366] hover:bg-[#FF9933] hover:text-white'
            }`}
          >
            {hs.number}
          </button>
        );
      })}
    </div>
  );
};

export const CopainsDavant2001Module = forwardRef<RetroModuleHandle, CopainsModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [cityFilter, setCityFilter] = useState<string>('ALL');
    const [yearFilter, setYearFilter] = useState<string>('ALL');
    const [query, setQuery] = useState<string>('');
    const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
    const [selectedHotspotNum, setSelectedHotspotNum] = useState<number | null>(1);

    const [memories, setMemories] = useState<CopainsMemory[]>(() => {
      try {
        const raw = localStorage.getItem(COPAINS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
      return INITIAL_COPAINS_MEMORIES;
    });

    const [memAuthor, setMemAuthor] = useState('');
    const [memSeat, setMemSeat] = useState('');
    const [memText, setMemText] = useState('');
    const [memSavedNotice, setMemSavedNotice] = useState<string | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem(COPAINS_STORAGE_KEY, JSON.stringify(memories));
      } catch {
        // ignore
      }
    }, [memories]);

    const selectedSchool = COPAINS_SCHOOLS.find((s) => s.id === selectedSchoolId) || null;
    const filteredSchools = filterCopainsSchools(COPAINS_SCHOOLS, cityFilter, yearFilter, query);

    const goBack = () => {
      setSelectedSchoolId(null);
      setMemSavedNotice(null);
    };

    const goHome = () => {
      setSelectedSchoolId(null);
      setCityFilter('ALL');
      setYearFilter('ALL');
      setQuery('');
      setMemSavedNotice(null);
    };

    useImperativeHandle(ref, () => ({
      goBack,
      goHome,
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = selectedSchool
        ? `http://copainsdavant.linternaute.com/etablissement/${selectedSchool.id}/`
        : 'http://copainsdavant.linternaute.com/';
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://copainsdavant.linternaute.com/', '20011120'),
        canGoBack: Boolean(selectedSchool),
      });
    }, [isActive, selectedSchool, onNavChange]);

    const handleOpenSchool = (school: CopainsSchool) => {
      setSelectedSchoolId(school.id);
      setSelectedHotspotNum(school.hotspots[0]?.number ?? 1);
      setMemSavedNotice(null);
    };

    const handleAddMemory = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedSchool || !memText.trim()) return;
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/2001`;
      const created: CopainsMemory = {
        id: `mem-${Date.now()}`,
        schoolId: selectedSchool.id,
        author: memAuthor.trim() || 'Ancien Élève',
        seatNote: memSeat.trim() || 'Sur cette photo de classe',
        text: memText.trim(),
        date: dateStr,
      };
      setMemories((prev) => [created, ...prev]);
      setMemText('');
      setMemSavedNotice('Votre souvenir et votre présence sur la photo ont été enregistrés !');
    };

    const activeHotspot =
      selectedSchool?.hotspots.find((h) => h.number === selectedHotspotNum) ||
      selectedSchool?.hotspots[0] ||
      null;

    const schoolMemories = selectedSchool
      ? memories.filter((m) => m.schoolId === selectedSchool.id)
      : [];

    const years = Array.from({ length: 13 }, (_, idx) => String(1990 + idx));

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#EEF4F9] px-[6px] py-[10px] font-retro-sans text-[#111111]">
        <div className="mx-auto max-w-[840px] border border-[#336699] bg-white">
          {/* En-tête Copains d'avant 2001 (#336699 + orange doux) */}
          <header className="border-b-4 border-[#FF9933] bg-[#336699] px-[12px] py-[10px] text-white">
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <button
                type="button"
                onClick={goHome}
                className="cursor-pointer border-0 bg-transparent p-0 text-left"
              >
                <div className="text-[22px] font-bold tracking-tight">
                  copains <span className="text-[#FFCC66]">d’avant</span>
                </div>
                <div className="text-[11px] text-[#DCE8F5]">
                  Retrouvez vos anciens camarades de classe (1990–2002)
                </div>
              </button>
              <div className="border border-white/40 bg-[#244D75] px-[8px] py-[4px] text-[11px]">
                <strong>142 850</strong> anciens élèves inscrits en 2001
              </div>
            </div>
          </header>

          {/* VUE LISTE & RECHERCHE D'ÉTABLISSEMENTS */}
          {!selectedSchool && (
            <div className="p-[12px] space-y-[14px]">
              {/* Moteur de recherche par ville et année */}
              <div className="border border-[#99BBD9] bg-[#F5F9FD] p-[10px] space-y-[8px]">
                <div className="text-[13px] font-bold text-[#336699]">
                  🔍 Rechercher un établissement scolaire (école, collège, lycée)
                </div>
                <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-3">
                  <div>
                    <label htmlFor="copains-city" className="block text-[11px] font-bold text-[#333333]">
                      Ville :
                    </label>
                    <select
                      id="copains-city"
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="win98-inset mt-[2px] min-h-[38px] w-full bg-white px-[6px] text-[13px]"
                    >
                      <option value="ALL">Toutes les villes</option>
                      {COPAINS_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="copains-year" className="block text-[11px] font-bold text-[#333333]">
                      Année scolaire :
                    </label>
                    <select
                      id="copains-year"
                      value={yearFilter}
                      onChange={(e) => setYearFilter(e.target.value)}
                      className="win98-inset mt-[2px] min-h-[38px] w-full bg-white px-[6px] text-[13px]"
                    >
                      <option value="ALL">1990 à 2002</option>
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="copains-query" className="block text-[11px] font-bold text-[#333333]">
                      Nom d’établissement :
                    </label>
                    <input
                      id="copains-query"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Ex: Verlaine, Éluard, Joffre..."
                      className="win98-inset mt-[2px] min-h-[38px] w-full bg-white px-[8px] text-[13px]"
                    />
                  </div>
                </div>
              </div>

              {/* 4 fiches d'établissements avec photos de classe */}
              <div>
                <div className="mb-[8px] flex items-center justify-between border-b border-[#CCCCCC] pb-[4px] text-[12px] font-bold text-[#336699]">
                  <span>📸 Photos de classe disponibles ({filteredSchools.length})</span>
                  {(cityFilter !== 'ALL' || yearFilter !== 'ALL' || query) && (
                    <button
                      type="button"
                      onClick={goHome}
                      className="cursor-pointer border-0 bg-transparent text-[#FF6600] underline"
                    >
                      Réinitialiser les filtres
                    </button>
                  )}
                </div>

                {filteredSchools.length === 0 ? (
                  <div className="border border-[#FF9933] bg-[#FFF8EE] p-[12px] text-[13px]">
                    Aucune photo de classe ne correspond à ce filtre. Essayez <strong>Lille (1997)</strong>,{' '}
                    <strong>Roncq (1995)</strong>, <strong>Montpellier (1999)</strong> ou <strong>Lyon (1993)</strong>.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2">
                    {filteredSchools.map((school) => (
                      <div key={school.id} className="border border-[#99BBD9] bg-[#FAFBFD] p-[10px] flex flex-col justify-between gap-[8px]">
                        <div>
                          <div className="flex items-center justify-between gap-[6px]">
                            <span className="bg-[#FF9933] px-[6px] py-[1px] text-[11px] font-bold text-white">
                              {school.city} ({school.year})
                            </span>
                            <span className="text-[11px] text-[#555555]">{school.department}</span>
                          </div>
                          <h2 className="mt-[6px] text-[16px] font-bold text-[#336699]">{school.name}</h2>
                          <div className="text-[12px] text-[#333333]">
                            Classe : <strong>{school.classLabel}</strong> • {school.teacher}
                          </div>
                          <div className="mt-[4px] text-[11px] text-[#555555]">
                            {school.hotspots.length} camarades identifiés sur la photo
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenSchool(school)}
                          className="win98-btn min-h-[40px] w-full cursor-pointer text-[12px] font-bold text-[#003366]"
                        >
                          📷 Voir la photo de classe &amp; identifier les élèves →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VUE FICHE PHOTO DE CLASSE + HOTSPOTS + SOUVENIRS */}
          {selectedSchool && (
            <div className="p-[12px] space-y-[14px]">
              <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#CCCCCC] pb-[8px]">
                <div>
                  <h2 className="text-[18px] font-bold text-[#336699]">
                    {selectedSchool.name} — {selectedSchool.city} ({selectedSchool.year})
                  </h2>
                  <div className="text-[12px] text-[#444444]">
                    Photo de classe <strong>{selectedSchool.classLabel}</strong> • Professeur : {selectedSchool.teacher}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={goBack}
                  className="win98-btn min-h-[38px] cursor-pointer px-[12px] text-[12px] font-bold"
                >
                  ← Toutes les écoles
                </button>
              </div>

              <div className="border border-[#FF9933] bg-[#FFF8EE] px-[10px] py-[6px] text-[12px]">
                👆 <strong>Astuce :</strong> Cliquez sur les pastilles numérotées (1 à {selectedSchool.hotspots.length}) directement sur la photo pour découvrir la fiche de chaque ancien élève !
              </div>

              {/* Photo de classe sépia interactive */}
              <RetroClassPhoto
                school={selectedSchool}
                selectedHotspotNum={selectedHotspotNum}
                onSelectHotspot={(num) => setSelectedHotspotNum(num)}
              />

              {/* Fiche de l'élève sélectionné */}
              {activeHotspot && (
                <div className="border-2 border-[#336699] bg-[#F2F7FC] p-[10px]">
                  <div className="flex flex-wrap items-center justify-between gap-[6px]">
                    <div className="text-[15px] font-bold text-[#336699]">
                      #{activeHotspot.number} — {activeHotspot.name} — {activeHotspot.classLabel} — {activeHotspot.year}
                    </div>
                    <span className="bg-[#FF9933] px-[6px] py-[2px] text-[11px] font-bold text-white">
                      Camarade retrouvé
                    </span>
                  </div>
                  <p className="mt-[6px] text-[13px] text-[#222222]">
                    <strong>Souvenir de classe :</strong> {activeHotspot.bio}
                  </p>
                  <p className="mt-[4px] text-[12px] text-[#004466]">
                    <strong>En 2001 :</strong> {activeHotspot.job2001}
                  </p>
                </div>
              )}

              {/* Formulaire "Je suis sur cette photo / Laisser un souvenir" */}
              <div className="border border-[#99BBD9] bg-[#FAFBFD] p-[10px] space-y-[8px]">
                <h3 className="text-[14px] font-bold text-[#336699]">
                  ✍️ Je suis sur cette photo / Laisser un souvenir
                </h3>
                {memSavedNotice && (
                  <div className="border border-[#007733] bg-[#E8FFF0] px-[8px] py-[5px] text-[12px] font-bold text-[#005522]">
                    ✓ {memSavedNotice}
                  </div>
                )}
                <form onSubmit={handleAddMemory} className="space-y-[6px]">
                  <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-2">
                    <input
                      type="text"
                      value={memAuthor}
                      onChange={(e) => setMemAuthor(e.target.value)}
                      placeholder="Votre prénom et nom (ex: Marc D.)"
                      className="win98-inset min-h-[38px] bg-white px-[8px] text-[13px]"
                    />
                    <input
                      type="text"
                      value={memSeat}
                      onChange={(e) => setMemSeat(e.target.value)}
                      placeholder="Votre place (ex: 2ème rang, pull rouge)"
                      className="win98-inset min-h-[38px] bg-white px-[8px] text-[13px]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={memText}
                    onChange={(e) => setMemText(e.target.value)}
                    placeholder="Laissez un souvenir à vos anciens camarades..."
                    required
                    className="win98-inset w-full bg-white p-[8px] text-[13px]"
                  />
                  <button
                    type="submit"
                    className="win98-btn min-h-[40px] cursor-pointer px-[14px] text-[12px] font-bold text-[#003366]"
                  >
                    Publier mon souvenir
                  </button>
                </form>

                {/* Souvenirs enregistrés */}
                <div className="mt-[8px] space-y-[6px] border-t border-[#CCCCCC] pt-[8px]">
                  <div className="text-[12px] font-bold text-[#336699]">
                    Souvenirs de la classe ({schoolMemories.length}) :
                  </div>
                  {schoolMemories.length === 0 ? (
                    <div className="text-[12px] italic text-[#666666]">
                      Aucun souvenir laissé pour cette photo pour le moment.
                    </div>
                  ) : (
                    schoolMemories.map((m) => (
                      <div key={m.id} className="border border-[#D0DFEC] bg-white p-[8px] text-[12.5px]">
                        <div className="flex flex-wrap items-center justify-between gap-[4px] text-[11px]">
                          <strong className="text-[#336699]">
                            {m.author} <span className="font-normal text-[#666666]">({m.seatNote})</span>
                          </strong>
                          <span className="text-[#666666]">{m.date}</span>
                        </div>
                        <p className="mt-[4px]">{m.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

CopainsDavant2001Module.displayName = 'CopainsDavant2001Module';
