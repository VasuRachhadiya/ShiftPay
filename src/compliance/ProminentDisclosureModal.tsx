// Legal templates should be reviewed by qualified counsel before commercial launch.
import { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';

interface ProminentDisclosureModalProps {
  open: boolean;
  permissionName: string;
  dataAccessed: string;
  purpose: string;
  onContinue: () => void;
  onDecline: () => void;
}

export function ProminentDisclosureModal({
  open,
  permissionName,
  dataAccessed,
  purpose,
  onContinue,
  onDecline,
}: ProminentDisclosureModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onDecline();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onDecline]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclosure-title"
      onClick={onDecline}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2
            id="disclosure-title"
            className="text-sm font-bold text-slate-900 dark:text-zinc-50"
          >
            Permission Disclosure: {permissionName}
          </h2>
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
          <p>
            <strong>What is accessed:</strong> {dataAccessed}
          </p>
          <p>
            <strong>Why it is needed:</strong> {purpose}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-zinc-400">
            You can deny this permission and still use ShiftPay&apos;s core shift
            logging and paycheck calculator.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDecline}
            className="flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            Not Now
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex h-10 items-center justify-center rounded-xl bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-800 dark:hover:bg-emerald-700"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
