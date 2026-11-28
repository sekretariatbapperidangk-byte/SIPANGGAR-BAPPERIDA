import * as XLSX from 'xlsx';
import {
  BULAN_OPTIONS,
  EMPTY_COLUMN_MAPPING,
  OFFICIAL_BAPPERIDA_PROGRAMS,
} from '../config/appConfig';
import {
  BudgetLineItem,
  ColumnMapping,
  ExcelSheetPreview,
  MappingFieldKey,
  ParsedExcelResult,
  ValidationIssue,
} from '../types/sipanggar';
import { buildCompositeItemId, calculatePersentase } from './calculationService';

export function readWorkbookFromArrayBuffer(buffer: ArrayBuffer): XLSX.WorkBook {
  return XLSX.read(buffer, { type: 'array', cellDates: true });
}

export function getSheetNames(workbook: XLSX.WorkBook): string[] {
  return workbook.SheetNames;
}

function normalizeHeaderText(val: unknown): string {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function detectHeaderRowAndMapping(rawRows: unknown[][]): {
  detectedHeaderRow: number;
  detectedMapping: ColumnMapping;
  detectedTahun: number | null;
  detectedBulan: number | null;
} {
  let detectedTahun: number | null = null;
  let detectedBulan: number | null = null;

  // Scan top 15 rows for metadata like Tahun Anggaran & Bulan Pelaporan
  for (let r = 0; r < Math.min(15, rawRows.length); r++) {
    const rowText = (rawRows[r] || []).map((c) => String(c ?? '')).join(' ');
    const yearMatch = rowText.match(/\b(202[0-9])\b/);
    if (yearMatch && !detectedTahun) {
      detectedTahun = Number(yearMatch[1]);
    }
    const lowerText = rowText.toLowerCase();
    for (const b of BULAN_OPTIONS) {
      if (lowerText.includes(b.label.toLowerCase())) {
        detectedBulan = b.value;
      }
    }
  }

  // Score each row in top 25 to find the header row
  let bestRow = 0;
  let bestScore = -1;

  const headerKeywords = [
    'program',
    'kegiatan',
    'subkegiatan',
    'sub kegiatan',
    'rekening',
    'kode rekening',
    'uraian',
    'sumber dana',
    'pagu',
    'spj',
    'realisasi',
    'sisa',
  ];

  for (let r = 0; r < Math.min(25, rawRows.length); r++) {
    const cells = rawRows[r] || [];
    let score = 0;
    for (const cell of cells) {
      const norm = normalizeHeaderText(cell);
      if (!norm) continue;
      for (const kw of headerKeywords) {
        if (norm.includes(kw)) {
          score += 1;
          break;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRow = r;
    }
  }

  const headerCells = (rawRows[bestRow] || []).map(normalizeHeaderText);
  const mapping: ColumnMapping = { ...EMPTY_COLUMN_MAPPING };

  headerCells.forEach((h, idx) => {
    if (!h) return;
    if (h.includes('kode program') && mapping.programKode === null) {
      mapping.programKode = idx;
    } else if ((h === 'program' || h.includes('nama program')) && mapping.programNama === null) {
      mapping.programNama = idx;
    } else if (h.includes('kode kegiatan') && mapping.kegiatanKode === null) {
      mapping.kegiatanKode = idx;
    } else if ((h === 'kegiatan' || h.includes('nama kegiatan')) && mapping.kegiatanNama === null) {
      mapping.kegiatanNama = idx;
    } else if (
      (h.includes('kode subkegiatan') || h.includes('kode sub kegiatan')) &&
      mapping.subkegiatanKode === null
    ) {
      mapping.subkegiatanKode = idx;
    } else if (
      (h === 'subkegiatan' ||
        h === 'sub kegiatan' ||
        h.includes('nama subkegiatan') ||
        h.includes('nama sub kegiatan')) &&
      mapping.subkegiatanNama === null
    ) {
      mapping.subkegiatanNama = idx;
    } else if (
      (h.includes('kode rekening') || h === 'kode rek') &&
      mapping.rekeningKode === null
    ) {
      mapping.rekeningKode = idx;
    } else if (
      (h.includes('uraian') || h.includes('nama rekening')) &&
      mapping.rekeningUraian === null
    ) {
      mapping.rekeningUraian = idx;
    } else if (h.includes('sumber dana') && mapping.sumberDana === null) {
      mapping.sumberDana = idx;
    } else if ((h === 'pagu' || h.includes('pagu anggaran')) && mapping.pagu === null) {
      mapping.pagu = idx;
    } else if (h.includes('ls gaji') && mapping.spjLsGaji === null) {
      mapping.spjLsGaji = idx;
    } else if (
      (h.includes('ls barang') || h.includes('barjas') || h.includes('barang dan jasa')) &&
      mapping.spjLsBarangJasa === null
    ) {
      mapping.spjLsBarangJasa = idx;
    } else if (
      (h.includes('up/gu/tu') || h.includes('up gu tu') || h.includes('gu/tu')) &&
      mapping.spjUpGuTu === null
    ) {
      mapping.spjUpGuTu = idx;
    } else if (
      (h.includes('total spj') || h.includes('jumlah spj') || h === 'realisasi') &&
      mapping.totalSpj === null
    ) {
      mapping.totalSpj = idx;
    } else if (h.includes('sisa') && mapping.sisaAnggaran === null) {
      mapping.sisaAnggaran = idx;
    }
  });

  return {
    detectedHeaderRow: bestRow,
    detectedMapping: mapping,
    detectedTahun,
    detectedBulan,
  };
}

export function buildSheetPreview(
  workbook: XLSX.WorkBook,
  sheetName: string
): ExcelSheetPreview {
  const worksheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: '',
    raw: true,
  });

  const { detectedHeaderRow, detectedMapping, detectedTahun, detectedBulan } =
    detectHeaderRowAndMapping(rawRows);

  return {
    sheetName,
    totalRows: rawRows.length,
    rawRows,
    detectedHeaderRow,
    detectedMapping,
    detectedTahun,
    detectedBulan,
  };
}

export function parseNumericCell(raw: unknown): { value: number; isValid: boolean } {
  if (raw === null || raw === undefined || raw === '') {
    return { value: 0, isValid: true };
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { value: raw, isValid: true } : { value: 0, isValid: false };
  }
  const str = String(raw).trim();
  if (!str || str === '-') {
    return { value: 0, isValid: true };
  }
  // Remove currency prefix
  let cleaned = str.replace(/rp\.?\s*/gi, '').trim();
  // Detect Indonesian format (e.g. 1.250.000,50) vs US format (1,250,000.50)
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');
  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  } else if (hasDot) {
    // If multiple dots or 3 digits after dot, treat dots as thousand separators
    const parts = cleaned.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      cleaned = cleaned.replace(/\./g, '');
    }
  } else if (hasComma) {
    const parts = cleaned.split(',');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      cleaned = cleaned.replace(/,/g, '');
    } else {
      cleaned = cleaned.replace(',', '.');
    }
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? { value: num, isValid: true } : { value: 0, isValid: false };
}

