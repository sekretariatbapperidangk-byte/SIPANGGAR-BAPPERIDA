import React from 'react';
import { AlertTriangle, CheckCircle2, Info, PieChart, XCircle } from 'lucide-react';
import { SubkegiatanAggregate } from '../types/sipanggar';

interface StatusSummaryCardProps {
  subkegiatans: SubkegiatanAggregate[];
  batasRealisasiBaik: number;
  lastUpdatedAt?: string;
}

export const StatusSummaryCard: React.FC<StatusSummaryCardProps> = ({
  subkegiatans,
  batasRealisasiBaik,
  lastUpdatedAt,
}) => {
  let baik = 0;
  let rendah = 0;
  let belum = 0;

  for (const s of subkegiatans) {
    if (s.status === 'REALISASI_BAIK') baik += 1;
    else if (s.status === 'REALISASI_RENDAH') rendah += 1;
    else belum += 1;
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Ringkasan Status Realisasi
          </h3>
        </div>
        {lastUpdatedAt && (
          <span className="text-[11px] text-slate-500 tabular-nums">
            Pembaruan Terakhir: {new Date(lastUpdatedAt).toLocaleString('id-ID')}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
              {baik}
            </span>
          </div>
          <div className="mt-1.5 text-xs font-semibold text-emerald-900">Baik</div>
          <div className="text-[11px] text-emerald-700">(&ge; {batasRealisasiBaik}%)</div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-amber-700 tabular-nums">
              {rendah}
            </span>
          </div>
          <div className="mt-1.5 text-xs font-semibold text-amber-900">Perlu Perhatian</div>
          <div className="text-[11px] text-amber-800">(&gt;0% – {batasRealisasiBaik - 1}%)</div>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-red-700 tabular-nums">
              {belum}
            </span>
          </div>
          <div className="mt-1.5 text-xs font-semibold text-red-900">Belum Terealisasi</div>
          <div className="text-[11px] text-red-700">(0%)</div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-blue-700 tabular-nums">
              {subkegiatans.length}
            </span>
          </div>
          <div className="mt-1.5 text-xs font-semibold text-blue-950">Total Subkegiatan</div>
          <div className="text-[11px] text-blue-700">Tahun 2026</div>
        </div>
      </div>
    </section>
  );
};
