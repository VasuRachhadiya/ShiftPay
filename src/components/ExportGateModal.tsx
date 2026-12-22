import { useEffect, useState } from 'react';
import { Crown, FileDown, PlayCircle, X } from 'lucide-react';
import {
  isNativePlatform,
  showRewardedExportAd,
} from '../services/monetization';

interface ExportGateModalProps {
  open: boolean;
  onClose: () => void;
  onRewardEarned: () => void;
  onOpenUpgrade: () => void;
}

export function ExportGateModal({
  open,
  onClose,
  onRewardEarned,
  onOpenUpgrade,
}: ExportGateModalProps) {
  const [watching, setWatching] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(2);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setWatching(false);
      setSecondsLeft(2);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!watching || isNativePlatform()) return;
    if (secondsLeft <= 0) {
      setWatching(false);
      onRewardEarned();
      onClose();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [watching, secondsLeft, onRewardEarned, onClose]);

  useEffect(() => {
    if (!open || watching) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, watching, onClose]);

  if (!open) return null;

  async function handleWatchAd() {
    setError(null);
    setWatching(true);

    if (!isNativePlatform()) {
      setSecondsLeft(2);
      return;
    }

    const result = await showRewardedExportAd();
    setWatching(false);
    if (result.rewarded) {
      onRewardEarned();
      onClose();
      return;
    }
    setError(result.error ?? 'Could not complete ad. Please try again.');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-gate-title"
      onClick={() => !watching && onClose()}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <FileDown className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="export-gate-title"
                className="text-base font-bold text-slate-900 dark:text-zinc-50"
              >
                Export Monthly Payslip
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Free PDFs include a small ShiftPay watermark
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={watching}
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 disabled:opacity-40 dark:text-zinc-500 dark:hover:bg-zinc-800"
            aria-label="Close export dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {watching && !isNativePlatform() && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-zinc-700 dark:bg-zinc-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-zinc-500">
              Test Rewarded Ad Preview
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-zinc-100">
              Unlocking PDF in {secondsLeft}s...
            </p>
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="space-y-2">
          <button
            type="button"
            disabled={watching}
            onClick={handleWatchAd}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60 dark:bg-emerald-400 dark:text-zinc-950"
          >
            <PlayCircle className="h-4 w-4" />
            {watching ? 'Loading ad...' : 'Watch a short ad to export PDF'}
          </button>
          <button
            type="button"
            disabled={watching}
            onClick={() => {
              onClose();
              onOpenUpgrade();
            }}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 text-sm font-semibold text-amber-950 transition hover:bg-amber-100 active:scale-[0.98] disabled:opacity-60 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
          >
            <Crown className="h-4 w-4" />
            Upgrade to Pro (No Ads &amp; No Watermark)
          </button>
          <button
            type="button"
            disabled={watching}
            onClick={onClose}
            className="flex h-9 w-full items-center justify-center rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
