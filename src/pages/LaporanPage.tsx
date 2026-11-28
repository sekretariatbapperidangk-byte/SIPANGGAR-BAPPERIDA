import React, { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import {
  formatPersen,
  formatRupiah,
  getStatusLabel,
} from '../services/calculationService';
import {
  ExportColumn,
  exportReportToExcel,
  exportReportToPdf,
} from '../services/exportService';

type ReportType =
  | 'per-program'
  | 'per-kegiatan'
  | 'per-subkegiatan'
  | 'per-rekening'
  | 'triwulan'
  | 'belum-terealisasi'
  | 'realisasi-rendah';

const REPORT_OPTIONS: { id: ReportType; label: string }[] = [
  { id: 'per-program', label: 'Laporan Realisasi Anggaran per Program' },
  { id: 'per-kegiatan', label: 'Laporan Realisasi per Kegiatan' },
  { id: 'per-subkegiatan', label: 'Laporan Realisasi per Subkegiatan' },
  { id: 'per-rekening', label: 'Laporan Realisasi per Rekening' },
  { id: 'triwulan', label: 'Laporan Monitoring Triwulan' },
  { id: 'belum-terealisasi', label: 'Laporan Subkegiatan Belum Terealisasi (0%)' },
  { id: 'realisasi-rendah', label: 'Laporan Subkegiatan dengan Realisasi Rendah' },
];

export const LaporanPage: React.FC = () => {
  const {
    displayedSnapshot,
    selectedTahun,
    programAggregates,
    kegiatanAggregates,
    subkegiatanAggregates,
    quarterlySummaries,
  } = useSipanggar();

  const [reportType, setReportType] = useState<ReportType>('per-program');
  const [programFilter, setProgramFilter] = useState('ALL');
  const [kegiatanFilter, setKegiatanFilter] = useState('ALL');

  const items = displayedSnapshot?.items ?? [];

  const uniquePrograms = useMemo(
    () => Array.from(new Set(items.map((i) => i.programNama))),
    [items]
  );

  const uniqueKegiatans = useMemo(() => {
    return Array.from(
      new Set(
        items
          .filter((i) => programFilter === 'ALL' || i.programNama === programFilter)
          .map((i) => i.kegiatanNama)
      )
    );
  }, [items, programFilter]);

  const reportData = useMemo<{
    columns: ExportColumn[];
    rows: Record<string, string | number>[];
  }>(() => {
    if (reportType === 'per-program') {
      const filtered =
        programFilter === 'ALL'
          ? programAggregates
          : programAggregates.filter((p) => p.programNama === programFilter);
      return {
        columns: [
          { header: 'Kode Program', key: 'kode' },
          { header: 'Nama Program', key: 'nama' },
          { header: 'Pagu Anggaran', key: 'pagu', align: 'right', format: 'rupiah' },
          { header: 'Realisasi SPJ', key: 'realisasi', align: 'right', format: 'rupiah' },
          { header: 'Sisa Anggaran', key: 'sisa', align: 'right', format: 'rupiah' },
          { header: '% Realisasi', key: 'persen', align: 'right', format: 'persen' },
        ],
        rows: filtered.map((p) => ({
          kode: p.programKode,
          nama: p.programNama,
          pagu: p.pagu,
          realisasi: p.totalRealisasi,
          sisa: p.sisaAnggaran,
          persen: Number(p.persentaseRealisasi.toFixed(2)),
        })),
      };
    }

    if (reportType === 'per-kegiatan') {
      const filtered = kegiatanAggregates.filter((k) => {
        if (programFilter !== 'ALL' && k.programNama !== programFilter) return false;
        if (kegiatanFilter !== 'ALL' && k.kegiatanNama !== kegiatanFilter) return false;
        return true;
      });
      return {
        columns: [
          { header: 'Program', key: 'program' },
          { header: 'Kode Kegiatan', key: 'kode' },
          { header: 'Nama Kegiatan', key: 'nama' },
          { header: 'Pagu', key: 'pagu', align: 'right', format: 'rupiah' },
          { header: 'Realisasi', key: 'realisasi', align: 'right', format: 'rupiah' },
          { header: 'Sisa', key: 'sisa', align: 'right', format: 'rupiah' },
          { header: '%', key: 'persen', align: 'right', format: 'persen' },
        ],
        rows: filtered.map((k) => ({
          program: k.programNama,
          kode: k.kegiatanKode,
          nama: k.kegiatanNama,
          pagu: k.pagu,
          realisasi: k.totalRealisasi,
          sisa: k.sisaAnggaran,
          persen: Number(k.persentaseRealisasi.toFixed(2)),
        })),
      };
    }

    if (
      reportType === 'per-subkegiatan' ||
      reportType === 'belum-terealisasi' ||
      reportType === 'realisasi-rendah'
    ) {
      const filtered = subkegiatanAggregates.filter((s) => {
        if (programFilter !== 'ALL' && s.programNama !== programFilter) return false;
        if (kegiatanFilter !== 'ALL' && s.kegiatanNama !== kegiatanFilter) return false;
        if (reportType === 'belum-terealisasi') return s.status === 'BELUM_TEREALISASI';
        if (reportType === 'realisasi-rendah') return s.status === 'REALISASI_RENDAH';
        return true;
      });
      return {
        columns: [
          { header: 'Kode Subkegiatan', key: 'kode' },
          { header: 'Nama Subkegiatan', key: 'nama' },
          { header: 'Program', key: 'program' },
          { header: 'Pagu', key: 'pagu', align: 'right', format: 'rupiah' },
          { header: 'Realisasi', key: 'realisasi', align: 'right', format: 'rupiah' },
          { header: 'Sisa', key: 'sisa', align: 'right', format: 'rupiah' },
          { header: '%', key: 'persen', align: 'right', format: 'persen' },
          { header: 'Status', key: 'status' },
        ],
        rows: filtered.map((s) => ({
          kode: s.subkegiatanKode,
          nama: s.subkegiatanNama,
          program: s.programNama,
          pagu: s.pagu,
          realisasi: s.totalRealisasi,
          sisa: s.sisaAnggaran,
          persen: Number(s.persentaseRealisasi.toFixed(2)),
          status: getStatusLabel(s.status),
        })),
      };
    }

    if (reportType === 'per-rekening') {
      const filtered = items.filter((i) => {
        if (programFilter !== 'ALL' && i.programNama !== programFilter) return false;
        if (kegiatanFilter !== 'ALL' && i.kegiatanNama !== kegiatanFilter) return false;
        return true;
      });
      return {
        columns: [
          { header: 'Kode Rekening', key: 'kode' },
          { header: 'Uraian Rekening', key: 'uraian' },
          { header: 'Subkegiatan', key: 'subkegiatan' },
          { header: 'Sumber Dana', key: 'sumber' },
          { header: 'Pagu', key: 'pagu', align: 'right', format: 'rupiah' },
          { header: 'Realisasi', key: 'realisasi', align: 'right', format: 'rupiah' },
          { header: 'Sisa', key: 'sisa', align: 'right', format: 'rupiah' },
          { header: '%', key: 'persen', align: 'right', format: 'persen' },
        ],
        rows: filtered.map((i) => ({
          kode: i.rekeningKode,
          uraian: i.rekeningUraian,
          subkegiatan: i.subkegiatanNama,
          sumber: i.sumberDana,
          pagu: i.pagu,
          realisasi: i.totalRealisasi,
          sisa: i.sisaAnggaran,
          persen: Number(i.persentaseRealisasi.toFixed(2)),
        })),
      };
    }

    // Monitoring Triwulan
    return {
      columns: [
        { header: 'Triwulan', key: 'triwulan' },
        { header: 'Rentang Bulan', key: 'rentang' },
        { header: 'Pagu Anggaran', key: 'pagu', align: 'right', format: 'rupiah' },
        { header: 'Realisasi Murni Triwulan', key: 'realisasiTriwulan', align: 'right', format: 'rupiah' },
        { header: 'Realisasi Kumulatif', key: 'kumulatif', align: 'right', format: 'rupiah' },
        { header: '% Triwulan', key: 'persen', align: 'right', format: 'persen' },
        { header: 'Keterangan', key: 'keterangan' },
      ],
      rows: quarterlySummaries.map((q) => ({
        triwulan: q.label,
        rentang: q.rentangBulan,
        pagu: q.pagu,
        realisasiTriwulan: q.realisasiTriwulan ?? 0,
        kumulatif: q.realisasiKumulatif ?? 0,
        persen: Number((q.persentaseTriwulan ?? 0).toFixed(2)),
        keterangan: q.keterangan,
      })),
    };
  }, [
    reportType,
    programFilter,
    kegiatanFilter,
    programAggregates,
    kegiatanAggregates,
    subkegiatanAggregates,
    items,
    quarterlySummaries,
  ]);

  const currentReportTitle =
    REPORT_OPTIONS.find((r) => r.id === reportType)?.label ?? 'Laporan SIPANGGAR';
  const subtitle = displayedSnapshot
    ? `Tahun Anggaran ${selectedTahun} · Periode ${displayedSnapshot.periodeLabel} · Sumber: ${displayedSnapshot.fileName}`
    : `Tahun Anggaran ${selectedTahun}`;

  const handleExportExcel = () => {
    exportReportToExcel(
      currentReportTitle,
      subtitle,
      reportData.columns,
      reportData.rows,
      `SIPANGGAR_${reportType}_${selectedTahun}`
    );
  };

  const handleExportPdf = () => {
    exportReportToPdf(
      currentReportTitle,
      subtitle,
      reportData.columns,
      reportData.rows,
      `SIPANGGAR_${reportType}_${selectedTahun}`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Laporan Keuangan</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Susun dan unduh laporan realisasi anggaran resmi BAPPERIDA Kabupaten Nagekeo dalam
          format Excel dan PDF
        </p>
      </div>

      <EmptyDataBanner />

      {displayedSnapshot && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Laporan
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
              >
                {REPORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Filter Program
              </label>
              <select
                value={programFilter}
                onChange={(e) => {
                  setProgramFilter(e.target.value);
                  setKegiatanFilter('ALL');
                }}
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
              >
                <option value="ALL">Semua Program</option>
                {uniquePrograms.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Filter Kegiatan
              </label>
              <select
                value={kegiatanFilter}
                onChange={(e) => setKegiatanFilter(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
              >
                <option value="ALL">Semua Kegiatan</option>
                {uniqueKegiatans.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="text-xs text-slate-600">
              Menampilkan <strong>{reportData.rows.length}</strong> baris laporan ·{' '}
              <span className="text-slate-500">{subtitle}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={reportData.rows.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Ekspor Excel (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={reportData.rows.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800 disabled:opacity-50"
              >
                <FileDown className="w-4 h-4" />
                <span>Ekspor PDF (.pdf)</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  {reportData.columns.map((col) => (
                    <th
                      key={col.key}
                      className={`py-2.5 px-3 whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportData.rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={reportData.columns.length}
                      className="py-8 text-center text-slate-500"
                    >
                      Tidak ada data yang memenuhi kriteria laporan ini.
                    </td>
                  </tr>
                ) : (
                  reportData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {reportData.columns.map((col) => {
                        const raw = row[col.key];
                        let display = String(raw ?? '-');
                        if (col.format === 'rupiah' && typeof raw === 'number') {
                          display = formatRupiah(raw);
                        } else if (col.format === 'persen' && typeof raw === 'number') {
                          display = formatPersen(raw);
                        }
                        return (
                          <td
                            key={col.key}
                            className={`py-2.5 px-3 ${
                              col.align === 'right'
                                ? 'text-right font-mono tabular-nums whitespace-nowrap'
                                : 'text-slate-800'
                            }`}
                          >
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
