import { useCallback, useEffect, useRef, useState } from 'react';
import { AlphabetteHeader } from './components/AlphabetteHeader';
import { RetroBrowserChrome } from './components/RetroBrowserChrome';
import { RetroDesktop } from './components/RetroDesktop';
import { AltaVista1998Module } from './components/modules/AltaVista1998Module';
import { AolFrance1999Module } from './components/modules/AolFrance1999Module';
import { Caramail2000Module } from './components/modules/Caramail2000Module';
import { CopainsDavant2001Module } from './components/modules/CopainsDavant2001Module';
import { Ebay2000Module } from './components/modules/Ebay2000Module';
import { Emule2002Module } from './components/modules/Emule2002Module';
import { Google1998Module, RetroModuleHandle } from './components/modules/Google1998Module';
import { Hotmail1999Module } from './components/modules/Hotmail1999Module';
import { Icq1998Module } from './components/modules/Icq1998Module';
import { JeuxVideo1999Module } from './components/modules/JeuxVideo1999Module';
import { Lequipe1998Module } from './components/modules/Lequipe1998Module';
import { Lycos1999Module } from './components/modules/Lycos1999Module';
import { Minitel3615Module } from './components/modules/Minitel3615Module';
import { MsnMessengerModule } from './components/modules/MsnMessengerModule';
import { MySpace2005Module } from './components/modules/MySpace2005Module';
import { Napster1999Module } from './components/modules/Napster1999Module';
import { Prizee2001Module } from './components/modules/Prizee2001Module';
import { SkyblogModule } from './components/modules/SkyblogModule';
import { Voila1999Module } from './components/modules/Voila1999Module';
import { Wanadoo1999Module } from './components/modules/Wanadoo1999Module';
import { Wikipedia2002Module } from './components/modules/Wikipedia2002Module';
import { Winamp1999Module } from './components/modules/Winamp1999Module';
import { YahooFrance1998Module } from './components/modules/YahooFrance1998Module';
import { YouTube2005Module } from './components/modules/YouTube2005Module';
import { DESKTOP_MODULES, isActiveSiteId } from './modules/registry';
import { ActiveSiteId, RetroNavigationState, SiteId } from './types/retro';
import { stopAllRetroAudio } from './utils/retroAudio';

