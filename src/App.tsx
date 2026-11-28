import React, { useState } from 'react';
import { SipanggarProvider, useSipanggar } from './context/SipanggarContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SubkegiatanDetailModal } from './components/SubkegiatanDetailModal';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataAnggaranPage } from './pages/DataAnggaranPage';
import { RealisasiKeuanganPage } from './pages/RealisasiKeuanganPage';
import { MonitoringTriwulanPage } from './pages/MonitoringTriwulanPage';
import { MonitoringSubkegiatanPage } from './pages/MonitoringSubkegiatanPage';
import { MasterDataPage } from './pages/MasterDataPage';
import { ImportExcelPage } from './pages/ImportExcelPage';
import { LaporanPage } from './pages/LaporanPage';
import { RiwayatPembaruanPage } from './pages/RiwayatPembaruanPage';
import { PengaturanPage } from './pages/PengaturanPage';

const SipanggarShell: React.FC = () => {
  const { user, activePage, selectedSubkegiatan, setSelectedSubkegiatan } = useSipanggar();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'data-anggaran':
        return <DataAnggaranPage />;
      case 'realisasi-keuangan':
        return <RealisasiKeuanganPage />;
      case 'monitoring-triwulan':
        return <MonitoringTriwulanPage />;
      case 'monitoring-subkegiatan':
        return <MonitoringSubkegiatanPage />;
      case 'master-data':
        return <MasterDataPage />;
      case 'import-excel':
        return <ImportExcelPage />;
      case 'laporan':
        return <LaporanPage />;
      case 'riwayat-pembaruan':
        return <RiwayatPembaruanPage />;
      case 'pengaturan':
        return <PengaturanPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>

        <footer className="px-6 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            SIPANGGAR — Badan Perencanaan Pembangunan, Riset dan Inovasi Daerah Kabupaten Nagekeo
          </span>
          <span>Pemantauan Realisasi Keuangan Berbasis Kertas Kerja Excel</span>
        </footer>
      </div>

      <SubkegiatanDetailModal
        subkegiatan={selectedSubkegiatan}
        onClose={() => setSelectedSubkegiatan(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SipanggarProvider>
      <SipanggarShell />
    </SipanggarProvider>
  );
}
