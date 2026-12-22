import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Moon,
  Play,
  Plus,
  Square,
  Trash2,
  Undo2,
  X,
  Zap,
} from 'lucide-react';
import type { ActiveShift, JobProfile, Settings, Shift, ShiftPreset } from '../types';
import {
  calculateSavedShiftPay,
  calculateShiftPay,
  createId,
  formatCurrency,
  formatDuration,
  formatElapsed,
  formatHours,
  formatShiftDate,
  isOvernightShift,
  toLocalDateString,
  toLocalTimeString,
} from '../utils/calculator';
import { PayBreakdown } from './PayBreakdown';

interface TodayTabProps {
  shifts: Shift[];
  settings: Settings;
  activeShift: ActiveShift | null;
  onAddShift: (shift: Shift) => void;
  onDeleteShift: (id: string) => void;
  onSetActiveShift: (active: ActiveShift | null) => void;
  onSelectActiveJob: (jobId: string) => void;
}

const BREAK_PRESETS = [0, 15, 30, 45, 60];

function buildShiftFromJob(
  job: JobProfile,
  date: string,
  startTime: string,
  endTime: string,
  breakMinutes: number,
  isHoliday: boolean,
  note?: string
): Shift {
  return {
    id: createId(),
    date,
    startTime,
    endTime,
    breakMinutes: Math.max(0, Math.round(breakMinutes)),
    isHoliday,
    jobId: job.id,
    jobName: job.name,
    hourlyRate: job.hourlyRate,
    standardDailyHours: job.standardDailyHours,
    overtimeMultiplier: job.overtimeMultiplier,
    holidayMultiplier: job.holidayMultiplier,
    nightBonusPerHour: job.nightBonusPerHour,
    note: note?.trim() || undefined,
  };
}

