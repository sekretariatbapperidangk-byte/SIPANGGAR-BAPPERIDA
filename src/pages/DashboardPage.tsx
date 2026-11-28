import React from 'react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import { KpiCards } from '../components/KpiCards';
import { QuarterlyChart } from '../components/QuarterlyChart';
import { ProgramChart } from '../components/ProgramChart';
import { SubkegiatanTable } from '../components/SubkegiatanTable';
import { KegiatanSection } from '../components/KegiatanSection';
import { ImportHistoryWidget } from '../components/ImportHistoryWidget';

export const DashboardPage: React.FC = () => {
  const {
    displayedSnapshot,
    selectedTahun,
    programAggregates,
    kegiatanAggregates,
    subkegiatanAggregates,
    quarterlySummaries,
    settings,
    setSelectedSubkegiatan,
    setActivePage,
    history,
  } = useSipanggar();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Dashboard Pemantauan Anggaran
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            Ringkasan eksekutif pagu anggaran dan realisasi SPJ BAPPERIDA Kabupaten Nagekeo Tahun{' '}
            {selectedTahun}
          </p>
        </div>
        {displayedSnapshot && (
          <div className="text-xs text-slate-500">
            Sumber: <span className="font-semibold text-slate-700">{displayedSnapshot.fileName}</span>{' '}
            · Periode {displayedSnapshot.periodeLabel}
          </div>
        )}
      </div>

      <EmptyDataBanner />

      {displayedSnapshot && (
        <>
          <KpiCards
            totalPagu={displayedSnapshot.totalPagu}
            totalRealisasi={displayedSnapshot.totalRealisasi}
            sisaAnggaran={displayedSnapshot.sisaAnggaran}
            persentaseRealisasi={displayedSnapshot.persentaseRealisasi}
            periodeLabel={displayedSnapshot.periodeLabel}
          />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <QuarterlyChart
              summaries={quarterlySummaries}
              tahunAnggaran={selectedTahun}
            />
            <ProgramChart programs={programAggregates} />
          </div>

          <SubkegiatanTable
            subkegiatans={subkegiatanAggregates}
            onSelectSubkegiatan={setSelectedSubkegiatan}
            batasRealisasiBaik={settings.thresholds.batasRealisasiBaik}
          />

          <KegiatanSection kegiatans={kegiatanAggregates} />

          <ImportHistoryWidget
            history={history}
            onViewAll={() => setActivePage('riwayat-pembaruan')}
          />
        </>
      )}
    </div>
  );
};
