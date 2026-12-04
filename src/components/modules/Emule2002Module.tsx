import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  EMULE_CATALOG,
  EMULE_SERVERS,
  EmuleCatalogItem,
  EmuleTransfer,
  INITIAL_EMULE_TRANSFERS,
} from '../../data/emuleData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, filterRetroCatalog } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface EmuleModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type EmuleTab = 'serveurs' | 'transferts' | 'recherche' | 'partages';

const EMULE_STORAGE_KEY = 'retroweb_emule_state_v1';

/**
 * Barre de progression segmentée iconique d'eMule (bleu foncé = reçu, bleu clair = sources dispo, rouge = manquant).
 */
const EmuleSegmentedBar: React.FC<{ progress: number; status: EmuleTransfer['status'] }> = ({
  progress,
  status,
}) => {
  const segments = 20;
  const completedSegments = Math.round((progress / 100) * segments);

  return (
    <div
      className="flex h-[16px] w-full overflow-hidden border border-[#555555] bg-[#1E1E1E]"
      aria-label={`Progression ${progress}%`}
    >
      {Array.from({ length: segments }).map((_, idx) => {
        let color = '#CC0000'; // rouge = manquant
        if (idx < completedSegments) {
          color = '#003399'; // bleu foncé = téléchargé
        } else if (status === 'Terminé') {
          color = '#003399';
        } else if ((idx + completedSegments) % 3 !== 0) {
          color = '#66B2FF'; // bleu clair = disponible chez les sources
        }
        return (
          <div
            key={idx}
            className="h-full flex-1 border-r border-black/25 last:border-r-0"
            style={{ backgroundColor: color }}
          />
        );
      })}
    </div>
  );
};