export function TodayTab({
  shifts,
  settings,
  activeShift,
  onAddShift,
  onDeleteShift,
  onSetActiveShift,
  onSelectActiveJob,
}: TodayTabProps) {
  const today = toLocalDateString();
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:30');
  const [breakMinutes, setBreakMinutes] = useState(30);
  const [isHoliday, setIsHoliday] = useState(false);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; undoId?: string } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectedJob =
    settings.jobs.find((j) => j.id === settings.activeJobId) ?? settings.jobs[0];

  const activeJob = activeShift
    ? (settings.jobs.find((j) => j.id === activeShift.jobId) ?? selectedJob)
    : selectedJob;

  useEffect(() => {
    if (!activeShift) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeShift]);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(t);
  }, [feedback]);

  const preview = useMemo(
    () =>
      calculateShiftPay(
        { date, startTime, endTime, breakMinutes, isHoliday },
        selectedJob
      ),
    [date, startTime, endTime, breakMinutes, isHoliday, selectedJob]
  );

  const dayShifts = useMemo(
    () =>
      shifts
        .filter((s) => s.date === date)
        .sort((a, b) => b.startTime.localeCompare(a.startTime)),
    [shifts, date]
  );

  const dayTotals = useMemo(
    () =>
      dayShifts.reduce(
        (acc, s) => {
          const b = calculateSavedShiftPay(s);
          acc.minutes += b.totalMinutes;
          acc.overtimeHours += b.overtimeHours;
          acc.pay += b.totalPay;
          return acc;
        },
        { minutes: 0, overtimeHours: 0, pay: 0 }
      ),
    [dayShifts]
  );

  const elapsedSeconds = activeShift
    ? Math.max(0, Math.floor((now - Date.parse(activeShift.startedAt)) / 1000))
    : 0;

  const activeLiveBreakdown = useMemo(() => {
    if (!activeShift) return null;
    const start = new Date(activeShift.startedAt);
    const current = new Date(now);
    return calculateShiftPay(
      {
        date: toLocalDateString(start),
        startTime: toLocalTimeString(start),
        endTime: toLocalTimeString(current),
        breakMinutes: 0,
        isHoliday: activeShift.isHoliday,
      },
      activeJob
    );
  }, [activeShift, now, activeJob]);

  function handleClockIn() {
    onSetActiveShift({
      startedAt: new Date().toISOString(),
      jobId: selectedJob.id,
      isHoliday,
    });
    setFeedback(null);
  }

  function handleClockOut() {
    if (!activeShift) return;
    const start = new Date(activeShift.startedAt);
    const end = new Date();
    const startStr = toLocalTimeString(start);
    const endStr = toLocalTimeString(end);
    const calc = calculateShiftPay(
      {
        date: toLocalDateString(start),
        startTime: startStr,
        endTime: endStr,
        breakMinutes: 0,
        isHoliday: activeShift.isHoliday,
      },
      activeJob
    );

    if (calc.totalMinutes < 1) {
      setFeedback({ text: 'Under 1 minute — use manual form or cancel' });
      return;
    }

    const shift = buildShiftFromJob(
      activeJob,
      toLocalDateString(start),
      startStr,
      endStr,
      0,
      activeShift.isHoliday,
      'Clocked shift'
    );
    onAddShift(shift);
    setDate(shift.date);
    onSetActiveShift(null);
    setFeedback({
      text: `Saved ${formatDuration(calc.totalMinutes)} (${formatCurrency(calc.totalPay, settings.currency)})`,
      undoId: shift.id,
    });
  }

  function handlePresetTap(preset: ShiftPreset) {
    const calc = calculateShiftPay(
      {
        date,
        startTime: preset.startTime,
        endTime: preset.endTime,
        breakMinutes: preset.breakMinutes,
        isHoliday: preset.isHoliday,
      },
      selectedJob
    );
    if (calc.totalMinutes <= 0) return;

    const shift = buildShiftFromJob(
      selectedJob,
      date,
      preset.startTime,
      preset.endTime,
      preset.breakMinutes,
      preset.isHoliday,
      preset.name
    );
    onAddShift(shift);
    setFeedback({
      text: `Added ${preset.name} · ${formatCurrency(calc.totalPay, settings.currency)}`,
      undoId: shift.id,
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (preview.totalMinutes <= 0) return;

    const shift = buildShiftFromJob(
      selectedJob,
      date,
      startTime,
      endTime,
      breakMinutes,
      isHoliday,
      note
    );
    onAddShift(shift);
    setNote('');
    setFeedback({
      text: `Logged ${formatCurrency(preview.totalPay, settings.currency)}`,
      undoId: shift.id,
    });
  }

  const presetCols =
    settings.presets.length >= 3
      ? 'grid-cols-3'
      : settings.presets.length === 2
        ? 'grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-emerald-700 p-4 text-white shadow-sm dark:bg-emerald-800">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-100">
              {date === today ? 'Earned today' : `Earned · ${formatShiftDate(date)}`}
              {settings.jobs.length > 1 ? ` · ${selectedJob.name}` : ''}
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
              {formatCurrency(dayTotals.pay, settings.currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-emerald-100">Worked</p>
            <p className="mt-1 text-base font-semibold tabular-nums">
              {formatDuration(dayTotals.minutes)}
            </p>
            <p className="text-xs text-emerald-100 tabular-nums">
              {dayTotals.overtimeHours > 0
                ? `${formatHours(dayTotals.overtimeHours)} OT`
                : `${dayShifts.length} ${dayShifts.length === 1 ? 'shift' : 'shifts'}`}
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-white/20 pt-3">
          {activeShift ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-50">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  <span className="truncate">
                    {activeJob.name}
                    {activeShift.isHoliday ? ` · ${activeJob.holidayMultiplier}x` : ''}
                    {' · '}
                    {formatCurrency(activeLiveBreakdown?.totalPay ?? 0, settings.currency)}
                  </span>
                </div>
                <p className="mt-0.5 text-xl font-bold tracking-tight tabular-nums">
                  {formatElapsed(elapsedSeconds)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetActiveShift(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition active:scale-95 hover:bg-white/25"
                  aria-label="Cancel timer"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClockOut}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-sm font-semibold text-emerald-700 transition active:scale-95"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Clock Out
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-xs text-emerald-50">
                {selectedJob.name} · {formatCurrency(selectedJob.hourlyRate, settings.currency)}/h
                {isHoliday ? ` · ${selectedJob.holidayMultiplier}x Holiday` : ''}
              </p>
              <button
                type="button"
                onClick={handleClockIn}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-sm font-semibold text-emerald-700 transition active:scale-95"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Clock In
              </button>
            </div>
          )}
        </div>
      </section>

      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
          <span className="flex items-center gap-1.5 truncate">
            <Check className="h-3.5 w-3.5 shrink-0" />
            {feedback.text}
          </span>
          {feedback.undoId && (
            <button
              type="button"
              onClick={() => {
                onDeleteShift(feedback.undoId!);
                setFeedback(null);
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white active:scale-95"
            >
              <Undo2 className="h-3 w-3" />
              Undo
            </button>
          )}
        </div>
      )}

      {settings.jobs.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {settings.jobs.map((job) => {
            const active = job.id === selectedJob.id;
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => onSelectActiveJob(job.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {job.name} · {formatCurrency(job.hourlyRate, settings.currency)}/h
              </button>
            );
          })}
        </div>
      )}

      {settings.presets.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <Zap className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
              One-tap presets
            </h2>
          </div>
          <div className={`grid gap-2 ${presetCols}`}>
            {settings.presets.map((preset) => {
              const pCalc = calculateShiftPay(
                {
                  date,
                  startTime: preset.startTime,
                  endTime: preset.endTime,
                  breakMinutes: preset.breakMinutes,
                  isHoliday: preset.isHoliday,
                },
                selectedJob
              );
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetTap(preset)}
                  className="flex flex-col items-start rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-sm transition active:scale-[0.97] hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500/60"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-zinc-100">
                      {preset.name}
                    </span>
                    {pCalc.nightHours > 0 && (
                      <Moon className="h-3 w-3 shrink-0 text-indigo-500 dark:text-indigo-400" />
                    )}
                  </div>
                  <span className="mt-0.5 text-[10px] tabular-nums text-slate-500 dark:text-zinc-400">
                    {preset.startTime}–{preset.endTime}
                    {pCalc.isOvernight ? ' +1d' : ''}
                  </span>
                  <span className="mt-1.5 text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(pCalc.totalPay, settings.currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Log shift
          </h2>
          <span className="text-[11px] text-slate-600 dark:text-zinc-400">
            Night window: 22:00–06:00
          </span>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Date
          </span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Start time
            </span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </label>
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-zinc-400">
              <span>End time</span>
              {preview.isOvernight && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  +1d
                </span>
              )}
            </span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Unpaid break (min)
            </span>
            <input
              type="number"
              min={0}
              max={600}
              aria-label="Unpaid break minutes"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div className="flex gap-1.5">
            {BREAK_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBreakMinutes(preset)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium tabular-nums transition ${
                  breakMinutes === preset
                    ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {preset}m
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isHoliday}
          onClick={() => setIsHoliday((v) => !v)}
          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
            isHoliday
              ? 'border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/15'
              : 'border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800/70'
          }`}
        >
          <div>
            <p
              className={`text-xs font-semibold ${
                isHoliday
                  ? 'text-rose-800 dark:text-rose-200'
                  : 'text-slate-700 dark:text-zinc-200'
              }`}
            >
              Holiday / Double Pay
            </p>
            <p
              className={`text-[11px] ${
                isHoliday
                  ? 'text-rose-600 dark:text-rose-300'
                  : 'text-slate-500 dark:text-zinc-400'
              }`}
            >
              Applies {selectedJob.holidayMultiplier}x rate to this shift
            </p>
          </div>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
              isHoliday ? 'bg-rose-500' : 'bg-slate-300 dark:bg-zinc-600'
            }`}
          >
            <span
              className={`mt-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                isHoliday ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </span>
        </button>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Shift note"
          placeholder="Optional note"
          maxLength={80}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-400"
        />

        <PayBreakdown
          breakdown={preview}
          currency={settings.currency}
          isHoliday={isHoliday}
        />

        <button
          type="submit"
          disabled={preview.totalMinutes <= 0}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
        >
          <Plus className="h-4 w-4" />
          Log Shift · {formatCurrency(preview.totalPay, settings.currency)}
        </button>
      </form>

      <section className="space-y-2">
        <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
          {date === today ? "Today's shifts" : `Shifts · ${formatShiftDate(date)}`}
        </h3>
        {dayShifts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-600 dark:border-zinc-700 dark:text-zinc-400">
            No shifts logged for this day yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {dayShifts.map((shift) => {
              const b = calculateSavedShiftPay(shift);
              const confirming = confirmDeleteId === shift.id;
              return (
                <li
                  key={shift.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium tabular-nums text-slate-900 dark:text-zinc-100">
                      <span>
                        {shift.startTime} – {shift.endTime}
                      </span>
                      {isOvernightShift(shift.startTime, shift.endTime) && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          +1d
                        </span>
                      )}
                      {shift.isHoliday && (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                          {shift.holidayMultiplier}x
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-zinc-400">
                      {formatHours(b.totalHours)}
                      {b.overtimeHours > 0 ? ` · ${formatHours(b.overtimeHours)} OT` : ''}
                      {b.nightHours > 0 ? ` · ${formatHours(b.nightHours)} night` : ''}
                      {shift.note ? ` · ${shift.note}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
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
                          className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-medium text-white"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-slate-100 p-1 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                          aria-label="Cancel delete"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(shift.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                        aria-label="Delete shift"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
