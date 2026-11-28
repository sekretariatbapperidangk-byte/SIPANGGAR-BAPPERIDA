import { DEFAULT_APP_SETTINGS } from '../config/appConfig';
import {
  AppSettings,
  BudgetLineItem,
  DataSnapshot,
  ImportHistoryRecord,
  UserAccount,
} from '../types/sipanggar';
import {
  buildCompositeItemId,
  calculatePersentase,
  formatBulanLabel,
  getTriwulanFromBulan,
} from './calculationService';

const STORAGE_KEYS = {
  SNAPSHOTS: 'sipanggar_nagekeo_snapshots_v1',
  HISTORY: 'sipanggar_nagekeo_history_v1',
  SETTINGS: 'sipanggar_nagekeo_settings_v1',
  SESSION: 'sipanggar_nagekeo_session_v1',
};

export interface PersistedState {
  snapshots: DataSnapshot[];
  history: ImportHistoryRecord[];
  settings: AppSettings;
}

export function loadPersistedState(): PersistedState {
  try {
    const rawSnapshots = localStorage.getItem(STORAGE_KEYS.SNAPSHOTS);
    const rawHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);

    return {
      snapshots: rawSnapshots ? (JSON.parse(rawSnapshots) as DataSnapshot[]) : [],
      history: rawHistory ? (JSON.parse(rawHistory) as ImportHistoryRecord[]) : [],
      settings: rawSettings
        ? { ...DEFAULT_APP_SETTINGS, ...(JSON.parse(rawSettings) as Partial<AppSettings>) }
        : DEFAULT_APP_SETTINGS,
    };
  } catch {
    return {
      snapshots: [],
      history: [],
      settings: DEFAULT_APP_SETTINGS,
    };
  }
}

export function saveSnapshotsToBrowser(snapshots: DataSnapshot[]): void {
  localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(snapshots));
}

