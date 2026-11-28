import React from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { formatRupiah } from '../services/calculationService';

export const RiwayatPembaruanPage: React.FC = () => {
  const { history, snapshots, user, activateHistoricalSnapshot } = useSipanggar();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Riwayat Pembaruan Data &amp; Snapshot
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Jejak audit setiap impor kertas kerja Excel dan daftar snapshot historis yang tetap
          tersimpan
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900">
          Log Aktivitas Impor Kertas Kerja ({history.length})
        </h2>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Nama File Excel</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Waktu Impor</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Tahun / Periode</th>
                <th className="py-2.5 px-3">Pengguna</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Diproses</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Baru / Ubah / Hilang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Belum ada catatan impor Excel.
                  </td>
                </tr>
              ) : (
                history.map((h) => {
                  const statusClass =
                    h.status === 'BERHASIL'
                      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                      : h.status === 'GAGAL'
                      ? 'text-red-700 bg-red-50 border-red-200'
                      : 'text-slate-700 bg-slate-100 border-slate-200';
                  return (
                    <tr key={h.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-900">{h.fileName}</div>
                        <div className="text-[11px] text-slate-500">Sheet: {h.sheetName}</div>
                        {h.errorMessage && (
                          <div className="mt-0.5 text-[11px] text-red-700">{h.errorMessage}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {new Date(h.importedAt).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                        {h.tahunAnggaran} · {h.periodeLabel}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{h.importedBy}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                        >
                          {h.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {h.totalRowsProcessed}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {h.addedCount} / {h.changedCount} / {h.missingCount}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Arsip Snapshot Tersimpan ({snapshots.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Snapshot sebelumnya tidak dihapus saat pembaruan data. Admin dapat mengaktifkan kembali
            snapshot terdahulu bila diperlukan.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Periode &amp; Sumber File</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Pagu</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Realisasi</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Status Snapshot</th>
                {user?.role === 'ADMIN' && (
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Tindakan</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapshots.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Belum ada arsip snapshot tersimpan.
                  </td>
                </tr>
              ) : (
                snapshots
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime()
                  )
                  .map((snap) => (
                    <tr key={snap.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">
                          TA {snap.tahunAnggaran} · {snap.periodeLabel}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {snap.fileName} · Diimpor {new Date(snap.importedAt).toLocaleString('id-ID')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatRupiah(snap.totalPagu)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        {formatRupiah(snap.totalRealisasi)}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {snap.isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Snapshot Aktif</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">Arsip Historis</span>
                        )}
                      </td>
                      {user?.role === 'ADMIN' && (
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {!snap.isActive && (
                            <button
                              type="button"
                              onClick={() => activateHistoricalSnapshot(snap.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Aktifkan</span>
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