function isSummaryOrSubtotalRow(cells: unknown[], mapping: ColumnMapping): {
  isSubtotal: boolean;
  reason: string;
} {
  const joined = cells.map((c) => String(c ?? '').trim()).join(' ');
  const upper = joined.toUpperCase();

  if (
    /^(TOTAL|JUMLAH|SUBTOTAL|SUB TOTAL|GRAND TOTAL)\b/.test(upper) ||
    /\b(JUMLAH PROGRAM|JUMLAH KEGIATAN|JUMLAH SUBKEGIATAN|TOTAL KESELURUHAN|TOTAL ANGGARAN)\b/.test(
      upper
    )
  ) {
    return { isSubtotal: true, reason: 'Baris rekapitulasi / total kertas kerja' };
  }

  // If rekeningKode is mapped and empty while pagu has a value, likely a parent summary row
  if (mapping.rekeningKode !== null) {
    const rekCode = String(cells[mapping.rekeningKode] ?? '').trim();
    const uraian =
      mapping.rekeningUraian !== null ? String(cells[mapping.rekeningUraian] ?? '').trim() : '';
    if (!rekCode && !uraian) {
      return { isSubtotal: true, reason: 'Baris induk / kosong kode & uraian rekening' };
    }
    if (!rekCode && /^(jumlah|total|subtotal)/i.test(uraian)) {
      return { isSubtotal: true, reason: 'Baris subtotal uraian' };
    }
  }

  return { isSubtotal: false, reason: '' };
}

