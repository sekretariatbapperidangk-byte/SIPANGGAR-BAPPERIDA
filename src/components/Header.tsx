import React from 'react';
import { Calendar, LogOut, Menu, ShieldCheck, TrendingUp, UserCheck } from 'lucide-react';
import { APP_IDENTITY } from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import { NagekeoEmblem } from './NagekeoEmblem';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, logout, selectedTahun } = useSipanggar();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="lg:hidden">
            <NagekeoEmblem className="w-8 h-8" />
          </div>

          <div className="hidden sm:flex w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-blue-700" />
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0B2247] leading-tight truncate">
              Selamat Datang di {APP_IDENTITY.shortName}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-600 truncate">
              Dashboard Pemantauan Anggaran dan Realisasi Keuangan · {APP_IDENTITY.agencyFullName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Tahun Anggaran 2026 (Periode disembunyikan sesuai permintaan karena kertas kerja tidak mencantumkan triwulan) */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="w-7 h-7 rounded-lg bg-blue-600/10 text-blue-700 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-medium text-slate-500 leading-none">
                Tahun Anggaran
              </div>
              <div className="mt-0.5 font-display text-sm font-bold text-slate-900 tabular-nums leading-none">
                {selectedTahun}
              </div>
            </div>
          </div>

          <div className="h-7 w-px bg-slate-200 hidden md:block" aria-hidden="true" />

          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0B2247] text-white flex items-center justify-center shrink-0">
                {user?.role === 'ADMIN' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 whitespace-nowrap">
                  {user?.role === 'ADMIN' ? 'Admin Keuangan' : 'Pimpinan'}
                </div>
                <div className="text-[11px] text-slate-500 whitespace-nowrap truncate max-w-[160px]">
                  {user?.namaLengkap}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0"
              title="Keluar dari sesi"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
