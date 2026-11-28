import { AppSettings, ColumnMapping, MappingFieldKey, UserAccount } from '../types/sipanggar';

export const APP_IDENTITY = {
  shortName: 'SIPANGGAR',
  fullName: 'Sistem Informasi Pemantauan Anggaran dan Realisasi Keuangan',
  agencyName: 'BAPPERIDA Kabupaten Nagekeo',
  agencyFullName:
    'Badan Perencanaan Pembangunan, Riset dan Inovasi Daerah Kabupaten Nagekeo',
  tagline:
    'Digitalisasi Pemantauan Anggaran dan Realisasi Keuangan pada BAPPERIDA Kabupaten Nagekeo',
  motto: 'Nagekeo Maju, Mandiri dan Berdaya Saing',
  logoUrl: '/assets/aistudio/Lambang_Kabupaten_Nagekeo_e44b09ee.png',
};

/**
 * Nama 4 program resmi BAPPERIDA Kabupaten Nagekeo sesuai kertas kerja pengesahan keuangan.
 * Dilarang menyingkat atau mengubah redaksi resmi.
 */
export const OFFICIAL_BAPPERIDA_PROGRAMS: readonly string[] = [
  'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA',
  'PROGRAM PERENCANAAN, PENGENDALIAN DAN EVALUASI PEMBANGUNAN DAERAH',
  'PROGRAM KOORDINASI DAN SINKRONISASI PERENCANAAN PEMBANGUNAN DAERAH',
  'PROGRAM PENELITIAN DAN PENGEMBANGAN DAERAH',
];

export const BULAN_OPTIONS = [
  { value: 1, label: 'Januari', triwulan: 1 as const },
  { value: 2, label: 'Februari', triwulan: 1 as const },
  { value: 3, label: 'Maret', triwulan: 1 as const },
  { value: 4, label: 'April', triwulan: 2 as const },
  { value: 5, label: 'Mei', triwulan: 2 as const },
  { value: 6, label: 'Juni', triwulan: 2 as const },
  { value: 7, label: 'Juli', triwulan: 3 as const },
  { value: 8, label: 'Agustus', triwulan: 3 as const },
  { value: 9, label: 'September', triwulan: 3 as const },
  { value: 10, label: 'Oktober', triwulan: 4 as const },
  { value: 11, label: 'November', triwulan: 4 as const },
  { value: 12, label: 'Desember', triwulan: 4 as const },
];

export const TRIWULAN_META = [
  { triwulan: 1 as const, label: 'Triwulan I', rentangBulan: 'Januari – Maret', endMonth: 3, prevEndMonth: null },
  { triwulan: 2 as const, label: 'Triwulan II', rentangBulan: 'April – Juni', endMonth: 6, prevEndMonth: 3 },
  { triwulan: 3 as const, label: 'Triwulan III', rentangBulan: 'Juli – September', endMonth: 9, prevEndMonth: 6 },
  { triwulan: 4 as const, label: 'Triwulan IV', rentangBulan: 'Oktober – Desember', endMonth: 12, prevEndMonth: 9 },
];

export const TAHUN_ANGGARAN_OPTIONS = [2026];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  thresholds: {
    batasRealisasiBaik: 50, // 0% = Belum Terealisasi, >0% & <50% = Realisasi Rendah, >=50% = Realisasi Baik
  },
  backend: {
    mode: 'BROWSER_LOCAL',
    endpointUrl: '',
    authHeader: '',
  },
  defaultTahunAnggaran: 2026,
};

export const DEMO_USERS: UserAccount[] = [
  {
    id: 'usr-admin-1',
    username: 'admin.keuangan',
    namaLengkap: 'Maria Yosefina Ndoi, S.E.',
    jabatan: 'Admin Keuangan & Pengelola Data',
    role: 'ADMIN',
    nip: '19880412 201503 2 004',
  },
  {
    id: 'usr-pimpinan-1',
    username: 'kepala.bapperida',
    namaLengkap: 'Drs. Yohanes Bosco Meo, M.Si.',
    jabatan: 'Kepala BAPPERIDA Kabupaten Nagekeo',
    role: 'PIMPINAN',
    nip: '19720918 199803 1 007',
  },
];

export const MAPPING_FIELD_LABELS: {
  key: MappingFieldKey;
  label: string;
  required: boolean;
  hint: string;
}[] = [
  { key: 'programKode', label: 'Kode Program', required: false, hint: 'Contoh: 5.01.01' },
  { key: 'programNama', label: 'Nama Program', required: true, hint: 'Nama program resmi BAPPERIDA' },
  { key: 'kegiatanKode', label: 'Kode Kegiatan', required: false, hint: 'Contoh: 5.01.01.2.01' },
  { key: 'kegiatanNama', label: 'Nama Kegiatan', required: true, hint: 'Nama kegiatan pada kertas kerja' },
  { key: 'subkegiatanKode', label: 'Kode Subkegiatan', required: true, hint: 'Wajib untuk identitas unik subkegiatan' },
  { key: 'subkegiatanNama', label: 'Nama Subkegiatan', required: true, hint: 'Nama subkegiatan pada DPA/SPJ' },
  { key: 'rekeningKode', label: 'Kode Rekening', required: true, hint: 'Contoh: 5.1.02.01.01.0024' },
  { key: 'rekeningUraian', label: 'Uraian Rekening', required: true, hint: 'Uraian belanja/rekening' },
  { key: 'sumberDana', label: 'Sumber Dana', required: true, hint: 'Contoh: DAU, DAK, PAD, DBH' },
  { key: 'pagu', label: 'Pagu Anggaran (Rp)', required: true, hint: 'Nilai pagu anggaran tahunan' },
  { key: 'spjLsGaji', label: 'SPJ LS Gaji', required: false, hint: 'Kumulatif realisasi SPJ LS Gaji' },
  { key: 'spjLsBarangJasa', label: 'SPJ LS Barang & Jasa', required: false, hint: 'Kumulatif realisasi SPJ LS Barjas' },
  { key: 'spjUpGuTu', label: 'SPJ UP / GU / TU', required: false, hint: 'Kumulatif realisasi SPJ UP/GU/TU' },
  { key: 'totalSpj', label: 'Total Realisasi / Total SPJ', required: false, hint: 'Opsional bila dihitung dari rincian SPJ atau validasi silang' },
  { key: 'sisaAnggaran', label: 'Sisa Anggaran (Kertas Kerja)', required: false, hint: 'Opsional untuk validasi silang kertas kerja' },
];

export const EMPTY_COLUMN_MAPPING: ColumnMapping = {
  programKode: null,
  programNama: null,
  kegiatanKode: null,
  kegiatanNama: null,
  subkegiatanKode: null,
  subkegiatanNama: null,
  rekeningKode: null,
  rekeningUraian: null,
  sumberDana: null,
  pagu: null,
  spjLsGaji: null,
  spjLsBarangJasa: null,
  spjUpGuTu: null,
  totalSpj: null,
  sisaAnggaran: null,
};