export default function App() {
  // Par défaut, on arrive sur le Bureau RétroWeb (grille 4×6)
  const [activeSite, setActiveSite] = useState<SiteId | null>(() => {
    try {
      const saved = localStorage.getItem('retroweb_open_site');
      if (saved && DESKTOP_MODULES.some((m) => m.id === saved)) {
        return saved as SiteId;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [recentSites, setRecentSites] = useState<SiteId[]>(() => {
    try {
      const raw = localStorage.getItem('retroweb_recent_sites_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((id): id is SiteId => typeof id === 'string' && DESKTOP_MODULES.some((m) => m.id === id))
            .slice(0, 4);
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  const lastVisitedSite: SiteId | null = recentSites[0] ?? null;

  const [bigMode, setBigMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('retroweb_big_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('retroweb_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [isSpeaking, setIsSpeaking] = useState(false);

  const [navState, setNavState] = useState<RetroNavigationState>({
    url: 'http://www.google.com/intl/fr/',
    waybackUrl: 'https://web.archive.org/web/19981202230410/http://www.google.com/',
    canGoBack: false,
  });

  const mainRef = useRef<HTMLElement | null>(null);
  const moduleRefs = useRef<Partial<Record<ActiveSiteId, RetroModuleHandle | null>>>({});

  // Sync .dark on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('retroweb_dark_mode', String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('retroweb_big_mode', String(bigMode));
    } catch {
      // ignore
    }
  }, [bigMode]);

  useEffect(() => {
    try {
      if (activeSite) {
        localStorage.setItem('retroweb_open_site', activeSite);
      } else {
        localStorage.removeItem('retroweb_open_site');
      }
    } catch {
      // ignore
    }
  }, [activeSite]);

  useEffect(() => {
    try {
      localStorage.setItem('retroweb_recent_sites_v1', JSON.stringify(recentSites));
    } catch {
      // ignore
    }
  }, [recentSites]);

  useEffect(() => {
    return () => {
      stopAllRetroAudio();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleOpenSite = useCallback((siteId: SiteId) => {
    stopAllRetroAudio();
    setActiveSite(siteId);
    setRecentSites((prev) => [siteId, ...prev.filter((id) => id !== siteId)].slice(0, 4));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleReturnDesktop = useCallback(() => {
    stopAllRetroAudio();
    setActiveSite(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const getActiveRef = (): RetroModuleHandle | null => {
    if (!activeSite || !isActiveSiteId(activeSite)) return null;
    return moduleRefs.current[activeSite] ?? null;
  };

  const handleGoBack = () => {
    getActiveRef()?.goBack();
  };

  const handleGoHome = () => {
    if (!activeSite) return;
    if (isActiveSiteId(activeSite)) {
      getActiveRef()?.goHome();
    } else {
      handleReturnDesktop();
    }
  };

  const handleNavChange = useCallback((state: RetroNavigationState) => {
    setNavState(state);
  }, []);

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = mainRef.current?.innerText?.replace(/\s+/g, ' ').trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1200));
    utterance.lang = 'fr-FR';
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#d4d0c8] text-[#111111] dark:bg-slate-950 dark:text-slate-100">
      {/* 1. Double barre obligatoire Alphabette (intacte, tailles en px fixes, isolée du mode BIG) */}
      <AlphabetteHeader
        bigMode={bigMode}
        onToggleBigMode={() => setBigMode((b) => !b)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onResetHome={handleReturnDesktop}
        onReadAloud={handleReadAloud}
        isSpeaking={isSpeaking}
      />

      {/* 2. Barre rétro sticky fine affichée uniquement lorsqu'un site est ouvert */}
      {activeSite && (
        <RetroBrowserChrome
          activeSite={activeSite}
          navState={navState}
          onReturnDesktop={handleReturnDesktop}
          onGoBack={handleGoBack}
          onGoHome={handleGoHome}
        />
      )}

      {/* 3. Contenu principal : Bureau RétroWeb 4×6 OU module ouvert */}
      <main ref={mainRef} className={`w-full ${bigMode ? 'retroweb-big-mode' : ''}`}>
        {activeSite === null && (
          <RetroDesktop
            onOpenSite={handleOpenSite}
            lastVisitedSite={lastVisitedSite}
            recentSites={recentSites}
          />
        )}

        {/* Les 4 modules historiques (Phase 1) — strictement inchangés */}
        <div className={activeSite === 'google' ? 'block' : 'hidden'}>
          <Google1998Module
            ref={(el) => {
              moduleRefs.current.google = el;
            }}
            isActive={activeSite === 'google'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'lycos' ? 'block' : 'hidden'}>
          <Lycos1999Module
            ref={(el) => {
              moduleRefs.current.lycos = el;
            }}
            isActive={activeSite === 'lycos'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'caramail' ? 'block' : 'hidden'}>
          <Caramail2000Module
            ref={(el) => {
              moduleRefs.current.caramail = el;
            }}
            isActive={activeSite === 'caramail'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'youtube' ? 'block' : 'hidden'}>
          <YouTube2005Module
            ref={(el) => {
              moduleRefs.current.youtube = el;
            }}
            isActive={activeSite === 'youtube'}
            onNavChange={handleNavChange}
          />
        </div>

        {/* Les 6 nouveaux modules (Prompt 1) */}
        <div className={activeSite === 'msn' ? 'block' : 'hidden'}>
          <MsnMessengerModule
            ref={(el) => {
              moduleRefs.current.msn = el;
            }}
            isActive={activeSite === 'msn'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'hotmail' ? 'block' : 'hidden'}>
          <Hotmail1999Module
            ref={(el) => {
              moduleRefs.current.hotmail = el;
            }}
            isActive={activeSite === 'hotmail'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'skyblog' ? 'block' : 'hidden'}>
          <SkyblogModule
            ref={(el) => {
              moduleRefs.current.skyblog = el;
            }}
            isActive={activeSite === 'skyblog'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'altavista' ? 'block' : 'hidden'}>
          <AltaVista1998Module
            ref={(el) => {
              moduleRefs.current.altavista = el;
            }}
            isActive={activeSite === 'altavista'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'voila' ? 'block' : 'hidden'}>
          <Voila1999Module
            ref={(el) => {
              moduleRefs.current.voila = el;
            }}
            isActive={activeSite === 'voila'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'wanadoo' ? 'block' : 'hidden'}>
          <Wanadoo1999Module
            ref={(el) => {
              moduleRefs.current.wanadoo = el;
            }}
            isActive={activeSite === 'wanadoo'}
            onNavChange={handleNavChange}
          />
        </div>

        {/* Les 7 nouveaux modules (Prompt 2 : icônes 11 à 17) */}
        <div className={activeSite === 'yahoo' ? 'block' : 'hidden'}>
          <YahooFrance1998Module
            ref={(el) => {
              moduleRefs.current.yahoo = el;
            }}
            isActive={activeSite === 'yahoo'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'aol' ? 'block' : 'hidden'}>
          <AolFrance1999Module
            ref={(el) => {
              moduleRefs.current.aol = el;
            }}
            isActive={activeSite === 'aol'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'icq' ? 'block' : 'hidden'}>
          <Icq1998Module
            ref={(el) => {
              moduleRefs.current.icq = el;
            }}
            isActive={activeSite === 'icq'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'myspace' ? 'block' : 'hidden'}>
          <MySpace2005Module
            ref={(el) => {
              moduleRefs.current.myspace = el;
            }}
            isActive={activeSite === 'myspace'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'copainsdavant' ? 'block' : 'hidden'}>
          <CopainsDavant2001Module
            ref={(el) => {
              moduleRefs.current.copainsdavant = el;
            }}
            isActive={activeSite === 'copainsdavant'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'emule' ? 'block' : 'hidden'}>
          <Emule2002Module
            ref={(el) => {
              moduleRefs.current.emule = el;
            }}
            isActive={activeSite === 'emule'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'napster' ? 'block' : 'hidden'}>
          <Napster1999Module
            ref={(el) => {
              moduleRefs.current.napster = el;
            }}
            isActive={activeSite === 'napster'}
            onNavChange={handleNavChange}
          />
        </div>

        {/* Les 7 derniers modules (Prompt 3 : icônes 18 à 24) */}
        <div className={activeSite === 'winamp' ? 'block' : 'hidden'}>
          <Winamp1999Module
            ref={(el) => {
              moduleRefs.current.winamp = el;
            }}
            isActive={activeSite === 'winamp'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'jeuxvideo' ? 'block' : 'hidden'}>
          <JeuxVideo1999Module
            ref={(el) => {
              moduleRefs.current.jeuxvideo = el;
            }}
            isActive={activeSite === 'jeuxvideo'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'ebay' ? 'block' : 'hidden'}>
          <Ebay2000Module
            ref={(el) => {
              moduleRefs.current.ebay = el;
            }}
            isActive={activeSite === 'ebay'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'wikipedia' ? 'block' : 'hidden'}>
          <Wikipedia2002Module
            ref={(el) => {
              moduleRefs.current.wikipedia = el;
            }}
            isActive={activeSite === 'wikipedia'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'prizee' ? 'block' : 'hidden'}>
          <Prizee2001Module
            ref={(el) => {
              moduleRefs.current.prizee = el;
            }}
            isActive={activeSite === 'prizee'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'lequipe' ? 'block' : 'hidden'}>
          <Lequipe1998Module
            ref={(el) => {
              moduleRefs.current.lequipe = el;
            }}
            isActive={activeSite === 'lequipe'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'minitel' ? 'block' : 'hidden'}>
          <Minitel3615Module
            ref={(el) => {
              moduleRefs.current.minitel = el;
            }}
            isActive={activeSite === 'minitel'}
            onNavChange={handleNavChange}
          />
        </div>
      </main>

      {/* Pied de page discret */}
      <footer className="no-print border-t border-[#808080] bg-[#c0c0c0] px-[12px] py-[8px] text-center font-retro-sans text-[11px] text-[#222222] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          RétroWeb — Écosystème Alphabette • Bureau 4×6 (
          {DESKTOP_MODULES.filter((m) => m.status === 'active').length}/{DESKTOP_MODULES.length} sites actifs) • 100 % local sans tracking
        </span>
      </footer>
    </div>
  );
}
