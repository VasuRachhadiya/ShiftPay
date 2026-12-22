import { useEffect, useState } from 'react';
import {
  Ban,
  Briefcase,
  Crown,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  PRO_PRICE_LABEL,
  purchasePro,
  restorePurchases,
} from '../services/monetization';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  onUnlockPro: () => void;
}

const BENEFITS = [
  { icon: Ban, title: 'No Ads', desc: 'Removes banner and rewarded export ads' },
  {
    icon: FileText,
    title: 'No PDF Watermark',
    desc: 'Clean, unbranded A4 monthly payslips',
  },
  {
    icon: Briefcase,
    title: 'Unlimited Job Profiles',
    desc: 'Track multiple employers and pay rules',
  },
  {
    icon: FileSpreadsheet,
    title: 'CSV Export',
    desc: 'Download monthly logs for spreadsheets',
  },
];

export function UpgradeModal({ open, onClose, onUnlockPro }: UpgradeModalProps) {
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleBuy() {
    setBusy('buy');
    setStatus(null);
    const result = await purchasePro();
    setBusy(null);
    if (result.success && result.isPro) {
      onUnlockPro();
      onClose();
      return;
    }
    setStatus(result.message);
  }

  async function handleRestore() {
    setBusy('restore');
    setStatus(null);
    const result = await restorePurchases();
    setBusy(null);
    if (result.success && result.isPro) {
      onUnlockPro();
      onClose();
      return;
    }
    setStatus(result.message);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="upgrade-title"
                className="text-base font-bold text-slate-900 dark:text-zinc-50"
              >
                Upgrade to Pro
              </h2>
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                One-Time {PRO_PRICE_LABEL}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Close upgrade dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-2.5">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <li
              key={title}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                  {title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {desc}
                </p>
              </div>
            </li>
          ))}
        </ul>

        {status && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
            {status}
          </p>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleBuy}
            disabled={busy !== null}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 active:scale-[0.98] disabled:opacity-60"
          >
            <Crown className="h-4 w-4" />
            {busy === 'buy'
              ? 'Connecting...'
              : `Unlock Pro · ${PRO_PRICE_LABEL}`}
          </button>
          <button
            type="button"
            onClick={handleRestore}
            disabled={busy !== null}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {busy === 'restore' ? 'Checking...' : 'Restore purchases'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-full items-center justify-center rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}
