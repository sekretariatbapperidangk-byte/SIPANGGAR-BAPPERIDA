import React from 'react';
import { ImportHistoryRecord } from '../types/sipanggar';

interface ImportHistoryWidgetProps {
  history: ImportHistoryRecord[];
  onViewAll: () => void;
}

export const ImportHistoryWidget: React.FC<ImportHistoryWidgetProps> = ({
  history,
  onViewAll,
}) => {
  const recent = history.slice(0, 5);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Riwayat Pembaruan Data Terkini
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Catatan impor kertas kerja Excel dan snapshot aktif
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
        >
          Lihat Semua Riwayat
        </button>
      </div>

      <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-2.5 px-3">Nama File Excel</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Tanggal & Waktu</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Tahun / Periode</th>
              <th className="py-2.5 px-3">Pengguna</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Baris Diproses</th>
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
              recent.map((item) => {
                const statusClass =
                  item.status === 'BERHASIL'
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : item.status === 'GAGAL'
                    ? 'text-red-700 bg-red-50 border-red-200'
                    : 'text-slate-700 bg-slate-100 border-slate-200';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-medium text-slate-900">
                      {item.fileName}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {new Date(item.importedAt).toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      {item.tahunAnggaran} · {item.periodeLabel}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{item.importedBy}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-800 tabular-nums">
                      {item.totalRowsProcessed}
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
