// Legal templates should be reviewed by qualified counsel before commercial launch.
import { useEffect, useState } from 'react';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { COMPLIANCE_CONFIG } from './compliance.config';
import {
  saveConsentState,
  type ConsentState,
} from './consent';

interface ConsentNoticeProps {
  open: boolean;
  isPreferencesMode: boolean;
  consent: ConsentState;
  onSave: (next: ConsentState) => void;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function ConsentNotice({
  open,
  isPreferencesMode,
  consent,
  onSave,
  onClose,
  onNavigate,
}: ConsentNoticeProps) {
  const [customizing, setCustomizing] = useState(isPreferencesMode);
  const [personalizedAds, setPersonalizedAds] = useState(
    consent.gpcDetected ? false : consent.personalizedAds
  );

  useEffect(() => {
    if (open) {
      setCustomizing(isPreferencesMode);
      setPersonalizedAds(consent.gpcDetected ? false : consent.personalizedAds);
    }
  }, [open, isPreferencesMode, consent.gpcDetected, consent.personalizedAds]);

  useEffect(() => {
    if (!open || !isPreferencesMode) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isPreferencesMode, onClose]);

  if (!open) return null;

  function acceptAll() {
    const next = saveConsentState({
      decision: consent.gpcDetected ? 'rejected_non_essential' : 'accepted_all',
      personalizedAds: !consent.gpcDetected,
    });
    onSave(next);
    onClose();
  }

  function rejectNonEssential() {
    const next = saveConsentState({
      decision: 'rejected_non_essential',
      personalizedAds: false,
    });
    onSave(next);
    onClose();
  }

  function saveCustom() {
    const allowed = consent.gpcDetected ? false : personalizedAds;
    const next = saveConsentState({
      decision: allowed ? 'custom' : 'rejected_non_essential',
      personalizedAds: allowed,
    });
    onSave(next);
    onClose();
  }

  function navigateLegal(path: string) {
    onClose();
    onNavigate(path);
  }

  const symmetricalBtnClass =
    'flex h-10 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 active:scale-[0.98] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      onClick={() => isPreferencesMode && onClose()}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white dark:bg-emerald-800">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="consent-title"
                className="text-sm font-bold text-slate-900 dark:text-zinc-50"
              >
                {isPreferencesMode
                  ? 'Privacy & Consent Settings'
                  : 'Your Privacy Choices'}
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                {COMPLIANCE_CONFIG.appName} · Policy v{COMPLIANCE_CONFIG.policyVersion}
              </p>
            </div>
          </div>
          {isPreferencesMode && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              aria-label="Close privacy settings"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
          Your shifts, rates, and presets stay strictly on this device. No account
          or cloud database is used. On the Free Android tier, Google AdMob may be
          used to serve ads. Non-essential personalized ads remain{' '}
          <strong>off</strong> until you opt in.
        </p>

        {consent.gpcDetected && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200">
            Global Privacy Control (GPC) signal detected. Personalized ads and
            non-essential tracking are automatically turned off.
          </div>
        )}

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-zinc-800 dark:bg-zinc-800/50">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                Essential Device Storage
              </p>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                Saves shifts, settings, active timer, consent status, and offline cache.
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-zinc-700 dark:text-zinc-200">
              Always on
            </span>
          </div>

          {customizing && (
            <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-2.5 dark:border-zinc-700">
              <div>
                <label
                  htmlFor="consent-personalized-ads"
                  className="text-xs font-semibold text-slate-900 dark:text-zinc-100"
                >
                  Personalized Ads (AdMob)
                </label>
                <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                  Allows Google Mobile Ads to personalize Free-tier ads. When off,
                  ads are non-personalized (NPA) on Android and disabled on web.
                </p>
              </div>
              <button
                id="consent-personalized-ads"
                type="button"
                role="switch"
                disabled={consent.gpcDetected}
                aria-checked={consent.gpcDetected ? false : personalizedAds}
                aria-label="Toggle personalized ads"
                onClick={() => setPersonalizedAds((v) => !v)}
                className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
                  !consent.gpcDetected && personalizedAds
                    ? 'bg-emerald-700 dark:bg-emerald-500'
                    : 'bg-slate-400 dark:bg-zinc-600'
                }`}
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    !consent.gpcDetected && personalizedAds
                      ? 'translate-x-5.5'
                      : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
          <button
            type="button"
            onClick={() => navigateLegal('/privacy-policy')}
            className="underline underline-offset-2 hover:text-emerald-950 dark:hover:text-emerald-200"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => navigateLegal('/cookies')}
            className="underline underline-offset-2 hover:text-emerald-950 dark:hover:text-emerald-200"
          >
            Cookies & Storage
          </button>
          <button
            type="button"
            onClick={() => navigateLegal('/grievance')}
            className="underline underline-offset-2 hover:text-emerald-950 dark:hover:text-emerald-200"
          >
            Grievance Redressal
          </button>
        </div>

        {customizing ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={rejectNonEssential}
              className={symmetricalBtnClass}
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={saveCustom}
              className={symmetricalBtnClass}
            >
              Save Choices
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className={symmetricalBtnClass}
            >
              Accept All
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={rejectNonEssential}
              className={symmetricalBtnClass}
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={() => setCustomizing(true)}
              className={`${symmetricalBtnClass} gap-1`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Customize
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className={symmetricalBtnClass}
            >
              Accept All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
