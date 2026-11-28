import { BULAN_OPTIONS, OFFICIAL_BAPPERIDA_PROGRAMS, TRIWULAN_META } from '../config/appConfig';
import {
  BudgetLineItem,
  DataSnapshot,
  KegiatanAggregate,
  ProgramAggregate,
  QuarterlySummary,
  SubkegiatanAggregate,
  SubkegiatanStatus,
  ThresholdConfig,
} from '../types/sipanggar';

export function formatRupiah(value: number): string {
  if (!Number.isFinite(value)) return 'Rp 0';
  const isNegative = value < 0;
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(value)));
  return isNegative ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatPersen(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0,00%';
  return `${value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatBulanLabel(bulan: number): string {
  return BULAN_OPTIONS.find((b) => b.value === bulan)?.label ?? `Bulan ${bulan}`;
}

export function getTriwulanFromBulan(bulan: number): 1 | 2 | 3 | 4 {
  if (bulan <= 3) return 1;
  if (bulan <= 6) return 2;
  if (bulan <= 9) return 3;
  return 4;
}

export function calculatePersentase(realisasi: number, pagu: number): number {
  if (!Number.isFinite(pagu) || pagu <= 0) return 0;
  if (!Number.isFinite(realisasi)) return 0;
  return (realisasi / pagu) * 100;
}

export function getSubkegiatanStatus(
  persentase: number,
  thresholds: ThresholdConfig
): SubkegiatanStatus {
  if (!Number.isFinite(persentase) || persentase <= 0) {
    return 'BELUM_TEREALISASI';
  }
  if (persentase < thresholds.batasRealisasiBaik) {
    return 'REALISASI_RENDAH';
  }
  return 'REALISASI_BAIK';
}

export function getStatusLabel(status: SubkegiatanStatus): string {
  switch (status) {
    case 'BELUM_TEREALISASI':
      return 'Belum Terealisasi';
    case 'REALISASI_RENDAH':
      return 'Realisasi Rendah';
    case 'REALISASI_BAIK':
      return 'Realisasi Baik';
  }
}

export function buildCompositeItemId(
  programKode: string,
  kegiatanKode: string,
  subkegiatanKode: string,
  rekeningKode: string,
  sumberDana: string
): string {
  const norm = (s: string) => s.trim().toUpperCase().replace(/\s+/g, ' ');
  return [
    norm(programKode),
    norm(kegiatanKode),
    norm(subkegiatanKode),
    norm(rekeningKode),
    norm(sumberDana || 'UMUM'),
  ].join('::');
}

export function aggregateByProgram(items: BudgetLineItem[]): ProgramAggregate[] {
  const map = new Map<
    string,
    {
      programKode: string;
      programNama: string;
      pagu: number;
      totalRealisasi: number;
      kegiatanKeys: Set<string>;
      subkegiatanKeys: Set<string>;
    }
  >();

  for (const item of items) {
    // Group primarily by official/exact program name + code
    const key = `${item.programKode.trim()}::${item.programNama.trim()}`;
    const existing = map.get(key);
    const kegKey = `${item.programKode}::${item.kegiatanKode}::${item.kegiatanNama}`;
    const subKey = `${kegKey}::${item.subkegiatanKode}::${item.subkegiatanNama}`;

    if (existing) {
      existing.pagu += item.pagu;
      existing.totalRealisasi += item.totalRealisasi;
      existing.kegiatanKeys.add(kegKey);
      existing.subkegiatanKeys.add(subKey);
    } else {
      map.set(key, {
        programKode: item.programKode,
        programNama: item.programNama,
        pagu: item.pagu,
        totalRealisasi: item.totalRealisasi,
        kegiatanKeys: new Set([kegKey]),
        subkegiatanKeys: new Set([subKey]),
      });
    }
  }

  const list: ProgramAggregate[] = Array.from(map.values()).map((entry) => {
    const sisaAnggaran = entry.pagu - entry.totalRealisasi;
    return {
      programKode: entry.programKode,
      programNama: entry.programNama,
      pagu: entry.pagu,
      totalRealisasi: entry.totalRealisasi,
      sisaAnggaran,
      persentaseRealisasi: calculatePersentase(entry.totalRealisasi, entry.pagu),
      jumlahKegiatan: entry.kegiatanKeys.size,
      jumlahSubkegiatan: entry.subkegiatanKeys.size,
    };
  });

  // Sort according to official BAPPERIDA program order when matching, otherwise by code
  return list.sort((a, b) => {
    const idxA = OFFICIAL_BAPPERIDA_PROGRAMS.indexOf(a.programNama.toUpperCase());
    const idxB = OFFICIAL_BAPPERIDA_PROGRAMS.indexOf(b.programNama.toUpperCase());
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.programKode.localeCompare(b.programKode);
  });
}

export function aggregateByKegiatan(items: BudgetLineItem[]): KegiatanAggregate[] {
  const map = new Map<
    string,
    {
      key: string;
      programKode: string;
      programNama: string;
      kegiatanKode: string;
      kegiatanNama: string;
      pagu: number;
      totalRealisasi: number;
      subKeys: Set<string>;
    }
  >();

  for (const item of items) {
    const key = `${item.programKode}::${item.kegiatanKode}::${item.kegiatanNama}`;
    const subKey = `${key}::${item.subkegiatanKode}::${item.subkegiatanNama}`;
    const existing = map.get(key);
    if (existing) {
      existing.pagu += item.pagu;
      existing.totalRealisasi += item.totalRealisasi;
      existing.subKeys.add(subKey);
    } else {
      map.set(key, {
        key,
        programKode: item.programKode,
        programNama: item.programNama,
        kegiatanKode: item.kegiatanKode,
        kegiatanNama: item.kegiatanNama,
        pagu: item.pagu,
        totalRealisasi: item.totalRealisasi,
        subKeys: new Set([subKey]),
      });
    }
  }

  return Array.from(map.values())
    .map((entry) => ({
      key: entry.key,
      programKode: entry.programKode,
      programNama: entry.programNama,
      kegiatanKode: entry.kegiatanKode,
      kegiatanNama: entry.kegiatanNama,
      pagu: entry.pagu,
      totalRealisasi: entry.totalRealisasi,
      sisaAnggaran: entry.pagu - entry.totalRealisasi,
      persentaseRealisasi: calculatePersentase(entry.totalRealisasi, entry.pagu),
      jumlahSubkegiatan: entry.subKeys.size,
    }))
    .sort((a, b) => a.kegiatanKode.localeCompare(b.kegiatanKode));
}

export function aggregateBySubkegiatan(
  items: BudgetLineItem[],
  thresholds: ThresholdConfig
): SubkegiatanAggregate[] {
  const map = new Map<
    string,
    {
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
      rekeningItems: BudgetLineItem[];
    }
  >();

  for (const item of items) {
    // Use hierarchical codes + name so duplicate subkegiatan names under different parents never merge
    const key = `${item.programKode}::${item.kegiatanKode}::${item.subkegiatanKode}::${item.subkegiatanNama}`;
    const existing = map.get(key);
    if (existing) {
      existing.pagu += item.pagu;
      existing.spjLsGaji += item.spjLsGaji;
      existing.spjLsBarangJasa += item.spjLsBarangJasa;
      existing.spjUpGuTu += item.spjUpGuTu;
      existing.totalRealisasi += item.totalRealisasi;
      existing.rekeningItems.push(item);
    } else {
      map.set(key, {
        key,
        programKode: item.programKode,
        programNama: item.programNama,
        kegiatanKode: item.kegiatanKode,
        kegiatanNama: item.kegiatanNama,
        subkegiatanKode: item.subkegiatanKode,
        subkegiatanNama: item.subkegiatanNama,
        pagu: item.pagu,
        spjLsGaji: item.spjLsGaji,
        spjLsBarangJasa: item.spjLsBarangJasa,
        spjUpGuTu: item.spjUpGuTu,
        totalRealisasi: item.totalRealisasi,
        rekeningItems: [item],
      });
    }
  }

  return Array.from(map.values())
    .map((entry) => {
      const persentaseRealisasi = calculatePersentase(entry.totalRealisasi, entry.pagu);
      return {
        key: entry.key,
        programKode: entry.programKode,
        programNama: entry.programNama,
        kegiatanKode: entry.kegiatanKode,
        kegiatanNama: entry.kegiatanNama,
        subkegiatanKode: entry.subkegiatanKode,
        subkegiatanNama: entry.subkegiatanNama,
        pagu: entry.pagu,
        spjLsGaji: entry.spjLsGaji,
        spjLsBarangJasa: entry.spjLsBarangJasa,
        spjUpGuTu: entry.spjUpGuTu,
        totalRealisasi: entry.totalRealisasi,
        sisaAnggaran: entry.pagu - entry.totalRealisasi,
        persentaseRealisasi,
        status: getSubkegiatanStatus(persentaseRealisasi, thresholds),
        rekeningItems: entry.rekeningItems,
      };
    })
    .sort((a, b) => a.subkegiatanKode.localeCompare(b.subkegiatanKode));
}

/**
 * Menghitung realisasi per triwulan secara BENAR tanpa menjumlahkan angka kumulatif antarbulan.
 * Realisasi Triwulan dihitung dari selisih kumulatif penutup triwulan terhadap kumulatif penutup triwulan sebelumnya.
 * Jika snapshot historis penutup triwulan tidak tersedia, triwulan ditandai "Belum Lengkap".
 */
export function calculateQuarterlySummaries(
  allSnapshots: DataSnapshot[],
  activeSnapshot: DataSnapshot | null,
  tahunAnggaran: number
): QuarterlySummary[] {
  const yearSnapshots = allSnapshots
    .filter((s) => s.tahunAnggaran === tahunAnggaran)
    .sort((a, b) => new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime());

  // Pick the latest confirmed snapshot per reporting month
  const snapshotByMonth = new Map<number, DataSnapshot>();
  for (const snap of yearSnapshots) {
    if (!snapshotByMonth.has(snap.periodeBulan)) {
      snapshotByMonth.set(snap.periodeBulan, snap);
    }
  }

  // Also ensure activeSnapshot is represented if it belongs to this year
  if (activeSnapshot && activeSnapshot.tahunAnggaran === tahunAnggaran) {
    snapshotByMonth.set(activeSnapshot.periodeBulan, activeSnapshot);
  }

  const basePagu =
    activeSnapshot && activeSnapshot.tahunAnggaran === tahunAnggaran
      ? activeSnapshot.totalPagu
      : yearSnapshots[0]?.totalPagu ?? 0;

  return TRIWULAN_META.map((meta) => {
    const startMonth = meta.triwulan === 1 ? 1 : meta.prevEndMonth! + 1;

    // Find exact closing snapshot (e.g. month 3, 6, 9, 12) or latest month inside the quarter
    let endSnap: DataSnapshot | undefined = snapshotByMonth.get(meta.endMonth);
    let endMonthUsed = meta.endMonth;

    if (!endSnap) {
      for (let m = meta.endMonth - 1; m >= startMonth; m--) {
        if (snapshotByMonth.has(m)) {
          endSnap = snapshotByMonth.get(m);
          endMonthUsed = m;
          break;
        }
      }
    }

    const prevSnap = meta.prevEndMonth ? snapshotByMonth.get(meta.prevEndMonth) : undefined;
    const pagu = endSnap?.totalPagu ?? basePagu;

    if (!endSnap) {
      return {
        triwulan: meta.triwulan,
        label: meta.label,
        rentangBulan: meta.rentangBulan,
        pagu,
        realisasiTriwulan: null,
        realisasiKumulatif: null,
        sisaAnggaran: null,
        persentaseTriwulan: null,
        persentaseKumulatif: null,
        isComplete: false,
        keterangan: `Data periode ${meta.label} (${meta.rentangBulan}) belum diimpor.`,
        sumberPeriode: 'Belum tersedia',
      };
    }

    if (meta.triwulan === 1) {
      const realisasiTriwulan = endSnap.totalRealisasi;
      const isFullQuarter = endMonthUsed === meta.endMonth;
      return {
        triwulan: 1,
        label: meta.label,
        rentangBulan: meta.rentangBulan,
        pagu,
        realisasiTriwulan,
        realisasiKumulatif: endSnap.totalRealisasi,
        sisaAnggaran: pagu - endSnap.totalRealisasi,
        persentaseTriwulan: calculatePersentase(realisasiTriwulan, pagu),
        persentaseKumulatif: calculatePersentase(endSnap.totalRealisasi, pagu),
        isComplete: isFullQuarter,
        keterangan: isFullQuarter
          ? 'Realisasi kumulatif s.d. Maret (penuh Triwulan I).'
          : `Data sementara s.d. ${formatBulanLabel(endMonthUsed)} (Triwulan I belum penuh).`,
        sumberPeriode: `s.d. ${formatBulanLabel(endMonthUsed)} ${tahunAnggaran}`,
      };
    }

    // For Triwulan II, III, IV we MUST have the prior quarter-end cumulative snapshot
    if (!prevSnap) {
      return {
        triwulan: meta.triwulan,
        label: meta.label,
        rentangBulan: meta.rentangBulan,
        pagu,
        realisasiTriwulan: null,
        realisasiKumulatif: endSnap.totalRealisasi,
        sisaAnggaran: pagu - endSnap.totalRealisasi,
        persentaseTriwulan: null,
        persentaseKumulatif: calculatePersentase(endSnap.totalRealisasi, pagu),
        isComplete: false,
        keterangan: `Data triwulan belum lengkap: diperlukan snapshot penutup ${formatBulanLabel(
          meta.prevEndMonth!
        )} untuk menghitung selisih murni ${meta.label} tanpa penghitungan ganda.`,
        sumberPeriode: `Kumulatif s.d. ${formatBulanLabel(endMonthUsed)} ${tahunAnggaran}`,
      };
    }

    const realisasiTriwulan = Math.max(0, endSnap.totalRealisasi - prevSnap.totalRealisasi);
    const isFullQuarter = endMonthUsed === meta.endMonth;

    return {
      triwulan: meta.triwulan,
      label: meta.label,
      rentangBulan: meta.rentangBulan,
      pagu,
      realisasiTriwulan,
      realisasiKumulatif: endSnap.totalRealisasi,
      sisaAnggaran: pagu - endSnap.totalRealisasi,
      persentaseTriwulan: calculatePersentase(realisasiTriwulan, pagu),
      persentaseKumulatif: calculatePersentase(endSnap.totalRealisasi, pagu),
      isComplete: isFullQuarter,
      keterangan: isFullQuarter
        ? `Selisih kumulatif ${formatBulanLabel(endMonthUsed)} dikurangi ${formatBulanLabel(
            meta.prevEndMonth!
          )}.`
        : `Berjalan s.d. ${formatBulanLabel(endMonthUsed)} (selisih terhadap ${formatBulanLabel(
            meta.prevEndMonth!
          )}).`,
      sumberPeriode: `${formatBulanLabel(meta.prevEndMonth!)} → ${formatBulanLabel(
        endMonthUsed
      )} ${tahunAnggaran}`,
    };
  });
}
