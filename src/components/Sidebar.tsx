import React from 'react';
import {
  BarChart3,
  Database,
  FileSpreadsheet,
  FileText,
  History,
  LayoutDashboard,
  ListChecks,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { APP_IDENTITY } from '../config/appConfig';
import { PageId } from '../types/sipanggar';
import { useSipanggar } from '../context/SipanggarContext';
import { NagekeoEmblem } from './NagekeoEmblem';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

// Menu Monitoring Triwulan disembunyikan sesuai permintaan pengguna
const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'data-anggaran', label: 'Data Anggaran', icon: Wallet },
  { id: 'realisasi-keuangan', label: 'Realisasi Keuangan', icon: BarChart3 },
  { id: 'monitoring-subkegiatan', label: 'Monitoring Subkegiatan', icon: ListChecks },
  { id: 'master-data', label: 'Master Data', icon: Database, adminOnly: true },
  { id: 'import-excel', label: 'Import Data', icon: FileSpreadsheet, adminOnly: true },
  { id: 'laporan', label: 'Laporan', icon: FileText },
  { id: 'riwayat-pembaruan', label: 'Riwayat Pembaruan', icon: History },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings, adminOnly: true },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { activePage, setActivePage, user } = useSipanggar();
  const isAdmin = user?.role === 'ADMIN';

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-[#0A2247] via-[#0B2650] to-[#081933] text-slate-100 flex flex-col border-r border-blue-900/40 transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 pt-6 pb-5 border-b border-white/10 text-center relative">
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden absolute right-3 top-3 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex justify-center">
            <NagekeoEmblem className="w-14 h-14" />
          </div>
          <div className="mt-3 font-display text-lg font-extrabold tracking-wide text-white">
            {APP_IDENTITY.shortName}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-blue-100/80">
            Sistem Informasi Pemantauan Anggaran dan Realisasi Keuangan
          </p>
          <div className="mt-3 pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-bold tracking-wider text-white uppercase">
              BAPPERIDA
            </div>
            <div className="text-[11px] text-blue-200">Kabupaten Nagekeo</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menu Utama">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-blue-200/80'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="relative overflow-hidden px-4 py-5 border-t border-white/10 bg-gradient-to-t from-[#061329] via-[#0B2349] to-transparent">
          <div className="relative z-10 text-center">
            <div className="font-display text-xs font-bold leading-snug text-white">
              {APP_IDENTITY.motto}
            </div>
            <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-blue-200/75 truncate">
              {user?.namaLengkap} · {user?.role}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
