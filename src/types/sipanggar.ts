export type UserRole = 'ADMIN' | 'PIMPINAN';

export type PageId =
  | 'dashboard'
  | 'data-anggaran'
  | 'realisasi-keuangan'
  | 'monitoring-triwulan'
  | 'monitoring-subkegiatan'
  | 'master-data'
  | 'import-excel'
  | 'laporan'
  | 'riwayat-pembaruan'
  | 'pengaturan';

export interface UserAccount {
  id: string;
  username: string;
  namaLengkap: string;
  jabatan: string;
  role: UserRole;
  nip?: string;
}

export interface ValidationIssue {
  rowNumber: number;
  level: 'error' | 'warning';
  field: string;
  message: string;
}

export interface BudgetLineItem {
  id: string; // Composite unique key: programKode|kegiatanKode|subkegiatanKode|rekeningKode|sumberDana
  programKode: string;
  programNama: string;
  kegiatanKode: string;
  kegiatanNama: string;
  subkegiatanKode: string;
  subkegiatanNama: string;
  rekeningKode: string;
  rekeningUraian: string;
  sumberDana: string;
  pagu: number;
  spjLsGaji: number;
  spjLsBarangJasa: number;
  spjUpGuTu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  excelTotalSpj?: number;
  excelSisaAnggaran?: number;
  isDiscrepancy?: boolean;
  periodeBulan: number; // 1-12 cumulative through this month
  tahunAnggaran: number;
  rowNumber?: number;
  warnings: string[];
}

export type SnapshotSourceType = 'EXCEL_IMPORT' | 'SIMULATION';

export interface DataSnapshot {
  id: string;
  tahunAnggaran: number;
  periodeBulan: number;
  periodeLabel: string;
  triwulan: 1 | 2 | 3 | 4;
  fileName: string;
  sheetName: string;
  importedAt: string;
  importedBy: string;
  sourceType: SnapshotSourceType;
  items: BudgetLineItem[];
  totalPagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  isActive: boolean;
  catatan?: string;
}

export interface ImportHistoryRecord {
  id: string;
  fileName: string;
  sheetName: string;
  importedAt: string;
  tahunAnggaran: number;
  periodeBulan: number;
  periodeLabel: string;
  importedBy: string;
  status: 'BERHASIL' | 'GAGAL' | 'DIBATALKAN';
  sourceType: SnapshotSourceType;
  totalRowsProcessed: number;
  skippedSubtotalRows: number;
  addedCount: number;
  changedCount: number;
  unchangedCount: number;
  missingCount: number;
  snapshotId?: string;
  errorMessage?: string;
}

export type SubkegiatanStatus =
  | 'BELUM_TEREALISASI'
  | 'REALISASI_RENDAH'
  | 'REALISASI_BAIK';

export interface SubkegiatanAggregate {
  key: string;
  programKode: string;
  programNama: string;
  kegiatanKode: string;
  kegiatanNama: string;
  subkegiatanKode: string;
  subkegiatanNama: string;
  pagu: number;
  spjLsGaji: number;
  spjLsBarangJasa: number;
  spjUpGuTu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  status: SubkegiatanStatus;
  rekeningItems: BudgetLineItem[];
}

export interface KegiatanAggregate {
  key: string;
  programKode: string;
  programNama: string;
  kegiatanKode: string;
  kegiatanNama: string;
  pagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  jumlahSubkegiatan: number;
}

export interface ProgramAggregate {
  programKode: string;
  programNama: string;
  pagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  jumlahKegiatan: number;
  jumlahSubkegiatan: number;
}

export interface QuarterlySummary {
  triwulan: 1 | 2 | 3 | 4;
  label: string;
  rentangBulan: string;
  pagu: number;
  realisasiTriwulan: number | null; // null if boundary historical data is incomplete
  realisasiKumulatif: number | null;
  sisaAnggaran: number | null;
  persentaseTriwulan: number | null;
  persentaseKumulatif: number | null;
  isComplete: boolean;
  keterangan: string;
  sumberPeriode: string;
}

export type MappingFieldKey =
  | 'programKode'
  | 'programNama'
  | 'kegiatanKode'
  | 'kegiatanNama'
  | 'subkegiatanKode'
  | 'subkegiatanNama'
  | 'rekeningKode'
  | 'rekeningUraian'
  | 'sumberDana'
  | 'pagu'
  | 'spjLsGaji'
  | 'spjLsBarangJasa'
  | 'spjUpGuTu'
  | 'totalSpj'
  | 'sisaAnggaran';

export type ColumnMapping = Record<MappingFieldKey, number | null>;

export interface ExcelSheetPreview {
  sheetName: string;
  totalRows: number;
  rawRows: unknown[][];
  detectedHeaderRow: number;
  detectedMapping: ColumnMapping;
  detectedTahun: number | null;
  detectedBulan: number | null;
}

export interface ParsedExcelResult {
  items: BudgetLineItem[];
  issues: ValidationIssue[];
  skippedSubtotalRows: { rowNumber: number; text: string; reason: string }[];
  totalPagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  isValid: boolean;
  fatalError?: string;
}

export interface SnapshotDiffChangedItem {
  id: string;
  previous: BudgetLineItem;
  next: BudgetLineItem;
  deltaPagu: number;
  deltaRealisasi: number;
}

export interface SnapshotDiffResult {
  newItems: BudgetLineItem[];
  changedItems: SnapshotDiffChangedItem[];
  unchangedItems: BudgetLineItem[];
  missingItems: BudgetLineItem[];
}

export interface ThresholdConfig {
  batasRealisasiBaik: number; // >= this percentage is "Realisasi Baik"
}

export interface BackendConfig {
  mode: 'BROWSER_LOCAL' | 'GOOGLE_APPS_SCRIPT' | 'REST_API';
  endpointUrl: string;
  authHeader: string;
  lastSyncedAt?: string;
}

export interface AppSettings {
  thresholds: ThresholdConfig;
  backend: BackendConfig;
  defaultTahunAnggaran: number;
}
