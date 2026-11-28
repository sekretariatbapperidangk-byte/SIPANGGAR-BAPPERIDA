import React, { useMemo, useState } from 'react';
import { KegiatanAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface KegiatanSectionProps {
  kegiatans: KegiatanAggregate[];
}

export const KegiatanSection: React.FC<KegiatanSectionProps> = ({ kegiatans }) => {
  const [programFilter, setProgramFilter] = useState<string>('ALL');

  const uniquePrograms = useMemo(
    () => Array.from(new Set(kegiatans.map((k) => k.programNama))),
    [kegiatans]
  );

  const filtered = useMemo(() => {
    if (programFilter === 'ALL') return kegiatans;
    return kegiatans.filter((k) => k.programNama === programFilter);
  }, [kegiatans, programFilter]);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Detail Realisasi Berdasarkan Kegiatan
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Rekapitulasi pagu, realisasi SPJ, sisa anggaran, dan persentase per kegiatan
          </p>
        </div>

        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg max-w-full sm:max-w-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          aria-label="Filter Program Kegiatan"
        >
          <option value="ALL">Semua Program ({uniquePrograms.length})</option>
          {uniquePrograms.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-2.5 px-3">Nama Program</th>
              <th className="py-2.5 px-3">Nama Kegiatan</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Jumlah Pagu</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Jumlah Realisasi</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Sisa Anggaran</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">% Realisasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                  Belum ada data kegiatan pada periode ini.
                </td>
              </tr>
            ) : (
              filtered.map((k) => (
                <tr key={k.key} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3 text-slate-600 max-w-xs align-top">
                    {k.programNama}
                  </td>
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-mono text-[11px] text-slate-500">{k.kegiatanKode}</div>
                    <div className="font-medium text-slate-900">{k.kegiatanNama}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap align-top">
                    {formatRupiah(k.pagu)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap align-top">
                    {formatRupiah(k.totalRealisasi)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap align-top">
                    {formatRupiah(k.sisaAnggaran)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap align-top">
                    {formatPersen(k.persentaseRealisasi)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
