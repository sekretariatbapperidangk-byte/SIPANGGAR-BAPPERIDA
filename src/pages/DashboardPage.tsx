import React from 'react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import { KpiCards } from '../components/KpiCards';
import { TargetWarningBanner } from '../components/TargetWarningBanner';
import { ProgramComparisonChart } from '../components/ProgramComparisonChart';
import { ProgramChart } from '../components/ProgramChart';
import { SubkegiatanTable } from '../components/SubkegiatanTable';
import { KegiatanSection } from '../components/KegiatanSection';
import { StatusSummaryCard } from '../components/StatusSummaryCard';
import { ImportHistoryWidget } from '../components/ImportHistoryWidget';

export const DashboardPage: React.FC = () => {
  const {
    displayedSnapshot,
    selectedTahun,
    programAggregates,
    kegiatanAggregates,
    subkegiatanAggregates,
    settings,
    setSelectedSubkegiatan,
    setActivePage,
    history,
  } = useSipanggar();

  return (
    <div className="space-y-5">
      <EmptyDataBanner />

      {displayedSnapshot && (
        <>
          <KpiCards
            totalPagu={displayedSnapshot.totalPagu}
            totalRealisasi={displayedSnapshot.totalRealisasi}
            sisaAnggaran={displayedSnapshot.sisaAnggaran}
            persentaseRealisasi={displayedSnapshot.persentaseRealisasi}
            targetPersen={settings.thresholds.batasRealisasiBaik}
          />

          <TargetWarningBanner
            kegiatans={kegiatanAggregates}
            targetPersen={settings.thresholds.batasRealisasiBaik}
            onNavigateKegiatan={() => setActivePage('realisasi-keuangan')}
          />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            <ProgramComparisonChart
              programs={programAggregates}
              tahunAnggaran={selectedTahun}
            />
            <ProgramChart
              programs={programAggregates}
              totalPersentase={displayedSnapshot.persentaseRealisasi}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-7">
              <SubkegiatanTable
                subkegiatans={subkegiatanAggregates}
                onSelectSubkegiatan={setSelectedSubkegiatan}
                batasRealisasiBaik={settings.thresholds.batasRealisasiBaik}
                onViewAll={() => setActivePage('monitoring-subkegiatan')}
                compactLimit={6}
              />
            </div>
            <div className="xl:col-span-5">
              <KegiatanSection
                kegiatans={kegiatanAggregates}
                targetPersen={settings.thresholds.batasRealisasiBaik}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            <StatusSummaryCard
              subkegiatans={subkegiatanAggregates}
              batasRealisasiBaik={settings.thresholds.batasRealisasiBaik}
              lastUpdatedAt={displayedSnapshot.importedAt}
            />
            <ImportHistoryWidget
              history={history}
              onViewAll={() => setActivePage('riwayat-pembaruan')}
            />
          </div>
        </>
      )}
    </div>
  );
};
