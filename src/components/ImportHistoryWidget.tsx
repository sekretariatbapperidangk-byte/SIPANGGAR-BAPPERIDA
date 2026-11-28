import React from 'react';
import { ArrowRight, History } from 'lucide-react';
import { ImportHistoryRecord } from '../types/sipanggar';

interface ImportHistoryWidgetProps {
  history: ImportHistoryRecord[];
  onViewAll: () => void;
}

export const ImportHistoryWidget: React.FC<ImportHistoryWidgetProps> = ({
  history,
  onViewAll,
}) => {
  const recent = history.slice(0, 4);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <History className="w-4 h-4" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Riwayat Pembaruan Data
          </h3>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
        >
          <span>Lihat Detail</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-2 px-3 w-8">No</th>
              <th className="py-2 px-3 whitespace-nowrap">Tanggal &amp; Waktu</th>
              <th className="py-2 px-3">File Excel</th>
              <th className="py-2 px-3 whitespace-nowrap">Tahun</th>
              <th className="py-2 px-3 whitespace-nowrap">Status</th>
              <th className="py-2 px-3">Pengguna</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recent.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                  Belum ada riwayat impor kertas kerja Excel.
                </td>
              </tr>
            ) : (
              recent.map((item, idx) => {
                const statusClass =
                  item.status === 'BERHASIL'
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : item.status === 'GAGAL'
                    ? 'text-red-700 bg-red-50 border-red-200'
                    : 'text-slate-700 bg-slate-100 border-slate-200';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-2 px-3 font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                    <td className="py-2 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {new Date(item.importedAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900 max-w-[180px] truncate">
                      {item.fileName}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-700 tabular-nums">
                      {item.tahunAnggaran}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                      >
                        {item.status === 'BERHASIL' ? 'Berhasil' : item.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-700 truncate max-w-[120px]">
                      {item.importedBy}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
