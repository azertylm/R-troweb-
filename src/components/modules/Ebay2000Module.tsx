import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  EbayAuctionItem,
  INITIAL_EBAY_ITEMS,
  INITIAL_EBAY_WALLET_FRF,
} from '../../data/ebayData';
import { RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, placeEbayBid } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface EbayModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

const EBAY_STORAGE_KEY = 'retroweb_ebay_state_v1';

const EbayThumbSvg: React.FC<{ motif: EbayAuctionItem['motif'] }> = ({ motif }) => {
  switch (motif) {
    case 'nokia':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <rect x="19" y="6" width="26" height="52" rx="6" fill="#2C3E66" stroke="#111" strokeWidth="2" />
          <rect x="23" y="13" width="18" height="14" fill="#9BBC0F" stroke="#111" strokeWidth="1.2" />
          <rect x="24" y="34" width="16" height="18" fill="#D5DBE5" />
        </svg>
      );
    case 'gbc':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <rect x="16" y="6" width="32" height="52" rx="4" fill="#7B4BA8" stroke="#2D1645" strokeWidth="2" />
          <rect x="21" y="11" width="22" height="18" fill="#88B866" stroke="#222" strokeWidth="1.5" />
          <rect x="21" y="38" width="8" height="3" fill="#222" />
          <rect x="23.5" y="35.5" width="3" height="8" fill="#222" />
          <circle cx="38" cy="39" r="2.5" fill="#CC0055" />
          <circle cx="43" cy="36" r="2.5" fill="#CC0055" />
        </svg>
      );
    case 'tamagotchi':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <ellipse cx="32" cy="35" rx="18" ry="22" fill="#FFCC00" stroke="#995500" strokeWidth="2" />
          <rect x="22" y="24" width="20" height="16" fill="#C4CFA1" stroke="#333" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="4" fill="#222" />
          <circle cx="24" cy="46" r="2.5" fill="#CC0000" />
          <circle cx="32" cy="48" r="2.5" fill="#CC0000" />
          <circle cx="40" cy="46" r="2.5" fill="#CC0000" />
        </svg>
      );
    case 'charizard':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#FFF8DC]" aria-hidden="true">
          <rect x="13" y="5" width="38" height="54" fill="#FFDD44" stroke="#B8860B" strokeWidth="2" />
          <rect x="17" y="10" width="30" height="24" fill="#FF5500" stroke="#992200" strokeWidth="1.5" />
          <polygon points="32,13 40,28 24,28" fill="#FFCC00" />
          <rect x="18" y="38" width="28" height="4" fill="#CC3300" />
          <rect x="18" y="45" width="22" height="4" fill="#555" />
        </svg>
      );
    case 'walkman':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <rect x="14" y="10" width="36" height="44" fill="#334466" stroke="#111" strokeWidth="2" />
          <rect x="20" y="18" width="24" height="16" fill="#DDE6F0" stroke="#111" strokeWidth="1.2" />
          <circle cx="27" cy="26" r="3.5" fill="#222" />
          <circle cx="37" cy="26" r="3.5" fill="#222" />
          <rect x="20" y="40" width="24" height="6" fill="#CCCCCC" />
        </svg>
      );
    case 'ps1':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <rect x="8" y="16" width="48" height="32" fill="#B8BCC2" stroke="#444" strokeWidth="2" />
          <circle cx="32" cy="32" r="12" fill="#9FA4AC" stroke="#555" strokeWidth="1.5" />
          <circle cx="15" cy="40" r="3" fill="#00AA44" />
          <circle cx="49" cy="40" r="3" fill="#4466CC" />
        </svg>
      );
    case 'modem':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#F5F7FA]" aria-hidden="true">
          <rect x="8" y="22" width="48" height="22" fill="#2B2E36" stroke="#000" strokeWidth="2" />
          {[14, 21, 28, 35, 42].map((x, idx) => (
            <rect key={x} x={x} y="30" width="4" height="4" fill={idx < 3 ? '#00FF00' : '#FFCC00'} />
          ))}
        </svg>
      );
    case 'ballon':
      return (
        <svg viewBox="0 0 64 64" className="h-[58px] w-[58px] shrink-0 border border-[#999999] bg-[#E8F4E8]" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#111" strokeWidth="2" />
          <polygon points="32,16 40,25 36,36 28,36 24,25" fill="#003399" />
          <polygon points="14,32 22,28 24,39 17,42" fill="#E30613" />
          <polygon points="50,32 42,28 40,39 47,42" fill="#E30613" />
        </svg>
      );
  }
};

