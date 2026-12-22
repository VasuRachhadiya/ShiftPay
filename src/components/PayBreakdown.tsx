import type { ShiftBreakdown } from '../types';
import { formatCurrency, formatHours } from '../utils/calculator';

interface PayBreakdownProps {
  breakdown: ShiftBreakdown;
  currency: string;
  isHoliday: boolean;
  compact?: boolean;
}

export function PayBreakdown({
  breakdown,
  currency,
  isHoliday,
  compact = false,
}: PayBreakdownProps) {
  const valid = breakdown.totalMinutes > 0;

  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-slate-50/80 dark:border-zinc-700/70 dark:bg-zinc-800/60 ${
        compact ? 'p-2.5 text-xs' : 'p-3 text-xs'
      }`}
    >
      <div className="grid grid-cols-3 gap-2 pb-2.5 border-b border-slate-200/70 dark:border-zinc-700/60">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Regular</p>
          <p className="font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
            {formatHours(breakdown.regularHours)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Overtime</p>
          <p
            className={`font-semibold tabular-nums ${
              breakdown.overtimeHours > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-900 dark:text-zinc-100'
            }`}
          >
            {formatHours(breakdown.overtimeHours)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Night</p>
          <p
            className={`font-semibold tabular-nums ${
              breakdown.nightHours > 0
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-900 dark:text-zinc-100'
            }`}
          >
            {formatHours(breakdown.nightHours)}
          </p>
        </div>
      </div>

      <div className="space-y-1 pt-2.5">
        <div className="flex items-center justify-between text-slate-600 dark:text-zinc-300">
          <span>
            Base Pay
            {isHoliday && (
              <span className="ml-1 rounded bg-rose-100 px-1 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                {breakdown.baseMultiplier}x
              </span>
            )}
          </span>
          <span className="tabular-nums font-medium">
            {formatCurrency(breakdown.basePay, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between text-slate-600 dark:text-zinc-300">
          <span>
            Overtime Pay
            <span className="ml-1 text-[10px] text-slate-400 dark:text-zinc-500">
              {breakdown.overtimeMultiplier}x
            </span>
          </span>
          <span className="tabular-nums font-medium">
            {formatCurrency(breakdown.overtimePay, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between text-slate-600 dark:text-zinc-300">
          <span>Night Bonus</span>
          <span className="tabular-nums font-medium">
            {formatCurrency(breakdown.nightBonus, currency)}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 dark:border-zinc-700/60">
        <span className="font-semibold text-slate-700 dark:text-zinc-200">
          {valid ? `Total (${formatHours(breakdown.totalHours)})` : 'Invalid duration'}
        </span>
        <span
          className={`font-bold tabular-nums text-emerald-700 dark:text-emerald-400 ${
            compact ? 'text-sm' : 'text-base'
          }`}
        >
          {formatCurrency(breakdown.totalPay, currency)}
        </span>
      </div>
    </div>
  );
}
