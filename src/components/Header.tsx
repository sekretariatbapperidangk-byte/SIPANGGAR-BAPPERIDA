import React from 'react';
import { LogOut, Menu, ShieldCheck, UserCheck } from 'lucide-react';
import { APP_IDENTITY, BULAN_OPTIONS, TAHUN_ANGGARAN_OPTIONS } from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import { NagekeoEmblem } from './NagekeoEmblem';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    user,
    logout,
    selectedTahun,
    setSelectedTahun,
    selectedPeriodeBulan,
    setSelectedPeriodeBulan,
    snapshots,
    activeSnapshot,
  } = useSipanggar();

  const availableMonthsForYear = Array.from(
    new Set(
      snapshots
        .filter((s) => s.tahunAnggaran === selectedTahun)
        .map((s) => s.periodeBulan)
    )
  ).sort((a, b) => a - b);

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

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-base sm:text-lg font-bold text-slate-900 whitespace-nowrap">
                {APP_IDENTITY.shortName}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-600 truncate hidden sm:inline">
                {APP_IDENTITY.agencyName}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate sm:hidden">
              {APP_IDENTITY.agencyName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="header-tahun" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Tahun Anggaran
            </label>
            <select
              id="header-tahun"
              value={selectedTahun}
              onChange={(e) => {
                setSelectedTahun(Number(e.target.value));
                setSelectedPeriodeBulan('ACTIVE');
              }}
              className="h-9 px-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 tabular-nums"
            >
              {TAHUN_ANGGARAN_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="header-periode" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Periode
            </label>
            <select
              id="header-periode"
              value={selectedPeriodeBulan}
              onChange={(e) => {
                const v = e.target.value;
                setSelectedPeriodeBulan(v === 'ACTIVE' ? 'ACTIVE' : Number(v));
              }}
              className="h-9 px-2.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="ACTIVE">
                {activeSnapshot
                  ? `Snapshot Aktif (${activeSnapshot.periodeLabel})`
                  : 'Snapshot Aktif (Belum Ada)'}
              </option>
              {availableMonthsForYear.map((m) => {
                const label = BULAN_OPTIONS.find((b) => b.value === m)?.label ?? `Bulan ${m}`;
                return (
                  <option key={m} value={m}>
                    Kumulatif s.d. {label} {selectedTahun}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block" aria-hidden="true" />

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-right">
              <div>
                <div className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {user?.namaLengkap}
                </div>
                <div className="flex items-center justify-end gap-1 text-[11px] text-slate-500">
                  {user?.role === 'ADMIN' ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                  )}
                  <span>{user?.role === 'ADMIN' ? 'ADMIN' : 'PIMPINAN'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-red-700 transition-colors whitespace-nowrap shrink-0"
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
