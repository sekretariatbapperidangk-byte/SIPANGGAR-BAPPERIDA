import React from 'react';
import { Banknote, CheckCircle2, PieChart as PieIcon, Target } from 'lucide-react';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface KpiCardsProps {
  totalPagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  targetPersen?: number;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  totalPagu,
  totalRealisasi,
  sisaAnggaran,
  persentaseRealisasi,
  targetPersen = 50,
}) => {
  const clampedProgress = Math.max(0, Math.min(100, persentaseRealisasi));

  return (
    <section
      aria-label="Ringkasan Anggaran dan Realisasi"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. Total Pagu Anggaran - Biru */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white p-5 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <Banknote className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-blue-100">Total Pagu Anggaran</div>
          <div className="mt-1 font-display text-xl sm:text-[22px] font-extrabold tracking-tight tabular-nums truncate">
            {formatRupiah(totalPagu)}
          </div>
          <div className="mt-1 text-[11px] text-blue-100/85">DPA Tahun Anggaran 2026</div>
        </div>
      </div>

      {/* 2. Total Realisasi SPJ - Hijau */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white p-5 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-emerald-50">Total Realisasi SPJ</div>
          <div className="mt-1 font-display text-xl sm:text-[22px] font-extrabold tracking-tight tabular-nums truncate">
            {formatRupiah(totalRealisasi)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-50/90">
            Akumulasi SPJ LS &amp; UP/GU/TU valid
          </div>
        </div>
      </div>

      {/* 3. Sisa Anggaran - Oranye */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 text-white p-5 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <PieIcon className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-amber-50">Sisa Anggaran</div>
          <div className="mt-1 font-display text-xl sm:text-[22px] font-extrabold tracking-tight tabular-nums truncate">
            {formatRupiah(sisaAnggaran)}
          </div>
          <div className="mt-1 text-[11px] text-amber-50/90">
            Pagu dikurangi Total Realisasi SPJ
          </div>
        </div>
      </div>

      {/* 4. Persentase Realisasi - Biru Tua / Navy */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0B2247] via-[#102E5E] to-[#163D7A] text-white p-5 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
          <Target className="w-6 h-6 text-blue-200" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium text-blue-100">Persentase Realisasi</div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
              {formatPersen(persentaseRealisasi)}
            </span>
            <span className="text-[11px] text-emerald-300 font-semibold whitespace-nowrap">
              Target &ge; {targetPersen}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                persentaseRealisasi >= targetPersen ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
