import React from 'react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import { SubkegiatanTable } from '../components/SubkegiatanTable';

export const MonitoringSubkegiatanPage: React.FC = () => {
  const {
    displayedSnapshot,
    subkegiatanAggregates,
    setSelectedSubkegiatan,
    settings,
  } = useSipanggar();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Monitoring Subkegiatan
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Identifikasi subkegiatan belum terealisasi, realisasi rendah, dan realisasi baik beserta
          rincian rekeningnya
        </p>
      </div>

      <EmptyDataBanner />

      {displayedSnapshot && (
        <SubkegiatanTable
          subkegiatans={subkegiatanAggregates}
          onSelectSubkegiatan={setSelectedSubkegiatan}
          batasRealisasiBaik={settings.thresholds.batasRealisasiBaik}
        />
      )}
    </div>
  );
};
