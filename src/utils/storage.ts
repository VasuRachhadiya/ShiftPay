import type { ActiveShift, JobProfile, Settings, Shift, ShiftPreset, Theme } from '../types';

const KEYS = {
  shifts: 'shiftpay_shifts',
  settings: 'shiftpay_settings',
  active: 'shiftpay_active',
} as const;

export const MAX_PRESETS = 3;
export const FREE_MAX_JOBS = 1;

export function createDefaultJob(id = 'default', name = 'Primary Job'): JobProfile {
  return {
    id,
    name,
    hourlyRate: 250,
    standardDailyHours: 8,
    overtimeMultiplier: 1.5,
    holidayMultiplier: 2,
    nightBonusPerHour: 50,
  };
}

export const DEFAULT_PRESETS: ShiftPreset[] = [
  {
    id: 'morning-8h',
    name: 'Morning 8h',
    startTime: '06:00',
    endTime: '14:30',
    breakMinutes: 30,
    isHoliday: false,
  },
  {
    id: 'night-8h',
    name: 'Night 8h',
    startTime: '22:00',
    endTime: '06:00',
    breakMinutes: 0,
    isHoliday: false,
  },
  {
    id: 'double-12h',
    name: 'Double 12h',
    startTime: '08:00',
    endTime: '20:30',
    breakMinutes: 30,
    isHoliday: false,
  },
];

function detectSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getDefaultSettings(): Settings {
  const defaultJob = createDefaultJob();
  return {
    currency: '₹',
    theme: detectSystemTheme(),
    isPro: false,
    jobs: [defaultJob],
    activeJobId: defaultJob.id,
    presets: DEFAULT_PRESETS.map((p) => ({ ...p })),
  };
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    return;
  }
}

function isNonNegativeNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

function isValidJob(value: unknown): value is JobProfile {
  if (!value || typeof value !== 'object') return false;
  const j = value as JobProfile;
  return (
    typeof j.id === 'string' &&
    typeof j.name === 'string' &&
    isNonNegativeNumber(j.hourlyRate) &&
    isNonNegativeNumber(j.standardDailyHours) &&
    isNonNegativeNumber(j.overtimeMultiplier) &&
    isNonNegativeNumber(j.holidayMultiplier) &&
    isNonNegativeNumber(j.nightBonusPerHour)
  );
}

function isValidPreset(value: unknown): value is ShiftPreset {
  if (!value || typeof value !== 'object') return false;
  const p = value as ShiftPreset;
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.startTime === 'string' &&
    typeof p.endTime === 'string' &&
    isNonNegativeNumber(p.breakMinutes) &&
    typeof p.isHoliday === 'boolean'
  );
}

function isValidShift(value: unknown): value is Shift {
  if (!value || typeof value !== 'object') return false;
  const s = value as Shift;
  return (
    typeof s.id === 'string' &&
    typeof s.date === 'string' &&
    typeof s.startTime === 'string' &&
    typeof s.endTime === 'string' &&
    isNonNegativeNumber(s.breakMinutes) &&
    isNonNegativeNumber(s.hourlyRate)
  );
}

function normalizeShift(raw: Shift): Shift {
  return {
    id: raw.id,
    date: raw.date,
    startTime: raw.startTime,
    endTime: raw.endTime,
    breakMinutes: raw.breakMinutes,
    isHoliday: raw.isHoliday === true,
    jobId: typeof raw.jobId === 'string' ? raw.jobId : 'default',
    jobName: typeof raw.jobName === 'string' ? raw.jobName : 'Primary Job',
    hourlyRate: raw.hourlyRate,
    standardDailyHours: isNonNegativeNumber(raw.standardDailyHours)
      ? raw.standardDailyHours
      : 8,
    overtimeMultiplier: isNonNegativeNumber(raw.overtimeMultiplier)
      ? raw.overtimeMultiplier
      : 1.5,
    holidayMultiplier: isNonNegativeNumber(raw.holidayMultiplier)
      ? raw.holidayMultiplier
      : 2,
    nightBonusPerHour: isNonNegativeNumber(raw.nightBonusPerHour)
      ? raw.nightBonusPerHour
      : 0,
    note: typeof raw.note === 'string' && raw.note.trim() ? raw.note : undefined,
  };
}

export function loadShifts(): Shift[] {
  const data = readJson<unknown>(KEYS.shifts);
  if (!Array.isArray(data)) return [];
  return data.filter(isValidShift).map(normalizeShift);
}

export function saveShifts(shifts: Shift[]): void {
  writeJson(KEYS.shifts, shifts);
}

export function loadSettings(): Settings {
  const fallback = getDefaultSettings();
  const data = readJson<Partial<Settings>>(KEYS.settings);
  if (!data || typeof data !== 'object') return fallback;

  const isPro = data.isPro === true;
  const validJobs = Array.isArray(data.jobs) ? data.jobs.filter(isValidJob) : [];
  const rawJobs = validJobs.length > 0 ? validJobs : fallback.jobs;
  const jobs = isPro ? rawJobs : rawJobs.slice(0, FREE_MAX_JOBS);

  const activeJobId = jobs.some((j) => j.id === data.activeJobId)
    ? (data.activeJobId as string)
    : jobs[0].id;

  const presets = Array.isArray(data.presets)
    ? data.presets.filter(isValidPreset).slice(0, MAX_PRESETS)
    : fallback.presets;

  const theme: Theme =
    data.theme === 'dark' || data.theme === 'light' ? data.theme : fallback.theme;

  const currency =
    typeof data.currency === 'string' && data.currency.trim().length > 0
      ? data.currency.trim().slice(0, 4)
      : fallback.currency;

  return { currency, theme, isPro, jobs, activeJobId, presets };
}

export function saveSettings(settings: Settings): void {
  writeJson(KEYS.settings, settings);
}

export function loadActiveShift(): ActiveShift | null {
  const data = readJson<Partial<ActiveShift>>(KEYS.active);
  if (!data || typeof data.startedAt !== 'string') return null;
  if (Number.isNaN(Date.parse(data.startedAt))) return null;
  return {
    startedAt: data.startedAt,
    jobId: typeof data.jobId === 'string' ? data.jobId : 'default',
    isHoliday: data.isHoliday === true,
  };
}

export function saveActiveShift(active: ActiveShift | null): void {
  if (!active) {
    removeKey(KEYS.active);
    return;
  }
  writeJson(KEYS.active, active);
}

export function clearAllData(): void {
  removeKey(KEYS.shifts);
  removeKey(KEYS.settings);
  removeKey(KEYS.active);
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', theme === 'dark' ? '#09090b' : '#f8fafc');
  });
}
