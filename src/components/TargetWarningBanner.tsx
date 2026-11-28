import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { KegiatanAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface TargetWarningBannerProps {
  kegiatans: KegiatanAggregate[];
  targetPersen: number;
  onNavigateKegiatan?: () => void;
}

export const TargetWarningBanner: React.FC<TargetWarningBannerProps> = ({
  kegiatans,
  targetPersen,
  onNavigateKegiatan,
}) => {
  const [expanded, setExpanded] = useState(true);

  const underTargetKegiatans = kegiatans.filter(
    (k) => k.pagu > 0 && k.persentaseRealisasi < targetPersen
  );

  if (kegiatans.length === 0 || underTargetKegiatans.length === 0) {
    return null;
  }

  const zeroRealisasiCount = underTargetKegiatans.filter(
    (k) => k.persentaseRealisasi <= 0
  ).length;

  return (
    <section
      role="alert"
      aria-label="Peringatan Serapan Anggaran Kegiatan di Bawah Target"
      className="bg-amber-50 border border-amber-300 rounded-xl p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-amber-950">
              Peringatan Sistem: {underTargetKegiatans.length} Kegiatan Belum Terserap Sesuai Target
              (&lt; {targetPersen}%)
            </h3>
            <p className="mt-0.5 text-xs text-amber-900">
              {zeroRealisasiCount > 0
                ? `${zeroRealisasiCount} kegiatan belum memiliki realisasi sama sekali (0%) dan ${
                    underTargetKegiatans.length - zeroRealisasiCount
                  } kegiatan lainnya masih di bawah target penyerapan ${targetPersen}%.`
                : `Terdapat ${underTargetKegiatans.length} kegiatan dengan serapan anggaran di bawah target ${targetPersen}%. Segera lakukan evaluasi percepatan SPJ.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onNavigateKegiatan && (
            <button
              type="button"
              onClick={onNavigateKegiatan}
              className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Periksa Detail Realisasi
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-900 border border-amber-300 bg-white rounded-lg hover:bg-amber-100/60 transition-colors whitespace-nowrap"
          >
            <span>{expanded ? 'Sembunyikan' : 'Lihat Daftar'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-amber-200/80 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-amber-950/80 font-semibold border-b border-amber-200">
                <th className="py-1.5 pr-3">Kegiatan di Bawah Target</th>
                <th className="py-1.5 px-2 text-right whitespace-nowrap">Pagu Anggaran</th>
                <th className="py-1.5 px-2 text-right whitespace-nowrap">Realisasi SPJ</th>
                <th className="py-1.5 px-2 text-right whitespace-nowrap">Sisa Anggaran</th>
                <th className="py-1.5 pl-2 text-right whitespace-nowrap">Capaian / Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-200/60">
              {underTargetKegiatans.map((k) => {
                const isZero = k.persentaseRealisasi <= 0;
                return (
                  <tr key={k.key}>
                    <td className="py-2 pr-3">
                      <div className="font-semibold text-slate-900">{k.kegiatanNama}</div>
                      <div className="text-[11px] text-amber-900/80">
                        {k.kegiatanKode} · {k.programNama}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-800">
                      {formatRupiah(k.pagu)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold text-slate-900">
                      {formatRupiah(k.totalRealisasi)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-800">
                      {formatRupiah(k.sisaAnggaran)}
                    </td>
                    <td className="py-2 pl-2 text-right whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-mono font-bold text-[11px] tabular-nums ${
                          isZero
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}
                      >
                        {formatPersen(k.persentaseRealisasi)} / {targetPersen}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
