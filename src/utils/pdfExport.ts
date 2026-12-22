import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Shift } from '../types';
import {
  calculateSavedShiftPay,
  formatHours,
  formatMonthLabel,
  isOvernightShift,
} from './calculator';

export interface PayslipPdfOptions {
  shifts: Shift[];
  monthKey: string;
  currency: string;
  isPro: boolean;
  jobLabel?: string;
}

const PDF_CURRENCY_MAP: Record<string, string> = {
  '₹': 'INR ',
  '¥': 'JPY ',
  '€': 'EUR ',
  '£': 'GBP ',
};

export function toPdfSafeCurrency(currency: string): string {
  if (PDF_CURRENCY_MAP[currency]) return PDF_CURRENCY_MAP[currency];
  return /^[\x20-\x7E]+$/.test(currency) ? currency : `${currency.replace(/[^\x20-\x7E]/g, '')} `;
}

function formatMoney(amount: number, currency: string): string {
  const prefix = toPdfSafeCurrency(currency);
  const locale = currency === '₹' ? 'en-IN' : 'en-US';
  return `${prefix}${amount.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildMonthlyPayslipDoc({
  shifts,
  monthKey,
  currency,
  isPro,
  jobLabel,
}: PayslipPdfOptions): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const monthLabel = formatMonthLabel(monthKey);

  const sorted = [...shifts].sort(
    (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)
  );

  const totals = sorted.reduce(
    (acc, shift) => {
      const b = calculateSavedShiftPay(shift);
      acc.regularHours += b.regularHours;
      acc.overtimeHours += b.overtimeHours;
      acc.nightHours += b.nightHours;
      acc.totalHours += b.totalHours;
      acc.basePay += b.basePay;
      acc.overtimePay += b.overtimePay;
      acc.nightBonus += b.nightBonus;
      acc.totalPay += b.totalPay;
      return acc;
    },
    {
      regularHours: 0,
      overtimeHours: 0,
      nightHours: 0,
      totalHours: 0,
      basePay: 0,
      overtimePay: 0,
      nightBonus: 0,
      totalPay: 0,
    }
  );

  doc.setFillColor(5, 150, 105);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('ShiftPay', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Monthly Payslip · ${monthLabel}`, margin, 19);

  doc.setFontSize(9);
  const rightMeta = jobLabel && jobLabel !== 'All jobs' ? jobLabel : `${sorted.length} ${sorted.length === 1 ? 'shift' : 'shifts'}`;
  doc.text(rightMeta, pageWidth - margin, 12, { align: 'right' });
  doc.text(`Generated ${new Date().toLocaleDateString()}`, pageWidth - margin, 19, {
    align: 'right',
  });

  const cards = [
    { label: 'Estimated Gross Pay', value: formatMoney(totals.totalPay, currency) },
    { label: 'Total Hours', value: formatHours(totals.totalHours) },
    { label: 'Overtime Hours', value: formatHours(totals.overtimeHours) },
    { label: 'Night Hours', value: formatHours(totals.nightHours) },
  ];
  const gap = 4;
  const cardWidth = (pageWidth - margin * 2 - gap * (cards.length - 1)) / cards.length;
  const cardY = 34;

  cards.forEach((card, i) => {
    const x = margin + i * (cardWidth + gap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cardY, cardWidth, 18, 2, 2, 'FD');
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(card.label, x + 3, cardY + 6);
    doc.setTextColor(i === 0 ? 5 : 15, i === 0 ? 150 : 23, i === 0 ? 105 : 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(card.value, x + 3, cardY + 13.5);
  });

  const rows = sorted.map((shift) => {
    const b = calculateSavedShiftPay(shift);
    const overnight = isOvernightShift(shift.startTime, shift.endTime) ? ' +1d' : '';
    const dateLabel = shift.isHoliday ? `${shift.date} (Hol)` : shift.date;
    return [
      dateLabel,
      `${shift.startTime}-${shift.endTime}${overnight}`,
      `${shift.breakMinutes}m`,
      formatHours(b.regularHours),
      formatHours(b.overtimeHours),
      formatHours(b.nightHours),
      formatMoney(b.basePay, currency),
      formatMoney(b.overtimePay, currency),
      formatMoney(b.nightBonus, currency),
      formatMoney(b.totalPay, currency),
    ];
  });

  autoTable(doc, {
    startY: 59,
    margin: { left: margin, right: margin, bottom: 20 },
    head: [[
      'Date',
      'Time',
      'Break',
      'Reg',
      'OT',
      'Night',
      'Base Pay',
      'OT Pay',
      'Night Bonus',
      'Total',
    ]],
    body: rows,
    foot: [[
      `Total (${sorted.length})`,
      '',
      '',
      formatHours(totals.regularHours),
      formatHours(totals.overtimeHours),
      formatHours(totals.nightHours),
      formatMoney(totals.basePay, currency),
      formatMoney(totals.overtimePay, currency),
      formatMoney(totals.nightBonus, currency),
      formatMoney(totals.totalPay, currency),
    ]],
    theme: 'striped',
    styles: {
      fontSize: 7.2,
      cellPadding: 2.2,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [5, 150, 105],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
    },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
      9: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    if (!isPro) {
      doc.text('Generated by ShiftPay', margin, pageHeight - 8);
    }
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  return doc;
}

export function exportMonthlyPayslipPdf(options: PayslipPdfOptions): void {
  const doc = buildMonthlyPayslipDoc(options);
  doc.save(`ShiftPay-Payslip-${options.monthKey}.pdf`);
}
