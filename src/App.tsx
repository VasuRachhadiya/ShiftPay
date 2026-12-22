import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Clock, Crown, Moon, Settings as SettingsIcon, Sun } from 'lucide-react';
import type { ActiveShift, Settings, Shift, Tab } from './types';
import {
  applyTheme,
  clearAllData,
  getDefaultSettings,
  loadActiveShift,
  loadSettings,
  loadShifts,
  saveActiveShift,
  saveSettings,
  saveShifts,
} from './utils/storage';
import {
  isNativePlatform,
  removeBottomBanner,
  showBottomBanner,
} from './services/monetization';
import {
  hasConsentDecision,
  isPersonalizedAdsAllowed,
  loadConsentState,
  subscribeConsent,
  type ConsentState,
} from './compliance/consent';
import { ConsentNotice } from './compliance/ConsentNotice';
import { isLegalRoute, LegalFooter, LegalPage } from './compliance/LegalPages';
import { COMPLIANCE_CONFIG } from './compliance/compliance.config';
import { TodayTab } from './components/TodayTab';
import { HistoryTab } from './components/HistoryTab';
import { SettingsTab } from './components/SettingsTab';
import { UpgradeModal } from './components/UpgradeModal';

const TABS: { id: Tab; label: string; icon: typeof Clock }[] = [
  { id: 'today', label: 'Today', icon: Clock },
  { id: 'history', label: 'History', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [tab, setTab] = useState<Tab>('today');
  const [shifts, setShifts] = useState<Shift[]>(() => loadShifts());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [activeShift, setActiveShift] = useState<ActiveShift | null>(() =>
    loadActiveShift()
  );
  const [consent, setConsent] = useState<ConsentState>(() => loadConsentState());
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const onLegalPage = isLegalRoute(pathname);
  const consentDecided = hasConsentDecision(consent);
  const showConsentPrompt = !onLegalPage && !consentDecided;
  const personalizedAllowed = isPersonalizedAdsAllowed(consent);
  const showNativeBanner = isNativePlatform() && !settings.isPro && consentDecided;
  const showWebBanner = !isNativePlatform() && !settings.isPro && personalizedAllowed;
  const showAdBanner = showNativeBanner || showWebBanner;

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => subscribeConsent(setConsent), []);

  useEffect(() => {
    applyTheme(settings.theme);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveShifts(shifts);
  }, [shifts]);

  useEffect(() => {
    saveActiveShift(activeShift);
  }, [activeShift]);

  useEffect(() => {
    if (!isNativePlatform()) return;
    if (showNativeBanner) {
      void showBottomBanner(64);
    } else {
      void removeBottomBanner();
    }
    return () => {
      void removeBottomBanner();
    };
  }, [showNativeBanner, personalizedAllowed]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPathname(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  function handleAddShift(shift: Shift) {
    setShifts((prev) => [shift, ...prev]);
  }

  function handleUpdateShift(updated: Shift) {
    setShifts((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  }

  function handleDeleteShift(id: string) {
    setShifts((prev) => prev.filter((s) => s.id !== id));
  }

  function handleSelectActiveJob(jobId: string) {
    setSettings((prev) => ({ ...prev, activeJobId: jobId }));
  }

  function handleUnlockPro() {
    setSettings((prev) => ({ ...prev, isPro: true }));
  }

  function handleResetAll() {
    clearAllData();
    setShifts([]);
    setActiveShift(null);
    setSettings(getDefaultSettings());
    setConsent(loadConsentState());
  }

  function toggleTheme() {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="safe-top sticky top-0 z-20 border-b border-slate-200/80 bg-slate-50/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90">
        <div className="flex h-14 items-center justify-between px-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 rounded-xl text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white dark:bg-emerald-500 dark:text-zinc-950">
              <Clock className="h-4.5 w-4.5" strokeWidth={2.5} />
            </div>
            <h1 className="text-base font-bold tracking-tight">{COMPLIANCE_CONFIG.appName}</h1>
            {settings.isPro && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                <Crown className="h-2.5 w-2.5" />
                PRO
              </span>
            )}
          </button>
          <div className="flex items-center gap-2">
            {!settings.isPro && (
              <button
                type="button"
                onClick={() => setUpgradeOpen(true)}
                className="inline-flex h-8 items-center gap-1 rounded-xl bg-amber-100 px-2.5 text-xs font-semibold text-amber-950 transition active:scale-95 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200"
              >
                <Crown className="h-3.5 w-3.5" />
                Pro
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 transition active:scale-95 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className={`${showAdBanner ? 'safe-main-banner' : 'safe-main'} flex-1 px-4 pt-4`}>
        {onLegalPage ? (
          <LegalPage
            path={pathname}
            onBack={() => navigate('/')}
            onNavigate={navigate}
            onOpenPrivacySettings={() => setPrivacyModalOpen(true)}
          />
        ) : (
          <>
            {tab === 'today' && (
              <TodayTab
                shifts={shifts}
                settings={settings}
                activeShift={activeShift}
                onAddShift={handleAddShift}
                onDeleteShift={handleDeleteShift}
                onSetActiveShift={setActiveShift}
                onSelectActiveJob={handleSelectActiveJob}
              />
            )}
            {tab === 'history' && (
              <HistoryTab
                shifts={shifts}
                settings={settings}
                onUpdateShift={handleUpdateShift}
                onDeleteShift={handleDeleteShift}
                onOpenUpgrade={() => setUpgradeOpen(true)}
              />
            )}
            {tab === 'settings' && (
              <SettingsTab
                settings={settings}
                shiftCount={shifts.length}
                onUpdateSettings={setSettings}
                onResetAll={handleResetAll}
                onOpenUpgrade={() => setUpgradeOpen(true)}
                onOpenPrivacySettings={() => setPrivacyModalOpen(true)}
                onNavigate={navigate}
              />
            )}
          </>
        )}

        <LegalFooter
          onNavigate={navigate}
          onOpenPrivacySettings={() => setPrivacyModalOpen(true)}
        />
      </main>

      {showWebBanner && (
        <div
          aria-label="Ad banner"
          className="banner-offset fixed inset-x-0 z-10 mx-auto flex h-[50px] w-full max-w-md items-center justify-between border-t border-slate-200/80 bg-slate-100/95 px-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95"
        >
          <div className="flex items-center gap-2">
            <span className="rounded bg-slate-300 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-800 dark:bg-zinc-700 dark:text-zinc-200">
              Ad
            </span>
            <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">
              AdMob Test Banner Slot
            </span>
          </div>
          <button
            type="button"
            onClick={() => setUpgradeOpen(true)}
            className="text-[11px] font-semibold text-amber-800 hover:underline dark:text-amber-300"
          >
            Remove ads
          </button>
        </div>
      )}

      <nav
        aria-label="Primary navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90"
      >
        <div className="grid h-16 grid-cols-3">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = !onLegalPage && tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (onLegalPage) navigate('/');
                }}
                className={`flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? 'bg-emerald-50 dark:bg-emerald-500/15' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                </span>
                <span className="text-[11px] font-semibold leading-none">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ConsentNotice
        open={privacyModalOpen || showConsentPrompt}
        isPreferencesMode={privacyModalOpen}
        consent={consent}
        onSave={setConsent}
        onClose={() => setPrivacyModalOpen(false)}
        onNavigate={navigate}
      />

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        onUnlockPro={handleUnlockPro}
      />
    </div>
  );
}
