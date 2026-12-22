import type { JobProfile, Shift, ShiftBreakdown } from '../types';

export const NIGHT_START_MINUTES = 22 * 60;
export const NIGHT_END_MINUTES = 6 * 60;
const DAY_MINUTES = 24 * 60;

const NIGHT_WINDOWS: [number, number][] = [
  [0, NIGHT_END_MINUTES],
  [NIGHT_START_MINUTES, DAY_MINUTES + NIGHT_END_MINUTES],
  [DAY_MINUTES + NIGHT_START_MINUTES, DAY_MINUTES * 2],
];

export type PayRateConfig = Pick<
  JobProfile,
  | 'hourlyRate'
  | 'standardDailyHours'
  | 'overtimeMultiplier'
  | 'holidayMultiplier'
  | 'nightBonusPerHour'
>;

export interface ShiftCalculationInput {
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  isHoliday: boolean;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return Math.max(0, Math.min(23, h)) * 60 + Math.max(0, Math.min(59, m));
}

export function isOvernightShift(startTime: string, endTime: string): boolean {
  return parseTime(endTime) < parseTime(startTime);
}

function calcRawNightMinutes(start: number, end: number): number {
  let overlap = 0;
  for (const [wStart, wEnd] of NIGHT_WINDOWS) {
    const lo = Math.max(start, wStart);
    const hi = Math.min(end, wEnd);
    if (hi > lo) overlap += hi - lo;
  }
  return overlap;
}

export function calculateShiftPay(
  input: ShiftCalculationInput,
  rates: PayRateConfig
): ShiftBreakdown {
  const start = parseTime(input.startTime);
  let end = parseTime(input.endTime);
  const overnight = end < start;

  const baseMultiplier = input.isHoliday ? Math.max(1, rates.holidayMultiplier) : 1;
  const overtimeMultiplier = input.isHoliday
    ? Math.max(baseMultiplier, rates.overtimeMultiplier)
    : Math.max(1, rates.overtimeMultiplier);

  if (start === end) {
    return {
      totalMinutes: 0,
      totalHours: 0,
      regularHours: 0,
      overtimeHours: 0,
      nightHours: 0,
      basePay: 0,
      overtimePay: 0,
      nightBonus: 0,
      totalPay: 0,
      isOvernight: false,
      baseMultiplier,
      overtimeMultiplier,
    };
  }

  if (overnight) end += DAY_MINUTES;

  const spanMinutes = end - start;
  const safeBreak = Number.isFinite(input.breakMinutes)
    ? Math.max(0, Math.min(spanMinutes, input.breakMinutes))
    : 0;
  const totalMinutes = Math.max(0, spanMinutes - safeBreak);
  const totalHours = totalMinutes / 60;

  const stdHours = Number.isFinite(rates.standardDailyHours)
    ? Math.max(0, rates.standardDailyHours)
    : 8;
  const hourlyRate = Number.isFinite(rates.hourlyRate) ? Math.max(0, rates.hourlyRate) : 0;
  const nightBonusRate = Number.isFinite(rates.nightBonusPerHour)
    ? Math.max(0, rates.nightBonusPerHour)
    : 0;

  const regularHours = Math.min(totalHours, stdHours);
  const overtimeHours = Math.max(0, totalHours - stdHours);

  const rawNightMinutes = calcRawNightMinutes(start, end);
  const nightMinutes =
    spanMinutes > 0 ? rawNightMinutes * (totalMinutes / spanMinutes) : 0;
  const nightHours = nightMinutes / 60;

  const basePay = round2(regularHours * hourlyRate * baseMultiplier);
  const overtimePay = round2(overtimeHours * hourlyRate * overtimeMultiplier);
  const nightBonus = round2(nightHours * nightBonusRate);
  const totalPay = round2(basePay + overtimePay + nightBonus);

  return {
    totalMinutes,
    totalHours,
    regularHours,
    overtimeHours,
    nightHours,
    basePay,
    overtimePay,
    nightBonus,
    totalPay,
    isOvernight: overnight,
    baseMultiplier,
    overtimeMultiplier,
  };
}

export function calculateSavedShiftPay(shift: Shift): ShiftBreakdown {
  return calculateShiftPay(
    {
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      breakMinutes: shift.breakMinutes,
      isHoliday: shift.isHoliday,
    },
    shift
  );
}

export function formatCurrency(amount: number, currency: string): string {
  const value = Number.isFinite(amount) ? amount : 0;
  const locale = currency === '₹' ? 'en-IN' : undefined;
  return `${currency}${value.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatHours(hours: number): string {
  const safe = Math.max(0, Number.isFinite(hours) ? hours : 0);
  return `${safe.toFixed(2).replace(/\.?0+$/, '')}h`;
}

export function formatDuration(minutes: number): string {
  const rounded = Math.max(0, Math.round(minutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatElapsed(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toLocalTimeString(date: Date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  return getMonthKey(new Date(y, m - 1 + delta, 1));
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function formatShiftDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
