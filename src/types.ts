export type Theme = 'light' | 'dark';
export type Tab = 'today' | 'history' | 'settings';

export interface JobProfile {
  id: string;
  name: string;
  hourlyRate: number;
  standardDailyHours: number;
  overtimeMultiplier: number;
  holidayMultiplier: number;
  nightBonusPerHour: number;
}

export interface ShiftPreset {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  isHoliday: boolean;
}

export interface Shift {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  isHoliday: boolean;
  jobId: string;
  jobName: string;
  hourlyRate: number;
  standardDailyHours: number;
  overtimeMultiplier: number;
  holidayMultiplier: number;
  nightBonusPerHour: number;
  note?: string;
}

export interface ActiveShift {
  startedAt: string;
  jobId: string;
  isHoliday: boolean;
}

export interface Settings {
  currency: string;
  theme: Theme;
  isPro: boolean;
  jobs: JobProfile[];
  activeJobId: string;
  presets: ShiftPreset[];
}

export interface ShiftBreakdown {
  totalMinutes: number;
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  nightHours: number;
  basePay: number;
  overtimePay: number;
  nightBonus: number;
  totalPay: number;
  isOvernight: boolean;
  baseMultiplier: number;
  overtimeMultiplier: number;
}
