import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { APP_IDENTITY } from '../config/appConfig';
import { formatPersen, formatRupiah } from './calculationService';

export interface ExportColumn {
  header: string;
  key: string;
  align?: 'left' | 'right';
  format?: 'rupiah' | 'persen' | 'text';
}

export function exportReportToExcel(
  title: string,
  subtitle: string,
  columns: ExportColumn[],
  rows: Record<string, string | number>[],
  fileName: string
): void {
  const aoa: (string | number)[][] = [
    [APP_IDENTITY.agencyFullName.toUpperCase()],
    [title.toUpperCase()],
    [subtitle],
    [],
    columns.map((c) => c.header),
    ...rows.map((r) => columns.map((c) => r[c.key] ?? '')),
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = columns.map((c) => ({ wch: Math.max(c.header.length + 4, 18) }));
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan');
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

export function exportReportToPdf(
  title: string,
  subtitle: string,
  columns: ExportColumn[],
  rows: Record<string, string | number>[],
  fileName: string
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(APP_IDENTITY.agencyFullName.toUpperCase(), 40, 36);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(title, 40, 56);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitle, 40, 72);

  const body = rows.map((r) =>
    columns.map((c) => {
      const val = r[c.key];
      if (c.format === 'rupiah' && typeof val === 'number') return formatRupiah(val);
      if (c.format === 'persen' && typeof val === 'number') return formatPersen(val);
      return String(val ?? '-');
    })
  );

  autoTable(doc, {
    startY: 88,
    head: [columns.map((c) => c.header)],
    body,
    styles: {
      fontSize: 8,
      cellPadding: 5,
    },
    headStyles: {
      fillColor: [15, 39, 68],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: columns.reduce<Record<number, { halign: 'left' | 'right' }>>(
      (acc, col, idx) => {
        if (col.align === 'right') acc[idx] = { halign: 'right' };
        return acc;
      },
      {}
    ),
  });

  doc.save(`${fileName}.pdf`);
}
