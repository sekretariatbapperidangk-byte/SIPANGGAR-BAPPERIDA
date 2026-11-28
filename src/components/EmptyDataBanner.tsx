import React from 'react';
import { AlertTriangle, Download, FileSpreadsheet, FlaskConical, Info } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { downloadSampleKertasKerjaExcel } from '../services/excelProcessor';

export const EmptyDataBanner: React.FC = () => {
  const {
    displayedSnapshot,
    user,
    setActivePage,
    loadSimulationData,
    selectedTahun,
    settings,
  } = useSipanggar();

  if (!displayedSnapshot) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Info className="w-4 h-4 shrink-0" />
            <span>Belum Ada Data Keuangan Aktual yang Diimpor untuk Tahun {selectedTahun}</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
            Menunggu Kertas Kerja Pengesahan Keuangan Excel BAPPERIDA
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Sesuai prinsip akurasi SIPANGGAR, sistem tidak menampilkan angka keuangan fiktif sebagai
            data aktual. Silakan unggah file Excel kertas kerja SPJ resmi dari bagian keuangan,
            unduh format template Excel acuan, atau aktifkan mode simulasi uji coba untuk meninjau
            fitur dashboard.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {user?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => setActivePage('import-excel')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Import Kertas Kerja Excel</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => downloadSampleKertasKerjaExcel(selectedTahun, 11)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Template Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={loadSimulationData}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Muat Data Simulasi Uji Coba</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isSimulation = displayedSnapshot.sourceType === 'SIMULATION';
  const isBrowserLocal = settings.backend.mode === 'BROWSER_LOCAL';

  return (
    <div className="space-y-2">
      {isSimulation && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>MODE SIMULASI UJI COBA (BUKAN DATA AKTUAL):</strong> Data yang sedang
              ditampilkan berasal dari dataset pengujian Triwulan I–IV.{' '}
              {user?.role === 'ADMIN'
                ? 'Unggah kertas kerja Excel resmi untuk mengganti snapshot dengan data aktual.'
                : 'Menunggu Admin mengunggah kertas kerja Excel resmi.'}
            </span>
          </div>
          {user?.role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => setActivePage('import-excel')}
              className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-amber-200/70 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Unggah Excel Resmi
            </button>
          )}
        </div>
      )}

      {!isSimulation && isBrowserLocal && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-700 shrink-0" />
            <span>
              <strong>Penyimpanan Sementara Browser:</strong> Data hasil impor tersimpan di memori
              lokal browser perangkat ini. Untuk penyimpanan permanen lintas perangkat, hubungkan
              Google Apps Script atau Backend API di menu Pengaturan.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
