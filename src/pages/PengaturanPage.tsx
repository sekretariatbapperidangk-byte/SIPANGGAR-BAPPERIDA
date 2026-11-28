import React, { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { DEMO_USERS, TAHUN_ANGGARAN_OPTIONS } from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import { AppSettings } from '../types/sipanggar';

export const PengaturanPage: React.FC = () => {
  const { settings, updateSettings, clearWorkspaceData, loadSimulationData } = useSipanggar();
  const [form, setForm] = useState<AppSettings>(settings);
  const [savedNotice, setSavedNotice] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSavedNotice('Konfigurasi aplikasi berhasil diperbarui.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Pengaturan Aplikasi</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Konfigurasi ambang batas indikator realisasi, koneksi penyimpanan eksternal (Google Apps
          Script / Backend API), dan daftar hak akses pengguna
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Parameter Pemantauan Keuangan
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ambang Batas Minimal Realisasi Baik (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.thresholds.batasRealisasiBaik}
                onChange={(e) =>
                  setForm({
                    ...form,
                    thresholds: { batasRealisasiBaik: Number(e.target.value) || 50 },
                  })
                }
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg tabular-nums"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                0% = Belum Terealisasi (Merah) · &gt;0% s.d. &lt;{form.thresholds.batasRealisasiBaik}
                % = Realisasi Rendah (Oranye) · &ge;{form.thresholds.batasRealisasiBaik}% =
                Realisasi Baik (Hijau)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tahun Anggaran Bawaan
              </label>
              <select
                value={form.defaultTahunAnggaran}
                onChange={(e) =>
                  setForm({ ...form, defaultTahunAnggaran: Number(e.target.value) })
                }
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
              >
                {TAHUN_ANGGARAN_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Integrasi Penyimpanan &amp; Backend
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Secara default, data tersimpan sementara di memori lokal browser. Hubungkan URL Web
              App Google Apps Script (Google Spreadsheet) atau REST API instansi untuk penyimpanan
              permanen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mode Lapisan Data
              </label>
              <select
                value={form.backend.mode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    backend: {
                      ...form.backend,
                      mode: e.target.value as AppSettings['backend']['mode'],
                    },
                  })
                }
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
              >
                <option value="BROWSER_LOCAL">
                  Penyimpanan Sementara Browser (LocalStorage)
                </option>
                <option value="GOOGLE_APPS_SCRIPT">
                  Google Spreadsheet / Google Apps Script Web App
                </option>
                <option value="REST_API">REST API Backend Instansi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL Endpoint Webhook / Apps Script
              </label>
              <input
                type="url"
                value={form.backend.endpointUrl}
                onChange={(e) =>
                  setForm({
                    ...form,
                    backend: { ...form.backend, endpointUrl: e.target.value },
                  })
                }
                placeholder="https://script.google.com/macros/s/.../exec"
                disabled={form.backend.mode === 'BROWSER_LOCAL'}
                className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {savedNotice ? (
              <span className="text-xs font-semibold text-emerald-700">{savedNotice}</span>
            ) : (
              <span className="text-xs text-slate-500">
                Status saat ini:{' '}
                <strong>
                  {form.backend.mode === 'BROWSER_LOCAL'
                    ? 'Penyimpanan sementara browser'
                    : `Terhubung ke ${form.backend.mode}`}
                </strong>
              </span>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900">
          Daftar Hak Akses Pengguna (RBAC)
        </h2>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Nama Pengguna</th>
                <th className="py-2.5 px-3">Nama Lengkap &amp; Jabatan</th>
                <th className="py-2.5 px-3">Hak Akses</th>
                <th className="py-2.5 px-3">Kewenangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_USERS.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{u.username}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-900">{u.namaLengkap}</div>
                    <div className="text-[11px] text-slate-500">{u.jabatan}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-blue-700">{u.role}</td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {u.role === 'ADMIN'
                      ? 'Akses penuh: impor Excel, Replace Snapshot, master data, pengaturan'
                      : 'Pemantauan dashboard, anggaran, realisasi, triwulan, subkegiatan, dan unduh laporan'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Pengelolaan Data Uji &amp; Memori Browser
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Kosongkan data sementara di browser sebelum mengunggah kertas kerja Excel resmi, atau
            muat data simulasi untuk pengujian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadSimulationData}
            className="px-3.5 py-2 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
          >
            Muat Data Simulasi Uji Coba
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Data Sementara Browser</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearWorkspaceData();
                  setConfirmClear(false);
                }}
                className="px-3 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Ya, Kosongkan Sekarang
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
