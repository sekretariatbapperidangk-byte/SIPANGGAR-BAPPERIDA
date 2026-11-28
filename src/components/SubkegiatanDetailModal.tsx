import React from 'react';
import { X } from 'lucide-react';
import { SubkegiatanAggregate } from '../types/sipanggar';
import {
  formatPersen,
  formatRupiah,
  getStatusLabel,
} from '../services/calculationService';

interface SubkegiatanDetailModalProps {
  subkegiatan: SubkegiatanAggregate | null;
  onClose: () => void;
}

export const SubkegiatanDetailModal: React.FC<SubkegiatanDetailModalProps> = ({
  subkegiatan,
  onClose,
}) => {
  if (!subkegiatan) return null;

  const statusTone =
    subkegiatan.status === 'BELUM_TEREALISASI'
      ? 'text-red-700 bg-red-50 border-red-200'
      : subkegiatan.status === 'REALISASI_RENDAH'
      ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-emerald-800 bg-emerald-50 border-emerald-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-subkegiatan-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500">
              {subkegiatan.subkegiatanKode} · {subkegiatan.programNama}
            </div>
            <h3
              id="modal-subkegiatan-title"
              className="mt-1 font-display text-lg font-bold text-slate-900"
            >
              {subkegiatan.subkegiatanNama}
            </h3>
            <div className="mt-1 text-xs text-slate-600">
              Kegiatan: {subkegiatan.kegiatanKode} — {subkegiatan.kegiatanNama}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors shrink-0"
            aria-label="Tutup rincian subkegiatan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white">
          <div>
            <div className="text-xs text-slate-500">Pagu Anggaran</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatRupiah(subkegiatan.pagu)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Realisasi SPJ</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
              {formatRupiah(subkegiatan.totalRealisasi)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Sisa Anggaran</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatRupiah(subkegiatan.sisaAnggaran)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Persentase & Status</div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                {formatPersen(subkegiatan.persentaseRealisasi)}
              </span>
              <span className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${statusTone}`}>
                {getStatusLabel(subkegiatan.status)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <h4 className="text-xs font-semibold text-slate-700 mb-3">
            Rincian Anggaran dan Realisasi per Kode Rekening & Sumber Dana ({subkegiatan.rekeningItems.length} baris)
          </h4>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">Kode Rekening</th>
                  <th className="py-2.5 px-3">Uraian Rekening</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Sumber Dana</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Pagu</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">LS Gaji</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">LS Barjas</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">UP/GU/TU</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Total SPJ</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sisa</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subkegiatan.rekeningItems.map((rek) => (
                  <tr key={rek.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {rek.rekeningKode}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 min-w-[200px]">
                      {rek.rekeningUraian}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                      {rek.sumberDana}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatRupiah(rek.pagu)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600">
                      {formatRupiah(rek.spjLsGaji)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600">
                      {formatRupiah(rek.spjLsBarangJasa)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-600">
                      {formatRupiah(rek.spjUpGuTu)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatRupiah(rek.totalRealisasi)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatRupiah(rek.sisaAnggaran)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                      {formatPersen(rek.persentaseRealisasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800 transition-colors"
          >
            Tutup Rincian
          </button>
        </div>
      </div>
    </div>
  );
};