export function validateRequiredMappings(mapping: ColumnMapping): string[] {
  const requiredFields: { key: MappingFieldKey; label: string }[] = [
    { key: 'programNama', label: 'Nama Program' },
    { key: 'kegiatanNama', label: 'Nama Kegiatan' },
    { key: 'subkegiatanKode', label: 'Kode Subkegiatan' },
    { key: 'subkegiatanNama', label: 'Nama Subkegiatan' },
    { key: 'rekeningKode', label: 'Kode Rekening' },
    { key: 'rekeningUraian', label: 'Uraian Rekening' },
    { key: 'sumberDana', label: 'Sumber Dana' },
    { key: 'pagu', label: 'Pagu Anggaran' },
  ];

  const missing: string[] = [];
  for (const f of requiredFields) {
    if (mapping[f.key] === null) {
      missing.push(f.label);
    }
  }
  const hasAnyRealizationCol =
    mapping.spjLsGaji !== null ||
    mapping.spjLsBarangJasa !== null ||
    mapping.spjUpGuTu !== null ||
    mapping.totalSpj !== null;
  if (!hasAnyRealizationCol) {
    missing.push('Minimal satu kolom SPJ / Total Realisasi');
  }
  return missing;
}

export function processExcelRows(
  rawRows: unknown[][],
  headerRowIndex: number,
  mapping: ColumnMapping,
  tahunAnggaran: number,
  periodeBulan: number
): ParsedExcelResult {
  const missingCols = validateRequiredMappings(mapping);
  if (missingCols.length > 0) {
    return {
      items: [],
      issues: [
        {
          rowNumber: headerRowIndex + 1,
          level: 'error',
          field: 'Pemetaan Kolom',
          message: `Kolom wajib belum dipetakan: ${missingCols.join(', ')}.`,
        },
      ],
      skippedSubtotalRows: [],
      totalPagu: 0,
      totalRealisasi: 0,
      sisaAnggaran: 0,
      isValid: false,
      fatalError: `Format kolom belum lengkap (${missingCols.join(', ')}). Silakan sesuaikan pemetaan kolom terlebih dahulu.`,
    };
  }

  const issues: ValidationIssue[] = [];
  const skippedSubtotalRows: { rowNumber: number; text: string; reason: string }[] = [];
  const itemMap = new Map<string, BudgetLineItem>();

  // Carry forward hierarchical context when merged/blank cells appear in Excel worksheets
  let lastProgramKode = '';
  let lastProgramNama = '';
  let lastKegiatanKode = '';
  let lastKegiatanNama = '';
  let lastSubkegiatanKode = '';
  let lastSubkegiatanNama = '';

  const readStr = (row: unknown[], col: number | null): string =>
    col !== null ? String(row[col] ?? '').trim() : '';

  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    const excelRowNum = r + 1;

    // Skip completely empty rows
    const hasAnyValue = row.some((c) => String(c ?? '').trim() !== '');
    if (!hasAnyValue) continue;

    // Check subtotal/summary rows BEFORE parsing so they are never double-counted
    const subtotalCheck = isSummaryOrSubtotalRow(row, mapping);
    if (subtotalCheck.isSubtotal) {
      skippedSubtotalRows.push({
        rowNumber: excelRowNum,
        text: row
          .filter((c) => String(c ?? '').trim() !== '')
          .slice(0, 4)
          .join(' | '),
        reason: subtotalCheck.reason,
      });
      continue;
    }

    const rawProgramKode = readStr(row, mapping.programKode);
    const rawProgramNama = readStr(row, mapping.programNama);
    const rawKegiatanKode = readStr(row, mapping.kegiatanKode);
    const rawKegiatanNama = readStr(row, mapping.kegiatanNama);
    const rawSubKode = readStr(row, mapping.subkegiatanKode);
    const rawSubNama = readStr(row, mapping.subkegiatanNama);

    if (rawProgramNama) {
      lastProgramNama = rawProgramNama;
      lastProgramKode = rawProgramKode || lastProgramKode;
    } else if (rawProgramKode) {
      lastProgramKode = rawProgramKode;
    }

    if (rawKegiatanNama) {
      lastKegiatanNama = rawKegiatanNama;
      lastKegiatanKode = rawKegiatanKode || lastKegiatanKode;
    } else if (rawKegiatanKode) {
      lastKegiatanKode = rawKegiatanKode;
    }

    if (rawSubNama) {
      lastSubkegiatanNama = rawSubNama;
      lastSubkegiatanKode = rawSubKode || lastSubkegiatanKode;
    } else if (rawSubKode) {
      lastSubkegiatanKode = rawSubKode;
    }

    const programKode = rawProgramKode || lastProgramKode || '-';
    const programNama = rawProgramNama || lastProgramNama;
    const kegiatanKode = rawKegiatanKode || lastKegiatanKode || '-';
    const kegiatanNama = rawKegiatanNama || lastKegiatanNama;
    const subkegiatanKode = rawSubKode || lastSubkegiatanKode;
    const subkegiatanNama = rawSubNama || lastSubkegiatanNama;

    const rekeningKode = readStr(row, mapping.rekeningKode);
    const rekeningUraian = readStr(row, mapping.rekeningUraian);
    const sumberDana = readStr(row, mapping.sumberDana) || 'TIDAK TERDEFINISI';

    if (!rekeningKode || !subkegiatanKode || !programNama) {
      issues.push({
        rowNumber: excelRowNum,
        level: 'error',
        field: 'Hierarki/Kode',
        message: `Baris ${excelRowNum}: Kode Rekening, Kode Subkegiatan, atau Nama Program kosong.`,
      });
      continue;
    }

    const paguParsed = parseNumericCell(mapping.pagu !== null ? row[mapping.pagu] : 0);
    const gajiParsed = parseNumericCell(mapping.spjLsGaji !== null ? row[mapping.spjLsGaji] : 0);
    const barjasParsed = parseNumericCell(
      mapping.spjLsBarangJasa !== null ? row[mapping.spjLsBarangJasa] : 0
    );
    const upGuTuParsed = parseNumericCell(
      mapping.spjUpGuTu !== null ? row[mapping.spjUpGuTu] : 0
    );
    const excelTotalParsed =
      mapping.totalSpj !== null
        ? parseNumericCell(row[mapping.totalSpj])
        : { value: 0, isValid: true };
    const excelSisaParsed =
      mapping.sisaAnggaran !== null
        ? parseNumericCell(row[mapping.sisaAnggaran])
        : { value: 0, isValid: true };

    if (
      !paguParsed.isValid ||
      !gajiParsed.isValid ||
      !barjasParsed.isValid ||
      !upGuTuParsed.isValid ||
      !excelTotalParsed.isValid
    ) {
      issues.push({
        rowNumber: excelRowNum,
        level: 'error',
        field: 'Format Angka',
        message: `Baris ${excelRowNum} (${rekeningKode}): terdapat nilai non-numerik pada kolom pagu atau SPJ.`,
      });
      continue;
    }

    const rowWarnings: string[] = [];
    const hasComponentCols =
      mapping.spjLsGaji !== null ||
      mapping.spjLsBarangJasa !== null ||
      mapping.spjUpGuTu !== null;

    const sumComponents = gajiParsed.value + barjasParsed.value + upGuTuParsed.value;
    const totalRealisasi = hasComponentCols ? sumComponents : excelTotalParsed.value;

    let isDiscrepancy = false;
    if (hasComponentCols && mapping.totalSpj !== null) {
      if (Math.abs(sumComponents - excelTotalParsed.value) > 1) {
        isDiscrepancy = true;
        const msg = `Selisih perhitungan komponen SPJ (${sumComponents.toLocaleString(
          'id-ID'
        )}) vs Total SPJ Excel (${excelTotalParsed.value.toLocaleString('id-ID')}).`;
        rowWarnings.push(msg);
        issues.push({
          rowNumber: excelRowNum,
          level: 'warning',
          field: 'Validasi Total SPJ',
          message: `Baris ${excelRowNum} (${rekeningKode}): ${msg}`,
        });
      }
    }

    const sisaAnggaran = paguParsed.value - totalRealisasi;
    if (mapping.sisaAnggaran !== null) {
      if (Math.abs(sisaAnggaran - excelSisaParsed.value) > 1) {
        isDiscrepancy = true;
        const msg = `Selisih Sisa Anggaran hitung (${sisaAnggaran.toLocaleString(
          'id-ID'
        )}) vs Sisa Excel (${excelSisaParsed.value.toLocaleString('id-ID')}).`;
        rowWarnings.push(msg);
        issues.push({
          rowNumber: excelRowNum,
          level: 'warning',
          field: 'Validasi Sisa Anggaran',
          message: `Baris ${excelRowNum} (${rekeningKode}): ${msg}`,
        });
      }
    }

    if (paguParsed.value === 0) {
      const msg = 'Pagu bernilai Rp 0 (pembagian dengan nol dihindari).';
      rowWarnings.push(msg);
      issues.push({
        rowNumber: excelRowNum,
        level: 'warning',
        field: 'Pagu Nol',
        message: `Baris ${excelRowNum} (${rekeningKode}): ${msg}`,
      });
    }

    if (totalRealisasi > paguParsed.value && paguParsed.value > 0) {
      const msg = 'Total realisasi SPJ melebihi pagu anggaran.';
      rowWarnings.push(msg);
      issues.push({
        rowNumber: excelRowNum,
        level: 'warning',
        field: 'Realisasi > Pagu',
        message: `Baris ${excelRowNum} (${rekeningKode}): ${msg}`,
      });
    }

    // Warn if program name is not one of the 4 official BAPPERIDA programs (without silently renaming!)
    if (!OFFICIAL_BAPPERIDA_PROGRAMS.includes(programNama.toUpperCase())) {
      const msg = `Nama program "${programNama}" berbeda dari 4 nama resmi BAPPERIDA pada konfigurasi.`;
      rowWarnings.push(msg);
      issues.push({
        rowNumber: excelRowNum,
        level: 'warning',
        field: 'Nama Program',
        message: `Baris ${excelRowNum}: ${msg}`,
      });
    }

    const id = buildCompositeItemId(
      programKode,
      kegiatanKode,
      subkegiatanKode,
      rekeningKode,
      sumberDana
    );

    if (itemMap.has(id)) {
      issues.push({
        rowNumber: excelRowNum,
        level: 'error',
        field: 'Duplikasi Rincian',
        message: `Baris ${excelRowNum}: Duplikasi kombinasi kode subkegiatan (${subkegiatanKode}), rekening (${rekeningKode}), dan sumber dana (${sumberDana}).`,
      });
      continue;
    }

    const lineItem: BudgetLineItem = {
      id,
      programKode,
      programNama,
      kegiatanKode,
      kegiatanNama,
      subkegiatanKode,
      subkegiatanNama,
      rekeningKode,
      rekeningUraian,
      sumberDana,
      pagu: paguParsed.value,
      spjLsGaji: gajiParsed.value,
      spjLsBarangJasa: barjasParsed.value,
      spjUpGuTu: upGuTuParsed.value,
      totalRealisasi,
      sisaAnggaran,
      persentaseRealisasi: calculatePersentase(totalRealisasi, paguParsed.value),
      excelTotalSpj: mapping.totalSpj !== null ? excelTotalParsed.value : undefined,
      excelSisaAnggaran: mapping.sisaAnggaran !== null ? excelSisaParsed.value : undefined,
      isDiscrepancy,
      periodeBulan,
      tahunAnggaran,
      rowNumber: excelRowNum,
      warnings: rowWarnings,
    };

    itemMap.set(id, lineItem);
  }

  const items = Array.from(itemMap.values());
  const errorCount = issues.filter((i) => i.level === 'error').length;
  const totalPagu = items.reduce((acc, i) => acc + i.pagu, 0);
  const totalRealisasi = items.reduce((acc, i) => acc + i.totalRealisasi, 0);

  return {
    items,
    issues,
    skippedSubtotalRows,
    totalPagu,
    totalRealisasi,
    sisaAnggaran: totalPagu - totalRealisasi,
    isValid: items.length > 0 && errorCount === 0,
    fatalError:
      items.length === 0
        ? 'Tidak ada baris rincian valid yang dapat diproses dari sheet ini.'
        : errorCount > 0
        ? `Ditemukan ${errorCount} kesalahan data yang harus diperbaiki pada file Excel sebelum disimpan.`
        : undefined,
  };
}

