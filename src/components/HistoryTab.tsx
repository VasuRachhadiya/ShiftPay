import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileDown,
  FileSpreadsheet,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { Settings, Shift } from '../types';
import {
  calculateSavedShiftPay,
  formatCurrency,
  formatHours,
  formatMonthLabel,
  formatShiftDate,
  getMonthKey,
  isOvernightShift,
  shiftMonth,
} from '../utils/calculator';
import { exportMonthlyPayslipPdf } from '../utils/pdfExport';
import { exportMonthlyCsv } from '../utils/csvExport';
import { PayBreakdown } from './PayBreakdown';
import { ExportGateModal } from './ExportGateModal';

interface HistoryTabProps {
  shifts: Shift[];
  settings: Settings;
  onUpdateShift: (shift: Shift) => void;
  onDeleteShift: (id: string) => void;
  onOpenUpgrade: () => void;
}

export function HistoryTab({
  shifts,
  settings,
  onUpdateShift,
  onDeleteShift,
  onOpenUpgrade,
}: HistoryTabProps) {
  const [monthKey, setMonthKey] = useState(() => getMonthKey());
  const [jobFilter, setJobFilter] = useState<string>('all');
  const [editing, setEditing] = useState<Shift | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportGateOpen, setExportGateOpen] = useState(false);

  const monthShifts = useMemo(
    () =>
      shifts
        .filter(
          (s) =>
            s.date.startsWith(`${monthKey}-`) &&
            (jobFilter === 'all' || s.jobId === jobFilter)
        )
        .sort(
          (a, b) =>
            b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime)
        ),
    [shifts, monthKey, jobFilter]
  );

  const totals = useMemo(
    () =>
      monthShifts.reduce(
        (acc, s) => {
          const b = calculateSavedShiftPay(s);
          acc.hours += b.totalHours;
          acc.overtimeHours += b.overtimeHours;
          acc.nightHours += b.nightHours;
          acc.pay += b.totalPay;
          acc.count += 1;
          return acc;
        },
        { hours: 0, overtimeHours: 0, nightHours: 0, pay: 0, count: 0 }
      ),
    [monthShifts]
  );

  function runPdfExport() {
    const selectedJobName =
      jobFilter === 'all'
        ? undefined
        : settings.jobs.find((j) => j.id === jobFilter)?.name;
    exportMonthlyPayslipPdf({
      shifts: monthShifts,
      monthKey,
      currency: settings.currency,
      isPro: settings.isPro,
      jobLabel: selectedJobName,
    });
  }

  function handleExportPdfClick() {
    if (monthShifts.length === 0) return;
    if (settings.isPro) {
      runPdfExport();
      return;
    }
    setExportGateOpen(true);
  }

  function handleExportCsvClick() {
    if (monthShifts.length === 0) return;
    if (!settings.isPro) {
      onOpenUpgrade();
      return;
    }
    exportMonthlyCsv(monthShifts, monthKey);
  }

  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const b = calculateSavedShiftPay(editing);
    if (b.totalMinutes <= 0) return;
    onUpdateShift({
      ...editing,
      breakMinutes: Math.max(0, Math.round(editing.breakMinutes)),
      note: editing.note?.trim() || undefined,
    });
    setEditing(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-2 py-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setMonthKey((k) => shiftMonth(k, -1))}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-800"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
          {formatMonthLabel(monthKey)}
        </span>
        <button
          type="button"
          onClick={() => setMonthKey((k) => shiftMonth(k, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-800"
          aria-label="Next month"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {settings.jobs.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setJobFilter('all')}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              jobFilter === 'all'
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            All jobs
          </button>
          {settings.jobs.map((job) => (
            <button
              key={job.id}
              type="button"
              onClick={() => setJobFilter(job.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                jobFilter === job.id
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {job.name}
            </button>
          ))}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Estimated Gross Pay
        </p>
        <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
          {formatCurrency(totals.pay, settings.currency)}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 dark:border-zinc-800">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Total Hours
            </p>
            <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              {formatHours(totals.hours)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Total Overtime
            </p>
            <p className="text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {formatHours(totals.overtimeHours)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              {totals.nightHours > 0 ? 'Night Hours' : 'Shifts'}
            </p>
            <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              {totals.nightHours > 0 ? formatHours(totals.nightHours) : totals.count}
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-zinc-800">
          <button
            type="button"
            disabled={monthShifts.length === 0}
            onClick={handleExportPdfClick}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-400 dark:text-zinc-950"
          >
            <FileDown className="h-4 w-4 shrink-0" />
            <span className="truncate">Export Monthly Payslip (PDF)</span>
          </button>
          <button
            type="button"
            disabled={monthShifts.length === 0}
            onClick={handleExportCsvClick}
            className="flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            title={settings.isPro ? 'Export CSV' : 'CSV Export (Pro)'}
          >
            {settings.isPro ? (
              <FileSpreadsheet className="h-4 w-4" />
            ) : (
              <Crown className="h-3.5 w-3.5 text-amber-500" />
            )}
            CSV
          </button>
        </div>
      </section>

      <section className="space-y-2">
        {monthShifts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-zinc-800">
            <CalendarDays className="h-7 w-7 text-slate-300 dark:text-zinc-600" />
            <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              No shifts in {formatMonthLabel(monthKey)}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {monthShifts.map((shift) => {
              if (editing?.id === shift.id) {
                const editBreakdown = calculateSavedShiftPay(editing);
                return (
                  <li
                    key={shift.id}
                    className="rounded-2xl border border-emerald-500/60 bg-white p-3.5 shadow-sm dark:bg-zinc-900"
                  >
                    <form onSubmit={saveEdit} className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          aria-label="Shift date"
                          value={editing.date}
                          onChange={(e) =>
                            setEditing({ ...editing, date: e.target.value })
                          }
                          required
                          className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        />
                        <input
                          type="time"
                          aria-label="Shift start time"
                          value={editing.startTime}
                          onChange={(e) =>
                            setEditing({ ...editing, startTime: e.target.value })
                          }
                          required
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        />
                        <input
                          type="time"
                          aria-label="Shift end time"
                          value={editing.endTime}
                          onChange={(e) =>
                            setEditing({ ...editing, endTime: e.target.value })
                          }
                          required
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        />
                        <input
                          type="number"
                          aria-label="Unpaid break minutes"
                          min={0}
                          max={600}
                          value={editing.breakMinutes}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              breakMinutes: Number(e.target.value) || 0,
                            })
                          }
                          placeholder="Break (min)"
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({ ...editing, isHoliday: !editing.isHoliday })
                          }
                          className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                            editing.isHoliday
                              ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {editing.isHoliday
                            ? `Holiday (${editing.holidayMultiplier}x)`
                            : 'Regular Day'}
                        </button>
                      </div>

                      {settings.jobs.length > 1 && (
                        <select
                          aria-label="Job profile"
                          value={editing.jobId}
                          onChange={(e) => {
                            const found = settings.jobs.find(
                              (j) => j.id === e.target.value
                            );
                            if (found) {
                              setEditing({
                                ...editing,
                                jobId: found.id,
                                jobName: found.name,
                                hourlyRate: found.hourlyRate,
                                standardDailyHours: found.standardDailyHours,
                                overtimeMultiplier: found.overtimeMultiplier,
                                holidayMultiplier: found.holidayMultiplier,
                                nightBonusPerHour: found.nightBonusPerHour,
                              });
                            }
                          }}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        >
                          {!settings.jobs.some((j) => j.id === editing.jobId) && (
                            <option value={editing.jobId}>
                              {editing.jobName} ({formatCurrency(editing.hourlyRate, settings.currency)}/h)
                            </option>
                          )}
                          {settings.jobs.map((j) => (
                            <option key={j.id} value={j.id}>
                              {j.name} ({formatCurrency(j.hourlyRate, settings.currency)}/h)
                            </option>
                          ))}
                        </select>
                      )}

                      <input
                        type="text"
                        aria-label="Shift note"
                        value={editing.note ?? ''}
                        onChange={(e) =>
                          setEditing({ ...editing, note: e.target.value })
                        }
                        placeholder="Note"
                        maxLength={80}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                      />

                      <PayBreakdown
                        breakdown={editBreakdown}
                        currency={settings.currency}
                        isHoliday={editing.isHoliday}
                        compact
                      />

                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={editBreakdown.totalMinutes <= 0}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-emerald-500 dark:text-zinc-950"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              const b = calculateSavedShiftPay(shift);
              const confirming = confirmDeleteId === shift.id;

              return (
                <li
                  key={shift.id}
                  className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                          {formatShiftDate(shift.date)}
                        </p>
                        {settings.jobs.length > 1 && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {shift.jobName}
                          </span>
                        )}
                        {shift.isHoliday && (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                            Holiday {shift.holidayMultiplier}x
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-slate-500 dark:text-zinc-400">
                        <span>
                          {shift.startTime} – {shift.endTime}
                        </span>
                        {isOvernightShift(shift.startTime, shift.endTime) && (
                          <span className="rounded bg-amber-100 px-1 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            +1d
                          </span>
                        )}
                        <span>· {formatHours(b.totalHours)}</span>
                        {shift.breakMinutes > 0 && (
                          <span>· {shift.breakMinutes}m break</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-zinc-400">
                        Base {formatCurrency(b.basePay, settings.currency)}
                        {b.overtimePay > 0
                          ? ` · OT ${formatCurrency(b.overtimePay, settings.currency)} (${formatHours(b.overtimeHours)})`
                          : ''}
                        {b.nightBonus > 0
                          ? ` · Night ${formatCurrency(b.nightBonus, settings.currency)} (${formatHours(b.nightHours)})`
                          : ''}
                      </p>
                      {shift.note && (
                        <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-zinc-400">
                          {shift.note}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(b.totalPay, settings.currency)}
                      </span>
                      {confirming ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteShift(shift.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md bg-slate-100 p-0.5 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                            aria-label="Cancel delete"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setEditing({ ...shift });
                            }}
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                            aria-label="Edit shift"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(shift.id)}
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                            aria-label="Delete shift"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ExportGateModal
        open={exportGateOpen}
        onClose={() => setExportGateOpen(false)}
        onRewardEarned={runPdfExport}
        onOpenUpgrade={onOpenUpgrade}
      />
    </div>
  );
}
