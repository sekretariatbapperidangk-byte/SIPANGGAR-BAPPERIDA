import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  BULAN_OPTIONS,
  MAPPING_FIELD_LABELS,
  TAHUN_ANGGARAN_OPTIONS,
} from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import {
  buildSheetPreview,
  detectHeaderRowAndMapping,
  downloadSampleKertasKerjaExcel,
  getSheetNames,
  processExcelRows,
  readWorkbookFromArrayBuffer,
} from '../services/excelProcessor';
import { compareSnapshots } from '../services/snapshotDiffService';
import { formatBulanLabel, formatRupiah } from '../services/calculationService';
import {
  ColumnMapping,
  ExcelSheetPreview,
  MappingFieldKey,
  ParsedExcelResult,
  SnapshotDiffResult,
} from '../types/sipanggar';

export const ImportExcelPage: React.FC = () => {
  const {
    activeSnapshot,
    selectedTahun,
    commitReplaceSnapshot,
    recordFailedImport,
    setActivePage,
  } = useSipanggar();

  const [fileName, setFileName] = useState<string>('');
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [sheetPreview, setSheetPreview] = useState<ExcelSheetPreview | null>(null);

  const [headerRowIndex, setHeaderRowIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [tahunAnggaran, setTahunAnggaran] = useState<number>(selectedTahun);
  const [periodeBulan, setPeriodeBulan] = useState<number>(11);

  const [parsedResult, setParsedResult] = useState<ParsedExcelResult | null>(null);
  const [diffResult, setDiffResult] = useState<SnapshotDiffResult | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [uploadError, setUploadError] = useState<string>('');
  const [commitSuccessMsg, setCommitSuccessMsg] = useState<string>('');
  const [isCommitting, setIsCommitting] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setCommitSuccessMsg('');

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'xls') {
      setUploadError('Format file harus .xlsx atau .xls (Excel Kertas Kerja Pengesahan Keuangan).');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = readWorkbookFromArrayBuffer(buffer);
      const sheets = getSheetNames(wb);
      if (sheets.length === 0) {
        setUploadError('Workbook Excel tidak memiliki sheet yang dapat dibaca.');
        return;
      }

      const firstSheet = sheets[0];
      const preview = buildSheetPreview(wb, firstSheet);

      setFileName(file.name);
      setWorkbook(wb);
      setSheetNames(sheets);
      setSelectedSheet(firstSheet);
      setSheetPreview(preview);
      setHeaderRowIndex(preview.detectedHeaderRow);
      setMapping(preview.detectedMapping);
      if (preview.detectedTahun) setTahunAnggaran(preview.detectedTahun);
      if (preview.detectedBulan) setPeriodeBulan(preview.detectedBulan);
      setParsedResult(null);
      setDiffResult(null);
      setStep(2);
    } catch (err) {
      setUploadError(
        `Gagal membaca workbook Excel: ${err instanceof Error ? err.message : 'Format rusak'}`
      );
    }
  };

  const handleSelectSheet = (sheet: string) => {
    if (!workbook) return;
    const preview = buildSheetPreview(workbook, sheet);
    setSelectedSheet(sheet);
    setSheetPreview(preview);
    setHeaderRowIndex(preview.detectedHeaderRow);
    setMapping(preview.detectedMapping);
    if (preview.detectedTahun) setTahunAnggaran(preview.detectedTahun);
    if (preview.detectedBulan) setPeriodeBulan(preview.detectedBulan);
    setParsedResult(null);
    setDiffResult(null);
  };

  const handleHeaderRowChange = (newRowIdx: number) => {
    if (!sheetPreview) return;
    setHeaderRowIndex(newRowIdx);
    const slice = sheetPreview.rawRows.slice(newRowIdx);
    const { detectedMapping } = detectHeaderRowAndMapping(slice);
    setMapping(detectedMapping);
  };

  const headerColumnOptions = useMemo(() => {
    if (!sheetPreview) return [];
    const row = sheetPreview.rawRows[headerRowIndex] || [];
    return row.map((cell, idx) => ({
      idx,
      label: `Kolom ${XLSX.utils.encode_col(idx)} — ${String(cell ?? '(Kosong)').trim() || '(Kosong)'}`,
    }));
  }, [sheetPreview, headerRowIndex]);

  const handleMappingChange = (field: MappingFieldKey, colIdxStr: string) => {
    if (!mapping) return;
    setMapping({
      ...mapping,
      [field]: colIdxStr === '' ? null : Number(colIdxStr),
    });
  };

  const handleRunValidationAndDiff = () => {
    if (!sheetPreview || !mapping) return;
    const result = processExcelRows(
      sheetPreview.rawRows,
      headerRowIndex,
      mapping,
      tahunAnggaran,
      periodeBulan
    );
    setParsedResult(result);

    if (!result.isValid) {
      recordFailedImport({
        fileName,
        sheetName: selectedSheet,
        tahunAnggaran,
        periodeBulan,
        status: 'GAGAL',
        errorMessage: result.fatalError ?? 'Validasi gagal',
      });
      setDiffResult(null);
      setStep(3);
      return;
    }

    const diff = compareSnapshots(activeSnapshot, result.items);
    setDiffResult(diff);
    setStep(3);
  };

  const handleConfirmReplaceSnapshot = async () => {
    if (!parsedResult || !parsedResult.isValid || !diffResult) return;
    setIsCommitting(true);
    try {
      const { snapshot, syncMessage } = await commitReplaceSnapshot({
        fileName,
        sheetName: selectedSheet,
        tahunAnggaran,
        periodeBulan,
        items: parsedResult.items,
        skippedSubtotalRows: parsedResult.skippedSubtotalRows.length,
        diff: diffResult,
      });
      setCommitSuccessMsg(
        `Snapshot aktif berhasil diperbarui (${snapshot.periodeLabel}) dengan ${
          snapshot.items.length
        } rincian rekening. ${syncMessage ?? ''}`
      );
      setStep(4);
    } finally {
      setIsCommitting(false);
    }
  };

  const handleCancelImport = () => {
    if (fileName) {
      recordFailedImport({
        fileName,
        sheetName: selectedSheet || '-',
        tahunAnggaran,
        periodeBulan,
        status: 'DIBATALKAN',
        errorMessage: 'Dibatalkan oleh Admin sebelum Replace Snapshot dikonfirmasi.',
      });
    }
    setWorkbook(null);
    setSheetPreview(null);
    setParsedResult(null);
    setDiffResult(null);
    setFileName('');
    setStep(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Import Data Excel</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            Unggah kertas kerja pengesahan keuangan (.xlsx / .xls), petakan kolom, validasi angka,
            dan perbarui snapshot aktif melalui mekanisme Replace Snapshot
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadSampleKertasKerjaExcel(tahunAnggaran, periodeBulan)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Template Kertas Kerja (.xlsx)</span>
        </button>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { num: 1, title: '1. Unggah Workbook' },
          { num: 2, title: '2. Sheet & Pemetaan Kolom' },
          { num: 3, title: '3. Validasi & Bandingkan' },
          { num: 4, title: '4. Snapshot Aktif' },
        ].map((s) => (
          <div
            key={s.num}
            className={`px-4 py-2.5 rounded-lg border text-xs font-semibold ${
              step === s.num
                ? 'bg-[#0F2744] text-white border-[#0F2744]'
                : step > s.num
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            {s.title}
          </div>
        ))}
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="max-w-2xl">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Pilih File Excel Kertas Kerja SPJ
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Setiap file Excel terbaru diperlakukan sebagai <strong>data kumulatif</strong> sejak
              Januari hingga bulan pelaporan terakhir. Sistem menggunakan mekanisme{' '}
              <strong>Replace Snapshot</strong> sehingga data lama tidak dijumlahkan ganda dan
              riwayat snapshot sebelumnya tetap terjaga.
            </p>

            <label className="mt-5 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 bg-slate-50 hover:bg-blue-50/40 hover:border-blue-400 cursor-pointer transition-colors">
              <Upload className="w-8 h-8 text-blue-700" />
              <span className="mt-3 text-sm font-semibold text-slate-800">
                Klik untuk memilih file .xlsx atau .xls
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Struktur header dan posisi kolom akan dideteksi dan dapat disesuaikan di langkah
                berikutnya
              </span>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {uploadError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {uploadError}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Sheet, Header Row, Period, Configurable Column Mapping */}
      {step === 2 && sheetPreview && mapping && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-blue-700" />
                <div>
                  <div className="text-sm font-bold text-slate-900">{fileName}</div>
                  <div className="text-xs text-slate-500">
                    {sheetNames.length} sheet ditemukan · {sheetPreview.totalRows} baris pada sheet
                    terpilih
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCancelImport}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Ganti File
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pilih Sheet Workbook
                </label>
                <select
                  value={selectedSheet}
                  onChange={(e) => handleSelectSheet(e.target.value)}
                  className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
                >
                  {sheetNames.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baris Header Tabel
                </label>
                <select
                  value={headerRowIndex}
                  onChange={(e) => handleHeaderRowChange(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
                >
                  {sheetPreview.rawRows.slice(0, 25).map((r, idx) => {
                    const previewTxt = r
                      .filter((c) => String(c ?? '').trim() !== '')
                      .slice(0, 3)
                      .join(' | ');
                    return (
                      <option key={idx} value={idx}>
                        Baris {idx + 1}: {previewTxt.slice(0, 40) || '(Kosong)'}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tahun Anggaran Terdeteksi
                </label>
                <select
                  value={tahunAnggaran}
                  onChange={(e) => setTahunAnggaran(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
                >
                  {TAHUN_ANGGARAN_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Periode Kumulatif s.d. Bulan
                </label>
                <select
                  value={periodeBulan}
                  onChange={(e) => setPeriodeBulan(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
                >
                  {BULAN_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label} (Triwulan {b.triwulan})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-800 mb-2">
                Pemetaan Kolom Kertas Kerja Excel (Dapat Disesuaikan)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {MAPPING_FIELD_LABELS.map((field) => (
                  <div
                    key={field.key}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/70"
                  >
                    <label className="block text-xs font-semibold text-slate-800">
                      {field.label}{' '}
                      {field.required && <span className="text-red-600">*</span>}
                    </label>
                    <div className="text-[11px] text-slate-500 mb-1.5">{field.hint}</div>
                    <select
                      value={mapping[field.key] === null ? '' : String(mapping[field.key])}
                      onChange={(e) => handleMappingChange(field.key, e.target.value)}
                      className="w-full h-8 px-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="">-- Tidak Dipetakan --</option>
                      {headerColumnOptions.map((opt) => (
                        <option key={opt.idx} value={opt.idx}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-800 mb-2">
                Preview Mentah 8 Baris Pertama dari Baris Header
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-[11px]">
                  <tbody>
                    {sheetPreview.rawRows
                      .slice(headerRowIndex, headerRowIndex + 8)
                      .map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? 'bg-slate-100 font-bold text-slate-900 border-b border-slate-200'
                              : 'border-b border-slate-100'
                          }
                        >
                          <td className="py-1.5 px-2 font-mono text-slate-500 bg-slate-50">
                            {headerRowIndex + rIdx + 1}
                          </td>
                          {row.slice(0, 15).map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="py-1.5 px-2 max-w-[180px] truncate border-l border-slate-100"
                            >
                              {String(cell ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancelImport}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRunValidationAndDiff}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Validasi Data &amp; Bandingkan Snapshot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Validation Result & Snapshot Diff */}
      {step === 3 && parsedResult && (
        <div className="space-y-5">
          {!parsedResult.isValid ? (
            <div className="bg-white border border-red-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg font-bold text-red-800">
                    Validasi Gagal — Data Aktif Sebelumnya Tetap Dipertahankan
                  </h2>
                  <p className="mt-1 text-xs text-red-700">{parsedResult.fatalError}</p>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto border border-red-200 rounded-lg divide-y divide-red-100 text-xs">
                {parsedResult.issues.map((issue, idx) => (
                  <div key={idx} className="px-3 py-2 flex items-start gap-2">
                    <span className="font-mono font-semibold text-red-700 shrink-0">
                      Baris {issue.rowNumber}:
                    </span>
                    <span className="text-slate-800">{issue.message}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800"
                >
                  Kembali Sesuaikan Pemetaan Kolom
                </button>
                <button
                  type="button"
                  onClick={handleCancelImport}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Batalkan Impor
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Hasil Validasi &amp; Perbandingan Snapshot
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Periode Terdeteksi:{' '}
                    <strong>
                      Kumulatif s.d. {formatBulanLabel(periodeBulan)} {tahunAnggaran}
                    </strong>{' '}
                    · {parsedResult.items.length} baris rincian valid ·{' '}
                    {parsedResult.skippedSubtotalRows.length} baris subtotal dilewati agar tidak
                    terhitung ganda
                  </p>
                </div>

                <div className="text-right text-xs">
                  <div className="text-slate-500">Total Pagu Terdeteksi</div>
                  <div className="font-mono font-bold text-slate-900 tabular-nums">
                    {formatRupiah(parsedResult.totalPagu)}
                  </div>
                  <div className="text-slate-500 mt-1">Total Realisasi SPJ</div>
                  <div className="font-mono font-bold text-emerald-700 tabular-nums">
                    {formatRupiah(parsedResult.totalRealisasi)}
                  </div>
                </div>
              </div>

              {parsedResult.issues.length > 0 && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 space-y-1.5">
                  <div className="text-xs font-bold text-amber-900">
                    Catatan Validasi ({parsedResult.issues.length} peringatan — data sumber tetap
                    dipertahankan apa adanya):
                  </div>
                  <ul className="list-disc pl-5 text-xs text-amber-900 max-h-32 overflow-y-auto space-y-0.5">
                    {parsedResult.issues.slice(0, 10).map((iss, i) => (
                      <li key={i}>{iss.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              {diffResult && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-lg border border-blue-200 bg-blue-50/60">
                    <div className="text-xs font-medium text-blue-800">Data Baru</div>
                    <div className="font-display text-xl font-bold text-blue-800 tabular-nums">
                      {diffResult.newItems.length}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/60">
                    <div className="text-xs font-medium text-amber-800">Data Berubah</div>
                    <div className="font-display text-xl font-bold text-amber-800 tabular-nums">
                      {diffResult.changedItems.length}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="text-xs font-medium text-slate-600">Tidak Berubah</div>
                    <div className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      {diffResult.unchangedItems.length}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-red-200 bg-red-50/60">
                    <div className="text-xs font-medium text-red-800">
                      Hilang dari File Baru
                    </div>
                    <div className="font-display text-xl font-bold text-red-700 tabular-nums">
                      {diffResult.missingItems.length}
                    </div>
                  </div>
                </div>
              )}

              {diffResult && diffResult.missingItems.length > 0 && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-2">
                  <div className="text-xs font-bold text-red-800">
                    Perhatian: {diffResult.missingItems.length} rincian pada snapshot aktif tidak
                    ditemukan dalam file Excel terbaru. Periksa daftar berikut sebelum mengonfirmasi
                    Replace Snapshot:
                  </div>
                  <div className="max-h-36 overflow-y-auto text-xs text-red-900 space-y-1">
                    {diffResult.missingItems.map((m) => (
                      <div key={m.id} className="font-mono">
                        {m.subkegiatanKode} · {m.rekeningKode} ({m.sumberDana}) — {m.rekeningUraian}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {diffResult && diffResult.changedItems.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-800 mb-2">
                    Daftar Perubahan Nilai Anggaran / Realisasi ({diffResult.changedItems.length}{' '}
                    rincian)
                  </h3>
                  <div className="overflow-x-auto max-h-60 border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                          <th className="py-2 px-3">Rekening &amp; Subkegiatan</th>
                          <th className="py-2 px-3 text-right">Realisasi Lama</th>
                          <th className="py-2 px-3 text-right">Realisasi Baru</th>
                          <th className="py-2 px-3 text-right">Selisih</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {diffResult.changedItems.slice(0, 25).map((ch) => (
                          <tr key={ch.id}>
                            <td className="py-2 px-3">
                              <div className="font-mono text-[11px] text-slate-500">
                                {ch.next.rekeningKode} · {ch.next.sumberDana}
                              </div>
                              <div className="font-medium text-slate-900">
                                {ch.next.rekeningUraian}
                              </div>
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums">
                              {formatRupiah(ch.previous.totalRealisasi)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                              {formatRupiah(ch.next.totalRealisasi)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums">
                              {ch.deltaRealisasi >= 0 ? '+' : ''}
                              {formatRupiah(ch.deltaRealisasi)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Ubah Pemetaan Kolom
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCancelImport}
                    className="px-4 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                  >
                    Batalkan
                  </button>
                  <button
                    type="button"
                    disabled={isCommitting}
                    onClick={handleConfirmReplaceSnapshot}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Konfirmasi &amp; Jadikan Snapshot Aktif</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Done */}
      {step === 4 && (
        <div className="bg-white border border-emerald-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Pembaruan Snapshot Berhasil
              </h2>
              <p className="mt-1 text-sm text-slate-700">{commitSuccessMsg}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800"
            >
              Lihat Dashboard Utama
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setFileName('');
                setWorkbook(null);
              }}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Impor File Lainnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