export function saveHistoryToBrowser(history: ImportHistoryRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

export function saveSettingsToBrowser(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadSessionUser(): UserAccount | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function saveSessionUser(user: UserAccount | null): void {
  if (!user) {
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
  }
}

export function clearAllBrowserData(): void {
  localStorage.removeItem(STORAGE_KEYS.SNAPSHOTS);
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
}

/**
 * Lapisan sinkronisasi eksternal (Google Apps Script Web App / REST API Backend).
 * Mengirim snapshot aktif dan riwayat ke endpoint yang dikonfigurasi di Pengaturan.
 */
export async function syncSnapshotToRemoteEndpoint(
  settings: AppSettings,
  snapshot: DataSnapshot,
  historyRecord: ImportHistoryRecord
): Promise<{ ok: boolean; message: string }> {
  const { mode, endpointUrl, authHeader } = settings.backend;
  if (mode === 'BROWSER_LOCAL' || !endpointUrl.trim()) {
    return {
      ok: false,
      message:
        'Penyimpanan masih menggunakan memori lokal browser (sementara). Konfigurasikan URL Google Apps Script atau Backend API di menu Pengaturan untuk penyimpanan permanen.',
    };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (authHeader.trim()) {
      headers['Authorization'] = authHeader.trim();
    }

    const response = await fetch(endpointUrl.trim(), {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'REPLACE_SNAPSHOT',
        snapshot,
        historyRecord,
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        message: `Endpoint merespons status HTTP ${response.status}. Snapshot tetap tersimpan sementara di browser.`,
      };
    }

    return {
      ok: true,
      message: 'Snapshot berhasil disinkronkan ke backend eksternal.',
    };
  } catch (err) {
    return {
      ok: false,
      message: `Gagal terhubung ke endpoint eksternal (${
        err instanceof Error ? err.message : 'Network error'
      }). Snapshot tetap aman di penyimpanan sementara browser.`,
    };
  }
}

interface SimLineSpec {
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
  // Cumulative realization ratios at month 3, 6, 9, 11
  ratios: { m3: number; m6: number; m9: number; m11: number };
  type: 'GAJI' | 'BARJAS' | 'UPGUTU' | 'MIXED';
}

const SIMULATION_SPECS: SimLineSpec[] = [
  {
    programKode: '5.01.01',
    programNama: 'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
    kegiatanKode: '5.01.01.2.02',
    kegiatanNama: 'Administrasi Keuangan Perangkat Daerah',
    subkegiatanKode: '5.01.01.2.02.0001',
    subkegiatanNama: 'Penyediaan Gaji dan Tunjangan ASN',
    rekeningKode: '5.1.01.01.01.0001',
    rekeningUraian: 'Belanja Gaji Pokok PNS',
    sumberDana: 'DAU',
    pagu: 1920000000,
    ratios: { m3: 0.24, m6: 0.49, m9: 0.74, m11: 0.91 },
    type: 'GAJI',
  },
  {
    programKode: '5.01.01',
    programNama: 'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
    kegiatanKode: '5.01.01.2.02',
    kegiatanNama: 'Administrasi Keuangan Perangkat Daerah',
    subkegiatanKode: '5.01.01.2.02.0001',
    subkegiatanNama: 'Penyediaan Gaji dan Tunjangan ASN',
    rekeningKode: '5.1.01.02.01.0001',
    rekeningUraian: 'Tambahan Penghasilan Berdasarkan Beban Kerja PNS',
    sumberDana: 'PAD',
    pagu: 640000000,
    ratios: { m3: 0.2, m6: 0.45, m9: 0.68, m11: 0.85 },
    type: 'GAJI',
  },
  {
    programKode: '5.01.01',
    programNama: 'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
    kegiatanKode: '5.01.01.2.06',
    kegiatanNama: 'Administrasi Umum Perangkat Daerah',
    subkegiatanKode: '5.01.01.2.06.0002',
    subkegiatanNama: 'Penyediaan Peralatan dan Perlengkapan Kantor',
    rekeningKode: '5.1.02.01.01.0024',
    rekeningUraian: 'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor',
    sumberDana: 'DAU',
    pagu: 96000000,
    ratios: { m3: 0.18, m6: 0.42, m9: 0.65, m11: 0.82 },
    type: 'MIXED',
  },
  {
    programKode: '5.01.01',
    programNama: 'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
    kegiatanKode: '5.01.01.2.08',
    kegiatanNama: 'Penyediaan Jasa Penunjang Urusan Pemerintahan Daerah',
    subkegiatanKode: '5.01.01.2.08.0004',
    subkegiatanNama: 'Penyediaan Jasa Pelayanan Umum Kantor',
    rekeningKode: '5.1.02.02.01.0061',
    rekeningUraian: 'Belanja Tagihan Listrik, Air dan Internet Kantor',
    sumberDana: 'DAU',
    pagu: 120000000,
    ratios: { m3: 0.22, m6: 0.46, m9: 0.71, m11: 0.88 },
    type: 'UPGUTU',
  },
  {
    programKode: '5.01.02',
    programNama: 'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.02.2.01',
    kegiatanNama: 'Penyusunan Perencanaan dan Pendanaan',
    subkegiatanKode: '5.01.02.2.01.0001',
    subkegiatanNama: 'Analisis Kondisi Daerah, Permasalahan, dan Isu Strategis Pembangunan Daerah',
    rekeningKode: '5.1.02.02.01.0003',
    rekeningUraian: 'Honorarium Narasumber, Pembahas, dan Tim Penyusun RKPD',
    sumberDana: 'DAU',
    pagu: 185000000,
    ratios: { m3: 0.15, m6: 0.48, m9: 0.64, m11: 0.76 },
    type: 'MIXED',
  },
  {
    programKode: '5.01.02',
    programNama: 'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.02.2.01',
    kegiatanNama: 'Penyusunan Perencanaan dan Pendanaan',
    subkegiatanKode: '5.01.02.2.01.0004',
    subkegiatanNama: 'Pelaksanaan Musrenbang Kabupaten/Kota',
    rekeningKode: '5.1.02.01.01.0052',
    rekeningUraian: 'Belanja Makanan dan Minuman Rapat Musrenbang',
    sumberDana: 'DAU',
    pagu: 160000000,
    ratios: { m3: 0.65, m6: 0.92, m9: 0.95, m11: 0.95 },
    type: 'UPGUTU',
  },
  {
    programKode: '5.01.02',
    programNama: 'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.02.2.03',
    kegiatanNama: 'Pengendalian, Evaluasi dan Pelaporan Bidang Perencanaan Pembangunan Daerah',
    subkegiatanKode: '5.01.02.2.03.0001',
    subkegiatanNama: 'Koordinasi Pengendalian Perencanaan dan Pelaksanaan Pembangunan Daerah di Kabupaten/Kota',
    rekeningKode: '5.1.02.04.01.0001',
    rekeningUraian: 'Belanja Perjalanan Dinas Monitoring Lapangan',
    sumberDana: 'DAU',
    pagu: 145000000,
    ratios: { m3: 0.08, m6: 0.16, m9: 0.28, m11: 0.34 },
    type: 'UPGUTU',
  },
  {
    programKode: '5.01.03',
    programNama: 'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.03.2.01',
    kegiatanNama: 'Koordinasi Perencanaan Bidang Pemerintahan dan Pembangunan Manusia',
    subkegiatanKode: '5.01.03.2.01.0001',
    subkegiatanNama: 'Koordinasi Penyusunan Dokumen Perencanaan Pembangunan Daerah Bidang Pemerintahan',
    rekeningKode: '5.1.02.01.01.0052',
    rekeningUraian: 'Belanja Makanan dan Minuman Rapat Desk OPD',
    sumberDana: 'DAU',
    pagu: 110000000,
    ratios: { m3: 0.12, m6: 0.38, m9: 0.59, m11: 0.74 },
    type: 'UPGUTU',
  },
  {
    programKode: '5.01.03',
    programNama: 'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.03.2.02',
    kegiatanNama: 'Koordinasi Perencanaan Bidang Perekonomian dan Sumber Daya Alam (SDA)',
    subkegiatanKode: '5.01.03.2.02.0002',
    subkegiatanNama: 'Koordinasi Penyusunan Dokumen Perencanaan Pembangunan Daerah Bidang SDA',
    rekeningKode: '5.1.02.02.01.0011',
    rekeningUraian: 'Belanja Jasa Konsultansi Kajian Perekonomian & Kawasan Strategis',
    sumberDana: 'DBH',
    pagu: 225000000,
    ratios: { m3: 0, m6: 0, m9: 0.18, m11: 0.29 },
    type: 'BARJAS',
  },
  {
    programKode: '5.01.03',
    programNama: 'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
    kegiatanKode: '5.01.03.2.03',
    kegiatanNama: 'Koordinasi Perencanaan Bidang Infrastruktur dan Kewilayahan',
    subkegiatanKode: '5.01.03.2.03.0001',
    subkegiatanNama: 'Koordinasi Sinkronisasi Rencana Tata Ruang Wilayah Kabupaten Nagekeo',
    rekeningKode: '5.1.02.04.01.0001',
    rekeningUraian: 'Belanja Perjalanan Dinas Konsultasi Teknis Infrastruktur',
    sumberDana: 'DAK',
    pagu: 135000000,
    ratios: { m3: 0, m6: 0, m9: 0, m11: 0 },
    type: 'UPGUTU',
  },
  {
    programKode: '5.05.02',
    programNama: 'PROGRAM PENELITIAN DAN PENGEMBANGAN DAERAH',
    kegiatanKode: '5.05.02.2.01',
    kegiatanNama: 'Penelitian dan Pengembangan Bidang Penyelenggaraan Pemerintahan dan Pengkajian Peraturan',
    subkegiatanKode: '5.05.02.2.01.0001',
    subkegiatanNama: 'Fasilitasi, Pelaksanaan dan Evaluasi Penelitian dan Pengembangan Bidang Pemerintahan',
    rekeningKode: '5.1.02.02.01.0014',
    rekeningUraian: 'Belanja Jasa Tenaga Ahli Riset Kebijakan Daerah',
    sumberDana: 'DAU',
    pagu: 260000000,
    ratios: { m3: 0.1, m6: 0.35, m9: 0.56, m11: 0.69 },
    type: 'BARJAS',
  },
  {
    programKode: '5.05.02',
    programNama: 'PROGRAM PENELITIAN DAN PENGEMBANGAN DAERAH',
    kegiatanKode: '5.05.02.2.04',
    kegiatanNama: 'Pengembangan Inovasi dan Teknologi',
    subkegiatanKode: '5.05.02.2.04.0003',
    subkegiatanNama: 'Sosialisasi dan Diseminasi Hasil-Hasil Kelitbangan dan Inovasi Daerah',
    rekeningKode: '5.1.02.01.01.0026',
    rekeningUraian: 'Belanja Cetak Prosiding dan Publikasi Inovasi Daerah',
    sumberDana: 'PAD',
    pagu: 85000000,
    ratios: { m3: 0, m6: 0, m9: 0, m11: 0 },
    type: 'BARJAS',
  },
];

function buildSimulationItems(
  tahun: number,
  bulan: number,
  ratioKey: 'm3' | 'm6' | 'm9' | 'm11'
): BudgetLineItem[] {
  return SIMULATION_SPECS.map((spec, idx) => {
    const totalRealisasi = Math.round((spec.pagu * spec.ratios[ratioKey]) / 1000) * 1000;
    let spjLsGaji = 0;
    let spjLsBarangJasa = 0;
    let spjUpGuTu = 0;

    if (spec.type === 'GAJI') spjLsGaji = totalRealisasi;
    else if (spec.type === 'BARJAS') spjLsBarangJasa = totalRealisasi;
    else if (spec.type === 'UPGUTU') spjUpGuTu = totalRealisasi;
    else {
      spjLsBarangJasa = Math.round((totalRealisasi * 0.65) / 1000) * 1000;
      spjUpGuTu = totalRealisasi - spjLsBarangJasa;
    }

    return {
      id: buildCompositeItemId(
        spec.programKode,
        spec.kegiatanKode,
        spec.subkegiatanKode,
        spec.rekeningKode,
        spec.sumberDana
      ),
      programKode: spec.programKode,
      programNama: spec.programNama,
      kegiatanKode: spec.kegiatanKode,
      kegiatanNama: spec.kegiatanNama,
      subkegiatanKode: spec.subkegiatanKode,
      subkegiatanNama: spec.subkegiatanNama,
      rekeningKode: spec.rekeningKode,
      rekeningUraian: spec.rekeningUraian,
      sumberDana: spec.sumberDana,
      pagu: spec.pagu,
      spjLsGaji,
      spjLsBarangJasa,
      spjUpGuTu,
      totalRealisasi,
      sisaAnggaran: spec.pagu - totalRealisasi,
      persentaseRealisasi: calculatePersentase(totalRealisasi, spec.pagu),
      periodeBulan: bulan,
      tahunAnggaran: tahun,
      rowNumber: idx + 6,
      warnings: [],
    };
  });
}

/**
 * Menghasilkan dataset simulasi uji coba (BUKAN DATA AKTUAL) untuk verifikasi fitur grafik triwulan,
 * monitoring subkegiatan, filter, dan mekanisme Replace Snapshot sebelum file Excel resmi diunggah.
 */
export function createSimulationDataset(tahun = 2026): {
  snapshots: DataSnapshot[];
  history: ImportHistoryRecord[];
} {
  const periods: { bulan: number; ratioKey: 'm3' | 'm6' | 'm9' | 'm11'; dateIso: string; active: boolean }[] = [
    { bulan: 3, ratioKey: 'm3', dateIso: `${tahun}-03-31T16:15:00.000Z`, active: false },
    { bulan: 6, ratioKey: 'm6', dateIso: `${tahun}-06-30T15:40:00.000Z`, active: false },
    { bulan: 9, ratioKey: 'm9', dateIso: `${tahun}-09-30T16:20:00.000Z`, active: false },
    { bulan: 11, ratioKey: 'm11', dateIso: `${tahun}-11-25T10:30:00.000Z`, active: true },
  ];

  const snapshots: DataSnapshot[] = [];
  const history: ImportHistoryRecord[] = [];

  periods.forEach((p, idx) => {
    const items = buildSimulationItems(tahun, p.bulan, p.ratioKey);
    const totalPagu = items.reduce((s, i) => s + i.pagu, 0);
    const totalRealisasi = items.reduce((s, i) => s + i.totalRealisasi, 0);
    const bulanLabel = formatBulanLabel(p.bulan);
    const snapId = `sim-snap-${tahun}-m${p.bulan}`;
    const fileName = `[SIMULASI]_Kertas_Kerja_SPJ_${bulanLabel}_${tahun}.xlsx`;

    snapshots.push({
      id: snapId,
      tahunAnggaran: tahun,
      periodeBulan: p.bulan,
      periodeLabel: `s.d. ${bulanLabel} ${tahun}`,
      triwulan: getTriwulanFromBulan(p.bulan),
      fileName,
      sheetName: 'Kertas_Kerja_SPJ',
      importedAt: p.dateIso,
      importedBy: 'Mode Simulasi Uji Coba',
      sourceType: 'SIMULATION',
      items,
      totalPagu,
      totalRealisasi,
      sisaAnggaran: totalPagu - totalRealisasi,
      persentaseRealisasi: calculatePersentase(totalRealisasi, totalPagu),
      isActive: p.active,
      catatan: 'Data simulasi pengujian — unggah file Excel resmi BAPPERIDA untuk data aktual.',
    });

    history.unshift({
      id: `sim-hist-${tahun}-m${p.bulan}`,
      fileName,
      sheetName: 'Kertas_Kerja_SPJ',
      importedAt: p.dateIso,
      tahunAnggaran: tahun,
      periodeBulan: p.bulan,
      periodeLabel: `s.d. ${bulanLabel} ${tahun}`,
      importedBy: 'Mode Simulasi Uji Coba',
      status: 'BERHASIL',
      sourceType: 'SIMULATION',
      totalRowsProcessed: items.length,
      skippedSubtotalRows: 4,
      addedCount: idx === 0 ? items.length : 0,
      changedCount: idx === 0 ? 0 : items.filter((i) => i.totalRealisasi > 0).length,
      unchangedCount: idx === 0 ? 0 : items.filter((i) => i.totalRealisasi === 0).length,
      missingCount: 0,
      snapshotId: snapId,
    });
  });

  return { snapshots, history };
}
