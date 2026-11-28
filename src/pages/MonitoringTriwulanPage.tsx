import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import {
  aggregateByProgram,
  aggregateBySubkegiatan,
  calculatePersentase,
  formatBulanLabel,
  formatPersen,
  formatRupiah,
  getStatusLabel,
} from '../services/calculationService';
import { TRIWULAN_META } from '../config/appConfig';

export const MonitoringTriwulanPage: React.FC = () => {
  const {
    snapshots,
    selectedTahun,
    quarterlySummaries,
    settings,
    setSelectedSubkegiatan,
  } = useSipanggar();

  const [selectedTriwulan, setSelectedTriwulan] = useState<1 | 2 | 3 | 4>(4);

  const activeQuarterMeta = TRIWULAN_META.find((t) => t.triwulan === selectedTriwulan)!;
  const activeQuarterSummary = quarterlySummaries.find((q) => q.triwulan === selectedTriwulan)!;

  // Find snapshot matching selected quarter end or latest inside the quarter
  const quarterSnapData = useMemo(() => {
    const yearSnaps = snapshots
      .filter((s) => s.tahunAnggaran === selectedTahun)
      .sort((a, b) => new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime());

    const byMonth = new Map<number, (typeof yearSnaps)[0]>();
    for (const s of yearSnaps) {
      if (!byMonth.has(s.periodeBulan)) byMonth.set(s.periodeBulan, s);
    }

    const startMonth = selectedTriwulan === 1 ? 1 : activeQuarterMeta.prevEndMonth! + 1;
    let endSnap = byMonth.get(activeQuarterMeta.endMonth);
    if (!endSnap) {
      for (let m = activeQuarterMeta.endMonth - 1; m >= startMonth; m--) {
        if (byMonth.has(m)) {
          endSnap = byMonth.get(m);
          break;
        }
      }
    }
    const prevSnap = activeQuarterMeta.prevEndMonth
      ? byMonth.get(activeQuarterMeta.prevEndMonth)
      : undefined;

    if (!endSnap) return null;

    // Build delta items for selected quarter when possible, otherwise null delta
    const canComputePureQuarter = selectedTriwulan === 1 || Boolean(prevSnap);
    if (!canComputePureQuarter) {
      return {
        endSnap,
        prevSnap: null,
        canComputePureQuarter: false,
        quarterItems: endSnap.items,
      };
    }

    const prevMap = new Map<string, number>();
    if (prevSnap) {
      for (const item of prevSnap.items) {
        prevMap.set(item.id, item.totalRealisasi);
      }
    }

    const quarterItems = endSnap.items.map((item) => {
      const prevReal = prevMap.get(item.id) ?? 0;
      const pureQuarterReal =
        selectedTriwulan === 1 ? item.totalRealisasi : Math.max(0, item.totalRealisasi - prevReal);
      return {
        ...item,
        totalRealisasi: pureQuarterReal,
        sisaAnggaran: item.pagu - item.totalRealisasi,
        persentaseRealisasi: calculatePersentase(pureQuarterReal, item.pagu),
      };
    });

    return {
      endSnap,
      prevSnap: prevSnap ?? null,
      canComputePureQuarter: true,
      quarterItems,
    };
  }, [snapshots, selectedTahun, selectedTriwulan, activeQuarterMeta]);

  const quarterPrograms = useMemo(
    () => (quarterSnapData ? aggregateByProgram(quarterSnapData.quarterItems) : []),
    [quarterSnapData]
  );

  const quarterSubkegiatans = useMemo(
    () =>
      quarterSnapData
        ? aggregateBySubkegiatan(quarterSnapData.quarterItems, settings.thresholds)
        : [],
    [quarterSnapData, settings.thresholds]
  );

  const counts = useMemo(() => {
    let belum = 0;
    let rendah = 0;
    let baik = 0;
    for (const s of quarterSubkegiatans) {
      if (s.status === 'BELUM_TEREALISASI') belum += 1;
      else if (s.status === 'REALISASI_RENDAH') rendah += 1;
      else baik += 1;
    }
    return { belum, rendah, baik };
  }, [quarterSubkegiatans]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Monitoring Triwulan ({selectedTahun})
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Evaluasi realisasi murni per triwulan berdasarkan selisih data kumulatif antarperiode
          laporan
        </p>
      </div>

      <EmptyDataBanner />

      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-blue-950">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <div>
          <strong>Penjelasan Periode &amp; Anti-Penghitungan Ganda:</strong> File Excel kertas
          kerja pengesahan keuangan berisi angka <strong>kumulatif sejak Januari</strong>. Oleh
          karena itu, realisasi murni Triwulan II dihitung dari{' '}
          <em>Kumulatif Juni dikurangi Kumulatif Maret</em>, Triwulan III dari{' '}
          <em>Kumulatif September dikurangi Kumulatif Juni</em>, dan Triwulan IV dari{' '}
          <em>Kumulatif Akhir Triwulan IV dikurangi Kumulatif September</em>. Jika snapshot bulan
          penutup triwulan sebelumnya belum diimpor, triwulan tersebut ditandai belum lengkap.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quarterlySummaries.map((q) => {
          const isSelected = q.triwulan === selectedTriwulan;
          return (
            <button
              key={q.triwulan}
              type="button"
              onClick={() => setSelectedTriwulan(q.triwulan)}
              className={`text-left p-4 rounded-xl border transition-colors shadow-xs ${
                isSelected
                  ? 'bg-[#0F2744] text-white border-[#0F2744]'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm">{q.label}</span>
                <span
                  className={`text-[11px] ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}
                >
                  {q.rentangBulan}
                </span>
              </div>

              {q.realisasiTriwulan !== null ? (
                <>
                  <div
                    className={`mt-2 font-mono text-lg font-bold tabular-nums ${
                      isSelected ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    {formatRupiah(q.realisasiTriwulan)}
                  </div>
                  <div
                    className={`mt-1 text-xs tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Porsi Triwulan: {formatPersen(q.persentaseTriwulan ?? 0)}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-200' : 'text-slate-500'
                    }`}
                  >
                    Kumulatif: {formatRupiah(q.realisasiKumulatif ?? 0)}
                  </div>
                </>
              ) : (
                <div
                  className={`mt-3 text-xs font-medium ${
                    isSelected ? 'text-amber-300' : 'text-amber-700'
                  }`}
                >
                  Data triwulan belum lengkap
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Rincian {activeQuarterSummary.label} ({activeQuarterSummary.rentangBulan})
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">{activeQuarterSummary.keterangan}</p>
          </div>
          <div className="text-xs text-slate-500">
            Periode Sumber: <strong>{activeQuarterSummary.sumberPeriode}</strong>
          </div>
        </div>

        {!quarterSnapData ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada data kertas kerja Excel yang diimpor untuk {activeQuarterSummary.label} Tahun{' '}
            {selectedTahun}.
          </div>
        ) : !quarterSnapData.canComputePureQuarter ? (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Data kumulatif hingga {formatBulanLabel(quarterSnapData.endSnap.periodeBulan)} tersedia (
            {formatRupiah(quarterSnapData.endSnap.totalRealisasi)}), namun snapshot penutup{' '}
            <strong>{formatBulanLabel(activeQuarterMeta.prevEndMonth!)}</strong> belum diimpor
            sehingga realisasi murni {activeQuarterSummary.label} belum dapat dipisahkan secara
            akurat.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-lg border border-red-200 bg-red-50/70">
                <div className="text-xs text-red-700 font-medium">
                  Belum Terealisasi di {activeQuarterSummary.label}
                </div>
                <div className="font-display text-xl font-bold text-red-700 tabular-nums">
                  {counts.belum} Subkegiatan
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/70">
                <div className="text-xs text-amber-800 font-medium">
                  Realisasi Rendah di {activeQuarterSummary.label}
                </div>
                <div className="font-display text-xl font-bold text-amber-700 tabular-nums">
                  {counts.rendah} Subkegiatan
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/70">
                <div className="text-xs text-emerald-800 font-medium">
                  Realisasi Baik (&ge; {settings.thresholds.batasRealisasiBaik}%)
                </div>
                <div className="font-display text-xl font-bold text-emerald-700 tabular-nums">
                  {counts.baik} Subkegiatan
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">
                Ringkasan per Program ({activeQuarterSummary.label})
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-2.5 px-3">Nama Program</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Pagu Tahunan</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Realisasi Murni {activeQuarterSummary.label}
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Porsi %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quarterPrograms.map((p) => (
                      <tr key={p.programNama} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-medium text-slate-900">{p.programNama}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatRupiah(p.pagu)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                          {formatRupiah(p.totalRealisasi)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                          {formatPersen(p.persentaseRealisasi)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">
                Daftar Subkegiatan ({activeQuarterSummary.label})
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-2.5 px-3">Subkegiatan</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Pagu</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Realisasi {activeQuarterSummary.label}
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Sisa (Kumulatif)</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Porsi %</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Kategori</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quarterSubkegiatans.map((sub) => {
                      const statusClass =
                        sub.status === 'BELUM_TEREALISASI'
                          ? 'text-red-700 bg-red-50 border-red-200'
                          : sub.status === 'REALISASI_RENDAH'
                          ? 'text-amber-800 bg-amber-50 border-amber-200'
                          : 'text-emerald-800 bg-emerald-50 border-emerald-200';
                      return (
                        <tr
                          key={sub.key}
                          onClick={() => setSelectedSubkegiatan(sub)}
                          className="hover:bg-blue-50/40 cursor-pointer"
                        >
                          <td className="py-2.5 px-3">
                            <div className="font-mono text-[11px] text-slate-500">
                              {sub.subkegiatanKode}
                            </div>
                            <div className="font-medium text-slate-900">{sub.subkegiatanNama}</div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {formatRupiah(sub.pagu)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                            {formatRupiah(sub.totalRealisasi)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {formatRupiah(sub.sisaAnggaran)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                            {formatPersen(sub.persentaseRealisasi)}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                            >
                              {getStatusLabel(sub.status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
