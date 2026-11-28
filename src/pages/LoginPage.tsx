import React, { useState } from 'react';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { APP_IDENTITY, DEMO_USERS } from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import { NagekeoEmblem } from '../components/NagekeoEmblem';
import { UserRole } from '../types/sipanggar';

export const LoginPage: React.FC = () => {
  const { login } = useSipanggar();
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [username, setUsername] = useState('admin.keuangan');
  const [password, setPassword] = useState('••••••••');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRolePreset = (role: UserRole) => {
    setSelectedRole(role);
    const preset = DEMO_USERS.find((u) => u.role === role);
    if (preset) {
      setUsername(preset.username);
      setPassword('••••••••');
      setErrorMsg('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = DEMO_USERS.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!matched) {
      setErrorMsg(
        'Nama pengguna tidak ditemukan. Gunakan akun Admin (admin.keuangan) atau Pimpinan (kepala.bapperida).'
      );
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Kata sandi wajib diisi.');
      return;
    }
    login(matched);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      <div className="lg:w-1/2 bg-[#0B1F3A] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3.5">
            <NagekeoEmblem className="w-11 h-11 shrink-0" />
            <div>
              <div className="font-display text-xl font-bold tracking-tight">
                {APP_IDENTITY.shortName}
              </div>
              <div className="text-xs text-blue-200">{APP_IDENTITY.agencyName}</div>
            </div>
          </div>

          <h1 className="mt-12 font-display text-3xl sm:text-4xl font-bold leading-tight text-balance">
            Digitalisasi Pemantauan Anggaran dan Realisasi Keuangan
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {APP_IDENTITY.agencyFullName}. Mengintegrasikan kertas kerja pengesahan keuangan
            berbasis Excel ke dalam dashboard pemantauan terstruktur per program, kegiatan,
            subkegiatan, dan kode rekening.
          </p>
          <div className="mt-6 inline-block px-3.5 py-2 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-blue-100">
            {APP_IDENTITY.motto}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
          <div>
            <div className="font-semibold text-white">Akses Admin Pengelola Data</div>
            <p className="mt-1 text-slate-400">
              Mengimpor kertas kerja Excel terbaru, memetakan kolom, memvalidasi snapshot, dan
              mengelola pengaturan.
            </p>
          </div>
          <div>
            <div className="font-semibold text-white">Akses Pimpinan / Pemantau</div>
            <p className="mt-1 text-slate-400">
              Memantau serapan anggaran, progres triwulan, subkegiatan prioritas, dan mengunduh
              laporan resmi.
            </p>
          </div>
        </div>
      </div>

      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 sm:p-8 shadow-sm">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Masuk ke Dashboard SIPANGGAR
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Pilih profil hak akses atau masukkan kredensial instansi Anda.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleRolePreset('ADMIN')}
              className={`p-3 rounded-lg border text-left transition-colors ${
                selectedRole === 'ADMIN'
                  ? 'border-blue-700 bg-blue-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>Admin</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Akses penuh &amp; Impor Excel
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRolePreset('PIMPINAN')}
              className={`p-3 rounded-lg border text-left transition-colors ${
                selectedRole === 'PIMPINAN'
                  ? 'border-emerald-700 bg-emerald-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <UserCheck className="w-4 h-4 text-emerald-700" />
                <span>Pimpinan</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Pemantauan &amp; Laporan
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nama Pengguna
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F2744] rounded-lg hover:bg-slate-800 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Masuk ke Sistem</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            Catatan Arsitektur: Autentikasi saat ini berjalan pada mode sesi lokal antarmuka.
            Integrasi autentikasi terpusat dan penyimpanan permanen tersedia melalui konfigurasi
            Google Apps Script / Backend API pada menu Pengaturan.
          </div>
        </div>
      </div>
    </div>
  );
};
