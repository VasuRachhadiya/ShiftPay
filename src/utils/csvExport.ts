import type { Shift } from '../types';
import { calculateSavedShiftPay } from './calculator';

function escapeCsv(value: string | number): string {
  const str = String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function buildMonthlyCsv(shifts: Shift[]): string {
  const sorted = [...shifts].sort(
    (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)
  );
  const header = [
    'Date',
    'Job',
    'Start',
    'End',
    'Break (min)',
    'Holiday',
    'Regular Hours',
    'Overtime Hours',
    'Night Hours',
    'Base Pay',
    'Overtime Pay',
    'Night Bonus',
    'Total Pay',
    'Note',
  ];
  const rows = sorted.map((shift) => {
    const b = calculateSavedShiftPay(shift);
    return [
      shift.date,
      shift.jobName,
      shift.startTime,
      shift.endTime,
      shift.breakMinutes,
      shift.isHoliday ? 'Yes' : 'No',
      b.regularHours.toFixed(2),
      b.overtimeHours.toFixed(2),
      b.nightHours.toFixed(2),
      b.basePay.toFixed(2),
      b.overtimePay.toFixed(2),
      b.nightBonus.toFixed(2),
      b.totalPay.toFixed(2),
      shift.note ?? '',
    ].map(escapeCsv).join(',');
  });
  return [header.join(','), ...rows].join('\r\n');
}

export function exportMonthlyCsv(shifts: Shift[], monthKey: string): void {
  const csv = buildMonthlyCsv(shifts);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ShiftPay-${monthKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