export const Emule2002Module = forwardRef<RetroModuleHandle, EmuleModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [tab, setTab] = useState<EmuleTab>('recherche');
    const [connectedServerId, setConnectedServerId] = useState<string>('razorback');
    const [idMode, setIdMode] = useState<'High ID' | 'Low ID'>('High ID');

    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
    const [fakeAlert, setFakeAlert] = useState<string | null>(null);
    const [toastMsg, setToastMsg] = useState<string | null>(null);

    const [transfers, setTransfers] = useState<EmuleTransfer[]>(() => {
      try {
        const raw = localStorage.getItem(EMULE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.transfers) && parsed.transfers.length > 0) return parsed.transfers;
        }
      } catch {
        // ignore
      }
      return INITIAL_EMULE_TRANSFERS;
    });

    useEffect(() => {
      try {
        localStorage.setItem(EMULE_STORAGE_KEY, JSON.stringify({ transfers }));
      } catch {
        // ignore
      }
    }, [transfers]);

    // Progression réaliste eMule (active uniquement quand le module est visible)
    useEffect(() => {
      if (!isActive) return;
      const timer = window.setInterval(() => {
        setTransfers((prev) =>
          prev.map((tr) => {
            if (tr.status === 'Terminé') return tr;
            if (tr.status === 'En attente') {
              const nextQr = Math.max(0, tr.qr - (idMode === 'High ID' ? 140 : 65));
              if (nextQr === 0) {
                const speed = idMode === 'High ID' ? 18.4 : 8.9;
                return { ...tr, qr: 0, status: 'Téléchargement', speedKbs: speed };
              }
              return { ...tr, qr: nextQr };
            }
            // Téléchargement actif
            const step = idMode === 'High ID' ? 12 : 6;
            const nextProg = Math.min(100, tr.progress + step);
            const speedBase = idMode === 'High ID' ? 16.2 : 8.4;
            const jitter = Number((Math.sin(nextProg) * 3.8).toFixed(1));
            const speedKbs = Math.max(8.4, Math.min(24.1, Number((speedBase + Math.abs(jitter)).toFixed(1))));
            if (nextProg >= 100) {
              return { ...tr, progress: 100, speedKbs: 0, status: 'Terminé' };
            }
            return { ...tr, progress: nextProg, speedKbs };
          })
        );
      }, 1100);
      return () => window.clearInterval(timer);
    }, [isActive, idMode]);

    useImperativeHandle(ref, () => ({
      goBack: () => setTab('recherche'),
      goHome: () => setTab('recherche'),
    }));

    useEffect(() => {
      if (!isActive) return;
      const url = `ed2k://emule-project.net/${tab}/`;
      onNavChange({
        url,
        waybackUrl: buildWaybackUrl('http://www.emule-project.net/', '20021125'),
        canGoBack: tab !== 'recherche',
      });
    }, [isActive, tab, onNavChange]);

    const handleConnectServer = (serverId: string) => {
      const srv = EMULE_SERVERS.find((s) => s.id === serverId);
      if (!srv) return;
      setConnectedServerId(srv.id);
      setIdMode(srv.highIdCapable ? 'High ID' : 'Low ID');
      setToastMsg(`Connecté à ${srv.name} (${srv.highIdCapable ? 'High ID — port 4662 ouvert' : 'Low ID — pare-feu détecté'})`);
    };

    const handleQueueDownload = (item: EmuleCatalogItem) => {
      if (item.isFakeTrap) {
        setFakeAlert(
          item.fakeMessage ||
            `Alerte Faux Fichier ! ${item.name} était un fichier piège humoristique de 2002.`
        );
      }

      const already = transfers.some((t) => t.name === item.name);
      if (!already) {
        const newTransfer: EmuleTransfer = {
          id: `tr-${Date.now()}`,
          name: item.name,
          size: item.size,
          sources: item.sources,
          progress: 0,
          speedKbs: 0,
          qr: 412,
          status: 'En attente',
          isFakeTrap: item.isFakeTrap,
          fakeMessage: item.fakeMessage,
        };
        setTransfers((prev) => [newTransfer, ...prev]);
        setToastMsg(`« ${item.name} » ajouté aux Transferts (QR: 412)`);
      } else {
        setToastMsg(`« ${item.name} » est déjà dans vos Transferts.`);
      }
      setTab('transferts');
    };

    const handleRemoveTransfer = (id: string) => {
      setTransfers((prev) => prev.filter((t) => t.id !== id));
    };

    const activeServer = EMULE_SERVERS.find((s) => s.id === connectedServerId) || EMULE_SERVERS[0];
    const filteredCatalog = filterRetroCatalog(EMULE_CATALOG, searchQuery, categoryFilter);
    const completedFiles = transfers.filter((t) => t.status === 'Terminé');
    const totalDownKbs = transfers
      .filter((t) => t.status === 'Téléchargement')
      .reduce((acc, t) => acc + t.speedKbs, 0)
      .toFixed(1)
      .replace('.', ',');

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-[#3A6EA5] px-[6px] py-[10px] font-retro-sans text-[#000000] sm:px-[12px]">
        <div className="win98-outset mx-auto max-w-[900px] bg-[#ECE9D8] p-[2px]">
          {/* Barre de titre Windows 2000/XP eMule v0.24b */}
          <div className="win98-titlebar flex items-center justify-between gap-[6px] px-[8px] py-[5px]">
            <div className="flex items-center gap-[6px] min-w-0">
              <span className="text-[14px]" aria-hidden="true">🫏</span>
              <span className="truncate text-[13px] font-bold text-white">
                eMule v0.24b — {activeServer.name} ({idMode})
              </span>
            </div>
            <span
              className={`shrink-0 border border-white/40 px-[6px] py-[1px] font-retro-mono text-[11px] font-bold ${
                idMode === 'High ID' ? 'bg-[#007700] text-white' : 'bg-[#CC8800] text-white'
              }`}
            >
              {idMode}
            </span>
          </div>

          {/* Barre d'onglets supérieure eMule */}
          <div className="flex flex-wrap items-center gap-[4px] border-b border-[#808080] bg-[#D4D0C8] p-[6px]">
            {(
              [
                { id: 'serveurs', label: '🌐 Serveurs' },
                { id: 'transferts', label: `⬇️ Transferts (${transfers.length})` },
                { id: 'recherche', label: '🔍 Recherche' },
                { id: 'partages', label: `📁 Fichiers partagés (${completedFiles.length + 3})` },
              ] as { id: EmuleTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`win98-btn min-h-[40px] cursor-pointer px-[10px] text-[12px] font-bold ${
                  tab === t.id ? 'win98-btn-active bg-[#FFFFFF] text-[#003399]' : 'text-[#000000]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Alerte Fake eMule humoristique */}
          {fakeAlert && (
            <div className="m-[8px] flex flex-wrap items-center justify-between gap-[8px] border-2 border-[#CC0000] bg-[#FFF0F0] p-[8px] text-[12px] text-[#990000]">
              <div>
                <strong>⚠️ FAUX FICHIER PIÈGE DÉTECTÉ :</strong> {fakeAlert}
              </div>
              <button
                type="button"
                onClick={() => setFakeAlert(null)}
                className="win98-btn min-h-[32px] cursor-pointer px-[8px] text-[11px] font-bold text-[#000000]"
              >
                Fermer
              </button>
            </div>
          )}

          {toastMsg && (
            <div className="mx-[8px] mt-[8px] border border-[#006699] bg-[#E8F4FF] px-[8px] py-[5px] text-[12px] font-bold text-[#003366]">
              ℹ️ {toastMsg}
            </div>
          )}

          {/* CONTENU DES 4 ONGLETS */}
          <div className="p-[8px] min-h-[380px]">
            {/* ONGLET RECHERCHE */}
            {tab === 'recherche' && (
              <div className="space-y-[10px]">
                <div className="flex flex-wrap items-center gap-[6px] border border-[#999999] bg-[#F5F3EA] p-[8px]">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher MP3, DivX, ISO (ex: Matrix, Daft Punk, DBZ)..."
                    aria-label="Rechercher sur le réseau eMule"
                    className="win98-inset min-h-[38px] flex-1 min-w-[180px] bg-white px-[8px] text-[13px]"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Type de fichier eMule"
                    className="win98-inset min-h-[38px] bg-white px-[6px] text-[12px]"
                  >
                    <option value="ALL">Tous types ({EMULE_CATALOG.length})</option>
                    <option value="Vidéo">Vidéo / DivX</option>
                    <option value="Audio">Audio / MP3</option>
                    <option value="Logiciels / Jeux">Logiciels / Jeux</option>
                    <option value="Archive">Archive</option>
                  </select>
                </div>

                <div className="win98-inset overflow-x-auto bg-white">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-[#808080] bg-[#D4D0C8] text-[11px]">
                        <th className="p-[6px]">Nom du fichier</th>
                        <th className="p-[6px] whitespace-nowrap">Taille</th>
                        <th className="p-[6px] whitespace-nowrap">Sources</th>
                        <th className="p-[6px] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {filteredCatalog.map((item) => (
                        <tr key={item.id} className="hover:bg-[#EEF5FF]">
                          <td className="p-[6px] font-bold text-[#003399] break-all">
                            {item.name}
                            {item.isFakeTrap && (
                              <span className="ml-[5px] border border-[#CC6600] bg-[#FFF2CC] px-[4px] py-[1px] text-[10px] font-bold text-[#994400]">
                                .exe suspect
                              </span>
                            )}
                          </td>
                          <td className="p-[6px] whitespace-nowrap font-retro-mono text-[11px]">{item.size}</td>
                          <td className="p-[6px] whitespace-nowrap font-retro-mono text-[11px] font-bold text-[#006600]">
                            {item.sources}
                          </td>
                          <td className="p-[6px] text-right">
                            <button
                              type="button"
                              onClick={() => handleQueueDownload(item)}
                              className="win98-btn min-h-[36px] cursor-pointer px-[8px] text-[11px] font-bold text-[#000000]"
                            >
                              ⬇️ Télécharger
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ONGLET TRANSFERTS */}
            {tab === 'transferts' && (
              <div className="space-y-[10px]">
                <div className="flex flex-wrap items-center justify-between gap-[6px] text-[12px]">
                  <strong>Téléchargements actifs ({transfers.length})</strong>
                  <span className="font-retro-mono text-[11px] text-[#333333]">
                    Légende : <span className="text-[#003399] font-bold">■ Reçu</span> •{' '}
                    <span className="text-[#0066CC] font-bold">■ Sources</span> •{' '}
                    <span className="text-[#CC0000] font-bold">■ Manquant</span>
                  </span>
                </div>

                {transfers.length === 0 ? (
                  <div className="win98-inset bg-white p-[14px] text-center text-[13px]">
                    Aucun transfert en cours. Allez dans l’onglet <strong>Recherche</strong> pour lancer un téléchargement !
                  </div>
                ) : (
                  <div className="space-y-[8px]">
                    {transfers.map((tr) => (
                      <div key={tr.id} className="win98-inset bg-white p-[8px] space-y-[6px]">
                        <div className="flex flex-wrap items-center justify-between gap-[6px]">
                          <div className="font-bold text-[12.5px] text-[#003399] break-all">{tr.name}</div>
                          <button
                            type="button"
                            onClick={() => handleRemoveTransfer(tr.id)}
                            className="win98-btn min-h-[30px] cursor-pointer px-[8px] text-[11px] font-bold"
                          >
                            Annuler
                          </button>
                        </div>

                        <EmuleSegmentedBar progress={tr.progress} status={tr.status} />

                        <div className="flex flex-wrap items-center justify-between gap-[6px] font-retro-mono text-[11px] text-[#333333]">
                          <span>
                            Statut :{' '}
                            <strong
                              className={
                                tr.status === 'Terminé'
                                  ? 'text-[#007700]'
                                  : tr.status === 'Téléchargement'
                                    ? 'text-[#003399]'
                                    : 'text-[#995500]'
                              }
                            >
                              {tr.status === 'En attente' ? `En attente (QR: ${tr.qr})` : tr.status}
                            </strong>
                          </span>
                          <span>Taille : {tr.size}</span>
                          <span>Sources : {tr.sources}</span>
                          <span>
                            Vitesse :{' '}
                            <strong>
                              {tr.status === 'Téléchargement'
                                ? `${tr.speedKbs.toFixed(1).replace('.', ',')} ko/s`
                                : '0,0 ko/s'}
                            </strong>
                          </span>
                          <span>
                            <strong>{tr.progress}%</strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ONGLET SERVEURS */}
            {tab === 'serveurs' && (
              <div className="space-y-[10px]">
                <div className="flex flex-wrap items-center justify-between gap-[8px] border border-[#999999] bg-[#F5F3EA] p-[8px] text-[12px]">
                  <div>
                    Serveur actuel : <strong>{activeServer.name}</strong> ({activeServer.ip}) —{' '}
                    <strong className={idMode === 'High ID' ? 'text-[#007700]' : 'text-[#CC6600]'}>
                      {idMode}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIdMode((m) => (m === 'High ID' ? 'Low ID' : 'High ID'))}
                    className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[11px] font-bold"
                  >
                    Basculer High ID / Low ID (Port 4662)
                  </button>
                </div>

                <div className="win98-inset overflow-x-auto bg-white">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-[#808080] bg-[#D4D0C8] text-[11px]">
                        <th className="p-[6px]">Serveur</th>
                        <th className="p-[6px]">IP:Port</th>
                        <th className="p-[6px]">Utilisateurs</th>
                        <th className="p-[6px]">Ping</th>
                        <th className="p-[6px] text-right">Connexion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {EMULE_SERVERS.map((srv) => {
                        const isConn = srv.id === connectedServerId;
                        return (
                          <tr key={srv.id} className={isConn ? 'bg-[#E8F8E8]' : 'hover:bg-[#EEF5FF]'}>
                            <td className="p-[6px] font-bold text-[#003399]">
                              {isConn ? '● ' : ''}
                              {srv.name}
                            </td>
                            <td className="p-[6px] font-retro-mono text-[11px]">{srv.ip}</td>
                            <td className="p-[6px] font-retro-mono text-[11px]">{srv.users}</td>
                            <td className="p-[6px] font-retro-mono text-[11px]">{srv.ping} ms</td>
                            <td className="p-[6px] text-right">
                              <button
                                type="button"
                                onClick={() => handleConnectServer(srv.id)}
                                className="win98-btn min-h-[36px] cursor-pointer px-[10px] text-[11px] font-bold"
                              >
                                {isConn ? 'Connecté ✓' : 'Se connecter'}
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

            {/* ONGLET FICHIERS PARTAGÉS */}
            {tab === 'partages' && (
              <div className="space-y-[8px]">
                <div className="text-[12px] font-bold text-[#333333]">
                  Dossier C:\Program Files\eMule\Incoming\ ({completedFiles.length + 3} fichiers en partage)
                </div>
                <div className="win98-inset bg-white p-[8px] space-y-[6px] text-[12px]">
                  <div>📁 Daft_Punk_-_Discovery_MP3_192kbps.rar (71,4 Mo) — 14 demandes</div>
                  <div>📁 Photos_Vacances_1999_Scan.zip (18,2 Mo) — 2 demandes</div>
                  <div>📁 Winamp_2.81_Skin_Matrix.wsz (1,1 Mo) — 39 demandes</div>
                  {completedFiles.map((f) => (
                    <div key={f.id} className="font-bold text-[#006600]">
                      ✓ {f.name} ({f.size}) — Téléchargé et partagé !
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Barre de statut inférieure eMule */}
          <div className="flex flex-wrap items-center justify-between gap-[6px] border-t border-[#808080] bg-[#D4D0C8] px-[8px] py-[4px] font-retro-mono text-[11px]">
            <span>eD2K : Connecté ({activeServer.name}) | {idMode}</span>
            <span>Réception : {totalDownKbs} ko/s | Émission : 12,0 ko/s</span>
          </div>
        </div>
      </div>
    );
  }
);

Emule2002Module.displayName = 'Emule2002Module';
