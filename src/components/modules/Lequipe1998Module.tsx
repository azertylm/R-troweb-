import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  D1_98_99_TABLE,
  FRANCE_98_RATINGS,
  MONDIAL_98_BRACKET,
  NBA_98_FINALS,
} from '../../data/lequipeData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface LequipeModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type LequipeTab = 'mondial98' | 'd1' | 'nba98';

export const Lequipe1998Module = forwardRef<RetroModuleHandle, LequipeModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [tab, setTab] = useState<LequipeTab>('mondial98');

    useImperativeHandle(ref, () => ({
      goBack: () => setTab('mondial98'),
      goHome: () => setTab('mondial98'),
    }));

    useEffect(() => {
      if (!isActive) return;
      const slug = tab === 'mondial98' ? 'cm98/france-bresil.html' : tab === 'd1' ? 'football/d1/' : 'basket/nba98/';
      const url = `http://www.lequipe.fr/${slug}`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.lequipe.fr/', '19980713'),
        canGoBack: tab !== 'mondial98',
      });
    }, [isActive, tab, onNavChange]);

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#ECECEC] px-[6px] py-[8px] font-retro-sans text-[#111111]">
        <div className="mx-auto max-w-[900px] border border-[#111111] bg-white">
          {/* Bandeau rouge culte #E30613 L'ÉQUIPE */}
          <header className="bg-[#E30613] px-[12px] py-[10px] text-white border-b-2 border-[#111111]">
            <div className="flex flex-wrap items-baseline justify-between gap-[8px]">
              <div className="flex items-baseline gap-[10px]">
                <h1 className="text-[32px] font-black italic tracking-tighter leading-none">
                  L’ÉQUIPE
                </h1>
                <span className="border border-white/60 bg-black/25 px-[6px] py-[2px] text-[10px] font-bold uppercase tracking-wider">
                  ÉDITION SPÉCIALE • LUNDI 13 JUILLET 1998
                </span>
              </div>
              <div className="font-retro-mono text-[11px] font-bold text-[#FFEEAA]">
                POUR L’ÉTERNITÉ ★
              </div>
            </div>
          </header>

          {/* Barre d'onglets sportifs */}
          <nav aria-label="Rubriques L'Équipe 1998" className="flex flex-wrap items-center gap-[4px] border-b border-[#111111] bg-[#1E1E1E] px-[8px] py-[6px]">
            {(
              [
                { id: 'mondial98', label: '★ Coupe du Monde 98 (France 3-0 Brésil)' },
                { id: 'd1', label: '⚽ Division 1 (1998-99)' },
                { id: 'nba98', label: '🏀 NBA 1998 (Bulls / Jazz)' },
              ] as { id: LequipeTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[38px] cursor-pointer border px-[10px] text-[12px] font-bold ${
                  tab === t.id
                    ? 'border-white bg-[#E30613] text-white'
                    : 'border-[#555555] bg-[#333333] text-[#E0E0E0] hover:bg-[#444444]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {/* ONGLET 1 : SPÉCIAL COUPE DU MONDE 98 */}
          {tab === 'mondial98' && (
            <div className="p-[12px] space-y-[14px]">
              {/* Une historique */}
              <section className="border-2 border-[#111111] bg-[#FAFAFA] p-[12px]">
                <div className="inline-block bg-[#E30613] px-[8px] py-[2px] text-[11px] font-bold uppercase text-white">
                  FINALE AU STADE DE FRANCE — SAINT-DENIS
                </div>
                <h2 className="mt-[6px] font-retro-serif text-[22px] font-black uppercase leading-[1.15] text-[#111111] sm:text-[28px]">
                  12 juillet 1998 : CHAMPIONS DU MONDE ! France 3 - 0 Brésil
                </h2>
                <p className="mt-[8px] font-retro-serif text-[14px] leading-[1.55] text-[#222222]">
                  Les Bleus d’Aimé Jacquet réalisent l’exploit absolu devant 80 000 spectateurs en fusion et plus d’un million de Français sur les Champs-Élysées. Portée par un doublé de la tête de <strong>Zinédine Zidane</strong> (27e, 45e+1) et un ultime chef-d’œuvre d’<strong>Emmanuel Petit</strong> (90e+3), l’équipe de France décroche sa première étoile mondiale face au tenant du titre brésilien.
                </p>

                {/* Feuille de match */}
                <div className="mt-[10px] grid grid-cols-1 gap-[8px] border-t border-[#CCCCCC] pt-[8px] text-[12px] sm:grid-cols-2">
                  <div className="border border-[#CCCCCC] bg-white p-[8px]">
                    <div className="font-bold uppercase text-[#003399]">🇫🇷 FRANCE (3)</div>
                    <div className="mt-[4px]">
                      <strong>Buts :</strong> Zidane (27e, 45e+1), Petit (90e+3).
                    </div>
                    <div className="mt-[4px] text-[11.5px] text-[#333333]">
                      <strong>XI :</strong> Barthez — Thuram, Leboeuf, Desailly (exp. 68e), Lizarazu — Deschamps (cap.), Karembeu (Boghossian 57e), Petit — Zidane, Djorkaeff (Vieira 74e) — Guivarc’h (Dugarry 66e).
                    </div>
                  </div>
                  <div className="border border-[#CCCCCC] bg-white p-[8px]">
                    <div className="font-bold uppercase text-[#006600]">🇧🇷 BRÉSIL (0)</div>
                    <div className="mt-[4px]">
                      <strong>Sélectionneur :</strong> Mário Zagallo • <strong>Arbitre :</strong> Saïd Belqola.
                    </div>
                    <div className="mt-[4px] text-[11.5px] text-[#333333]">
                      <strong>XI :</strong> Taffarel — Cafu, Aldair, Júnior Baiano, Roberto Carlos — César Sampaio, Dunga (cap.), Rivaldo, Leonardo — Bebeto, Ronaldo.
                    </div>
                  </div>
                </div>
              </section>

              {/* Notes des joueurs + Tableau final */}
              <div className="grid grid-cols-1 gap-[12px] md:grid-cols-12">
                <section className="md:col-span-7 border border-[#111111]">
                  <div className="bg-[#111111] px-[10px] py-[5px] text-[12px] font-bold uppercase text-white">
                    Les Notes de L’Équipe — Les Héros de 98
                  </div>
                  <div className="divide-y divide-[#DDDDDD]">
                    {FRANCE_98_RATINGS.map((p) => (
                      <div key={p.name} className="flex items-start justify-between gap-[8px] p-[8px] text-[12px]">
                        <div className="min-w-0">
                          <div className="font-bold text-[#111111]">
                            {p.name} <span className="font-normal text-[#555555]">({p.role})</span>
                          </div>
                          <p className="mt-[2px] text-[11.5px] text-[#333333]">{p.comment}</p>
                        </div>
                        <span className="shrink-0 border border-[#111111] bg-[#E30613] px-[7px] py-[2px] font-retro-mono text-[12px] font-bold text-white">
                          {p.note}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="md:col-span-5 space-y-[10px]">
                  <div className="border border-[#111111]">
                    <div className="bg-[#E30613] px-[10px] py-[5px] text-[12px] font-bold uppercase text-white">
                      Tableau Final — France 98
                    </div>
                    <div className="p-[10px] space-y-[8px] text-[12px]">
                      <div>
                        <div className="font-bold uppercase text-[#555555] text-[11px]">Quarts de finale</div>
                        <ul className="mt-[3px] space-y-[2px]">
                          {MONDIAL_98_BRACKET.quarts.map((m) => (
                            <li key={m} className="border-b border-dotted border-[#CCCCCC] pb-[2px]">{m}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-bold uppercase text-[#555555] text-[11px]">Demi-finales</div>
                        <ul className="mt-[3px] space-y-[2px]">
                          {MONDIAL_98_BRACKET.demies.map((m) => (
                            <li key={m} className="border-b border-dotted border-[#CCCCCC] pb-[2px] font-bold">{m}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="border-2 border-[#E30613] bg-[#FFF5F5] p-[8px] font-bold text-[#111111]">
                        🏆 FINALE : {MONDIAL_98_BRACKET.finale}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ONGLET 2 : DIVISION 1 (1998-99) */}
          {tab === 'd1' && (
            <div className="p-[12px] space-y-[10px]">
              <h2 className="border-b-2 border-[#E30613] pb-[4px] text-[18px] font-black uppercase">
                Championnat de France — Division 1 (Saison 1998-1999)
              </h2>
              <p className="text-[13px] text-[#333333]">
                Un duel haletant jusqu’à la dernière journée entre les Girondins de Bordeaux de Sylvain Wiltord et l’Olympique de Marseille de Robert Pirès !
              </p>
              <div className="overflow-x-auto border border-[#111111]">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="bg-[#111111] text-white">
                      <th className="p-[6px]">Pos.</th>
                      <th className="p-[6px]">Club</th>
                      <th className="p-[6px]">Pts</th>
                      <th className="p-[6px]">J</th>
                      <th className="p-[6px]">Joueurs phares</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDDDDD]">
                    {D1_98_99_TABLE.map((row) => (
                      <tr key={row.club} className={row.pos === 1 ? 'bg-[#FFF5CC] font-bold' : 'bg-white'}>
                        <td className="p-[6px] font-retro-mono font-bold">{row.pos}</td>
                        <td className="p-[6px] font-bold">{row.club}</td>
                        <td className="p-[6px] font-retro-mono font-bold text-[#E30613]">{row.pts}</td>
                        <td className="p-[6px] font-retro-mono">{row.j}</td>
                        <td className="p-[6px] text-[#333333]">{row.star}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ONGLET 3 : NBA 1998 */}
          {tab === 'nba98' && (
            <div className="p-[12px] space-y-[10px]">
              <div className="border-2 border-[#111111] bg-[#FAFAFA] p-[10px]">
                <div className="inline-block bg-[#E30613] px-[6px] py-[2px] text-[10px] font-bold uppercase text-white">
                  NBA FINALS • JUIN 1998
                </div>
                <h2 className="mt-[4px] font-retro-serif text-[20px] font-black uppercase">
                  Michael Jordan tire sa révérence sur un 6e titre : Bulls 4 - 2 Jazz !
                </h2>
                <p className="mt-[6px] text-[13px] text-[#222222]">
                  À Salt Lake City lors du Match 6 (14 juin 1998), Michael Jordan signe « The Last Shot » à 5,2 secondes du buzzer après une interception légendaire sur Karl Malone. Deuxième triplé consécutif (1996, 1997, 1998) pour Chicago, Phil Jackson et Scottie Pippen.
                </p>
              </div>

              <div className="space-y-[6px]">
                {NBA_98_FINALS.map((g) => (
                  <div key={g.game} className="border border-[#CCCCCC] bg-white p-[8px] text-[12.5px]">
                    <div className="flex flex-wrap items-center justify-between gap-[4px]">
                      <strong className="text-[#E30613]">{g.game}</strong>
                      <span className="font-retro-mono font-bold text-[#111111]">{g.score}</span>
                    </div>
                    <p className="mt-[2px] text-[12px] text-[#333333]">{g.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Lequipe1998Module.displayName = 'Lequipe1998Module';
