import React from 'react';
import {
  BarChart3,
  CalendarRange,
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

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'data-anggaran', label: 'Data Anggaran', icon: Wallet },
  { id: 'realisasi-keuangan', label: 'Realisasi Keuangan', icon: BarChart3 },
  { id: 'monitoring-triwulan', label: 'Monitoring Triwulan', icon: CalendarRange },
  { id: 'monitoring-subkegiatan', label: 'Monitoring Subkegiatan', icon: ListChecks },
  { id: 'master-data', label: 'Master Data', icon: Database, adminOnly: true },
  { id: 'import-excel', label: 'Import Data Excel', icon: FileSpreadsheet, adminOnly: true },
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
        className={`fixed inset-y-0 left-0 z-50 w-68 bg-[#0B1F3A] text-slate-100 flex flex-col border-r border-slate-800/80 transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <NagekeoEmblem className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-base font-bold tracking-tight text-white truncate">
                {APP_IDENTITY.shortName}
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                BAPPERIDA Kab. Nagekeo
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-5 h-5" />
          </button>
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
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap text-left ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 text-xs text-slate-400">
          <div className="font-medium text-slate-200 truncate">{user?.namaLengkap}</div>
          <div className="mt-0.5 text-[11px] text-slate-400 truncate">
            Hak Akses: {user?.role === 'ADMIN' ? 'Admin Pengelola Data' : 'Pimpinan / Pemantau'}
          </div>
        </div>
      </aside>
    </>
  );
};