export const Ebay2000Module = forwardRef<RetroModuleHandle, EbayModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [walletFrf, setWalletFrf] = useState<number>(() => {
      try {
        const raw = localStorage.getItem(EBAY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.walletFrf === 'number') return parsed.walletFrf;
        }
      } catch {
        // ignore
      }
      return INITIAL_EBAY_WALLET_FRF;
    });

    const [items, setItems] = useState<EbayAuctionItem[]>(() => {
      try {
        const raw = localStorage.getItem(EBAY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.items) && parsed.items.length === INITIAL_EBAY_ITEMS.length) {
            return parsed.items;
          }
        }
      } catch {
        // ignore
      }
      return INITIAL_EBAY_ITEMS;
    });

    const [category, setCategory] = useState<string>('ALL');
    const [bidInputs, setBidInputs] = useState<Record<string, string>>({});
    const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem(EBAY_STORAGE_KEY, JSON.stringify({ walletFrf, items }));
      } catch {
        // ignore
      }
    }, [walletFrf, items]);

    useImperativeHandle(ref, () => ({
      goBack: () => setCategory('ALL'),
      goHome: () => setCategory('ALL'),
    }));

    useEffect(() => {
      if (!isActive) return;
      onNavChange({
        url: category === 'ALL' ? 'http://www.ebay.fr/' : `http://www.ebay.fr/cat/${encodeURIComponent(category)}`,
        waybackUrl: buildWaybackUrl('http://www.ebay.fr/', '20001015'),
        canGoBack: category !== 'ALL',
      });
    }, [isActive, category, onNavChange]);

    const handleBid = (item: EbayAuctionItem) => {
      const defaultBid = item.currentPriceFrf + 20;
      const rawVal = bidInputs[item.id];
      const bidAmount = rawVal ? Number(rawVal) : defaultBid;
      const res = placeEbayBid(item.currentPriceFrf, bidAmount, walletFrf, 20);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error || 'Enchère refusée.' });
        return;
      }

      setWalletFrf(res.nextWalletFrf);
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? {
                ...it,
                currentPriceFrf: res.nextPriceFrf,
                bidsCount: it.bidsCount + 1,
                highestBidder: 'Vous (★ 12)',
              }
            : it
        )
      );
      setBidInputs((prev) => ({ ...prev, [item.id]: String(res.nextPriceFrf + 20) }));
      setFeedback({
        type: 'ok',
        text: `Enchère confirmée ! Vous êtes le meilleur enchérisseur sur « ${item.title} » à ${res.nextPriceFrf} F.`,
      });
    };

    const handleResetWallet = () => {
      setWalletFrf(INITIAL_EBAY_WALLET_FRF);
      setItems(INITIAL_EBAY_ITEMS);
      setFeedback({ type: 'ok', text: 'Porte-monnaie réinitialisé à 5 000 F et enchères remises à zéro.' });
    };

    const categories = ['ALL', 'Téléphonie', 'Jeux Vidéo', 'Collection', 'High-Tech', 'Sport'];
    const visibleItems = category === 'ALL' ? items : items.filter((i) => i.category === category);
    const frfToEur = (frf: number) => (frf / 6.55957).toFixed(2).replace('.', ',');

    return (
      <div className="min-h-[calc(100vh-148px)] w-full bg-white px-[6px] py-[10px] font-retro-sans text-[#111111]">
        <div className="mx-auto max-w-[900px] border border-[#999999] bg-white">
          {/* En-tête sobre eBay France 2000 */}
          <header className="border-b border-[#999999] bg-white px-[12px] py-[8px]">
            <div className="flex flex-wrap items-center justify-between gap-[8px]">
              <div className="flex items-baseline gap-[8px]">
                <span className="text-[28px] font-black tracking-tight">
                  <span className="text-[#E53238]">e</span>
                  <span className="text-[#0064D2]">B</span>
                  <span className="text-[#F5AF02]">a</span>
                  <span className="text-[#86B817]">y</span>
                </span>
                <span className="text-[12px] font-bold text-[#333333]">France — Enchères 2000 (Prix en Francs)</span>
              </div>

              <div className="flex flex-wrap items-center gap-[8px]">
                <div className="border border-[#996600] bg-[#FFF8CC] px-[10px] py-[4px] text-[12px]">
                  💰 Porte-monnaie : <strong className="font-retro-mono text-[#003399]">{walletFrf.toLocaleString('fr-FR')} F</strong>{' '}
                  <span className="text-[10px] text-[#555555]">({frfToEur(walletFrf)} €)</span>
                </div>
                <button
                  type="button"
                  onClick={handleResetWallet}
                  className="win98-btn min-h-[34px] cursor-pointer px-[8px] text-[11px] font-bold"
                >
                  ↺ 5 000 F
                </button>
              </div>
            </div>
          </header>

          {/* Bandeau jaune culte #FFCC00 */}
          <nav aria-label="Catégories eBay 2000" className="flex flex-wrap items-center gap-[4px] border-b border-[#999999] bg-[#FFCC00] px-[10px] py-[6px]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[34px] cursor-pointer border px-[8px] text-[12px] font-bold ${
                  category === cat
                    ? 'border-[#000000] bg-[#003399] text-white'
                    : 'border-[#996600] bg-[#FFF2AA] text-[#000000] hover:bg-white'
                }`}
              >
                {cat === 'ALL' ? `Toutes catégories (${items.length})` : cat}
              </button>
            ))}
          </nav>

          {/* Notification d'enchère */}
          {feedback && (
            <div
              className={`m-[10px] border p-[8px] text-[12.5px] font-bold ${
                feedback.type === 'ok'
                  ? 'border-[#007700] bg-[#E8FFE8] text-[#005500]'
                  : 'border-[#CC0000] bg-[#FFF0F0] text-[#990000]'
              }`}
            >
              {feedback.type === 'ok' ? '✓ ' : '⚠️ '}
              {feedback.text}
            </div>
          )}

          {/* Liste des enchères en Francs */}
          <div className="divide-y divide-[#CCCCCC] p-[10px]">
            {visibleItems.map((item) => {
              const suggestedBid = item.currentPriceFrf + 20;
              const inputVal = bidInputs[item.id] ?? String(suggestedBid);
              const isUserWinning = item.highestBidder.startsWith('Vous');
              return (
                <div key={item.id} className="flex flex-col gap-[10px] py-[10px] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-[10px] min-w-0 flex-1">
                    <EbayThumbSvg motif={item.motif} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-[6px]">
                        <h2 className="text-[14px] font-bold text-[#0000CC]">{item.title}</h2>
                        <span className="border border-[#CCCCCC] bg-[#F4F4F4] px-[5px] py-[1px] text-[10px]">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-[2px] text-[12px] text-[#333333]">{item.description}</p>
                      <div className="mt-[4px] flex flex-wrap gap-x-[10px] gap-y-[2px] text-[11px] text-[#555555]">
                        <span>Vendeur : <strong>{item.seller}</strong></span>
                        <span>
                          Meilleur enchérisseur :{' '}
                          <strong className={isUserWinning ? 'text-[#007700]' : 'text-[#000000]'}>
                            {item.highestBidder}
                          </strong>
                        </span>
                        <span>Fin dans : <strong>{item.endsIn}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Bloc prix en Francs + Enchérir */}
                  <div className="flex shrink-0 flex-col gap-[6px] border border-[#CCCCCC] bg-[#FAFAFA] p-[8px] sm:w-[215px]">
                    <div className="flex items-baseline justify-between">
                      <span className="font-retro-mono text-[16px] font-bold text-[#006600]">
                        {item.currentPriceFrf.toLocaleString('fr-FR')} F
                      </span>
                      <span className="text-[11px] text-[#555555]">
                        ({item.bidsCount} ench.)
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#666666]">
                      soit env. {frfToEur(item.currentPriceFrf)} € (1 € = 6,55957 F)
                    </div>
                    <div className="flex items-center gap-[4px]">
                      <input
                        type="number"
                        min={suggestedBid}
                        step={10}
                        value={inputVal}
                        onChange={(e) => setBidInputs((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        aria-label={`Montant en Francs pour ${item.title}`}
                        className="win98-inset min-h-[36px] w-[84px] bg-white px-[6px] font-retro-mono text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleBid(item)}
                        className="win98-btn min-h-[36px] flex-1 cursor-pointer px-[8px] text-[12px] font-bold text-[#000000]"
                      >
                        Enchérir
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

Ebay2000Module.displayName = 'Ebay2000Module';