/**
 * Menghasilkan file Excel (.xlsx) contoh kertas kerja resmi BAPPERIDA Kabupaten Nagekeo
 * agar Admin dapat mengunduh format acuan atau menguji proses impor Excel secara langsung.
 */
export function downloadSampleKertasKerjaExcel(tahun = 2026, bulan = 11): void {
  const bulanNama = BULAN_OPTIONS.find((b) => b.value === bulan)?.label ?? 'November';
  const rows: (string | number)[][] = [
    ['KERTAS KERJA PENGESAHAN ANGGARAN DAN REALISASI KEUANGAN (KUMULATIF)'],
    ['INSTANSI: BADAN PERENCANAAN PEMBANGUNAN, RISET DAN INOVASI DAERAH KABUPATEN NAGEKEO'],
    [`TAHUN ANGGARAN: ${tahun}`, '', `PERIODE PELAPORAN: S.D. ${bulanNama.toUpperCase()} ${tahun}`],
    [],
    [
      'Kode Program',
      'Nama Program',
      'Kode Kegiatan',
      'Nama Kegiatan',
      'Kode Subkegiatan',
      'Nama Subkegiatan',
      'Kode Rekening',
      'Uraian Rekening',
      'Sumber Dana',
      'Pagu Anggaran',
      'SPJ LS Gaji',
      'SPJ LS Barang dan Jasa',
      'SPJ UP/GU/TU',
      'Total SPJ',
      'Sisa Anggaran',
    ],
    [
      '5.01.01',
      'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
      '5.01.01.2.02',
      'Administrasi Keuangan Perangkat Daerah',
      '5.01.01.2.02.0001',
      'Penyediaan Gaji dan Tunjangan ASN',
      '5.1.01.01.01.0001',
      'Belanja Gaji Pokok PNS',
      'DAU',
      1850000000,
      1680000000,
      0,
      0,
      1680000000,
      170000000,
    ],
    [
      '5.01.01',
      'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
      '5.01.01.2.02',
      'Administrasi Keuangan Perangkat Daerah',
      '5.01.01.2.02.0001',
      'Penyediaan Gaji dan Tunjangan ASN',
      '5.1.01.02.01.0001',
      'Tambahan Penghasilan Berdasarkan Beban Kerja PNS',
      'PAD',
      640000000,
      545000000,
      0,
      0,
      545000000,
      95000000,
    ],
    [
      '5.01.01',
      'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
      '5.01.01.2.06',
      'Administrasi Umum Perangkat Daerah',
      '5.01.01.2.06.0002',
      'Penyediaan Peralatan dan Perlengkapan Kantor',
      '5.1.02.01.01.0024',
      'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor',
      'DAU',
      95000000,
      0,
      42000000,
      36500000,
      78500000,
      16500000,
    ],
    [
      '5.01.02',
      'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
      '5.01.02.2.01',
      'Penyusunan Perencanaan dan Pendanaan',
      '5.01.02.2.01.0001',
      'Analisis Kondisi Daerah, Permasalahan, dan Isu Strategis Pembangunan Daerah',
      '5.1.02.02.01.0003',
      'Honorarium Narasumber atau Pembahas, Moderator, Pembawa Acara, dan Panitia',
      'DAU',
      180000000,
      0,
      92000000,
      34000000,
      126000000,
      54000000,
    ],
    [
      '5.01.02',
      'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
      '5.01.02.2.03',
      'Pengendalian, Evaluasi dan Pelaporan Bidang Perencanaan Pembangunan Daerah',
      '5.01.02.2.03.0001',
      'Koordinasi Pengendalian Perencanaan dan Pelaksanaan Pembangunan Daerah di Kabupaten/Kota',
      '5.1.02.04.01.0001',
      'Belanja Perjalanan Dinas Biasa',
      'DAU',
      145000000,
      0,
      0,
      48000000,
      48000000,
      97000000,
    ],
    [
      '5.01.03',
      'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
      '5.01.03.2.01',
      'Koordinasi Perencanaan Bidang Pemerintahan dan Pembangunan Manusia',
      '5.01.03.2.01.0001',
      'Koordinasi Penyusunan Dokumen Perencanaan Pembangunan Daerah Bidang Pemerintahan',
      '5.1.02.01.01.0052',
      'Belanja Makanan dan Minuman Rapat',
      'DAU',
      110000000,
      0,
      0,
      82500000,
      82500000,
      27500000,
    ],
    [
      '5.01.03',
      'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
      '5.01.03.2.02',
      'Koordinasi Perencanaan Bidang Perekonomian dan Sumber Daya Alam (SDA)',
      '5.01.03.2.02.0002',
      'Koordinasi Penyusunan Dokumen Perencanaan Pembangunan Daerah Bidang SDA',
      '5.1.02.02.01.0011',
      'Belanja Jasa Konsultansi Kajian Perekonomian Daerah',
      'DBH',
      225000000,
      0,
      0,
      0,
      0,
      225000000,
    ],
    [
      '5.05.02',
      'PROGRAM PENELITIAN DAN PENGEMBANGAN DAERAH',
      '5.05.02.2.01',
      'Penelitian dan Pengembangan Bidang Penyelenggaraan Pemerintahan dan Pengkajian Peraturan',
      '5.05.02.2.01.0001',
      'Fasilitasi, Pelaksanaan dan Evaluasi Penelitian dan Pengembangan Bidang Pemerintahan',
      '5.1.02.02.01.0014',
      'Belanja Jasa Tenaga Ahli Riset dan Inovasi Daerah',
      'DAU',
      260000000,
      0,
      145000000,
      25000000,
      170000000,
      90000000,
    ],
    [
      '5.05.02',
      'PROGRAM PENELITIAN DAN PENGEMBANGAN DAERAH',
      '5.05.02.2.04',
      'Pengembangan Inovasi dan Teknologi',
      '5.05.02.2.04.0003',
      'Sosialisasi dan Diseminasi Hasil-Hasil Kelitbangan dan Inovasi Daerah',
      '5.1.02.01.01.0026',
      'Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Cetak',
      'PAD',
      85000000,
      0,
      0,
      0,
      0,
      85000000,
    ],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 48 },
    { wch: 16 },
    { wch: 44 },
    { wch: 20 },
    { wch: 48 },
    { wch: 20 },
    { wch: 46 },
    { wch: 14 },
    { wch: 18 },
    { wch: 16 },
    { wch: 22 },
    { wch: 16 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Kertas_Kerja_SPJ');
  XLSX.writeFile(wb, `Template_Kertas_Kerja_SIPANGGAR_${tahun}_${bulanNama}.xlsx`);
}
