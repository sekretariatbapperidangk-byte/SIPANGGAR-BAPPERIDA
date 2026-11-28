import React, { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import { TargetWarningBanner } from '../components/TargetWarningBanner';
import { formatPersen, formatRupiah } from '../services/calculationService';

export const RealisasiKeuanganPage: React.FC = () => {
  const { displayedSnapshot, kegiatanAggregates, settings } = useSipanggar();
  const [programFilter, setProgramFilter] = useState('ALL');
  const [onlyDiscrepancy, setOnlyDiscrepancy] = useState(false);

  const items = displayedSnapshot?.items ?? [];

  const programs = useMemo(
    () => Array.from(new Set(items.map((i) => i.programNama))),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (programFilter !== 'ALL' && i.programNama !== programFilter) return false;
      if (onlyDiscrepancy && !i.isDiscrepancy && i.warnings.length === 0) return false;
      return true;
    });
  }, [items, programFilter, onlyDiscrepancy]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, i) => ({
        pagu: acc.pagu + i.pagu,
        gaji: acc.gaji + i.spjLsGaji,
        barjas: acc.barjas + i.spjLsBarangJasa,
        upgutu: acc.upgutu + i.spjUpGuTu,
        total: acc.total + i.totalRealisasi,
        sisa: acc.sisa + i.sisaAnggaran,
      }),
      { pagu: 0, gaji: 0, barjas: 0, upgutu: 0, total: 0, sisa: 0 }
    );
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Realisasi Keuangan (SPJ)</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Rincian komponen realisasi keuangan: SPJ LS Gaji, SPJ LS Barang &amp; Jasa, dan SPJ
          UP/GU/TU (berfokus pada realisasi keuangan, bukan capaian fisik)
        </p>
      </div>

      <EmptyDataBanner />

      {displayedSnapshot && (
        <>
          <TargetWarningBanner
            kegiatans={kegiatanAggregates}
            targetPersen={settings.thresholds.batasRealisasiBaik}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="text-xs text-slate-500">Total SPJ LS Gaji</div>
              <div className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
                {formatRupiah(totals.gaji)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="text-xs text-slate-500">Total SPJ LS Barang &amp; Jasa</div>
              <div className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
                {formatRupiah(totals.barjas)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="text-xs text-slate-500">Total SPJ UP / GU / TU</div>
              <div className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
                {formatRupiah(totals.upgutu)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="text-xs text-slate-500">Total SPJ Valid (Akumulasi)</div>
              <div className="mt-1 font-display text-lg font-bold text-emerald-700 tabular-nums">
                {formatRupiah(totals.total)}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <select
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
                className="h-9 px-3 text-xs border border-slate-200 rounded-lg max-w-md"
              >
                <option value="ALL">Semua Program</option>
                {programs.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDiscrepancy}
                  onChange={(e) => setOnlyDiscrepancy(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>Tampilkan hanya baris dengan catatan validasi</span>
              </label>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">Kode Rekening</th>
                    <th className="py-2.5 px-3">Uraian &amp; Subkegiatan</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Sumber Dana</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Pagu</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">SPJ LS Gaji</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">SPJ LS Barjas</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">SPJ UP/GU/TU</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Total SPJ</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Sisa</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap align-top">
                        {item.rekeningKode}
                      </td>
                      <td className="py-2.5 px-3 align-top max-w-sm">
                        <div className="font-medium text-slate-900">{item.rekeningUraian}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.subkegiatanKode} — {item.subkegiatanNama}
                        </div>
                        {item.warnings.length > 0 && (
                          <div className="mt-1 flex items-start gap-1 text-[11px] text-amber-800">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{item.warnings.join(' ')}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap align-top">
                        {item.sumberDana}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap align-top">
                        {formatRupiah(item.pagu)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600 align-top">
                        {formatRupiah(item.spjLsGaji)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600 align-top">
                        {formatRupiah(item.spjLsBarangJasa)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600 align-top">
                        {formatRupiah(item.spjUpGuTu)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap align-top">
                        {formatRupiah(item.totalRealisasi)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap align-top">
                        {formatRupiah(item.sisaAnggaran)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap align-top">
                        {formatPersen(item.persentaseRealisasi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
