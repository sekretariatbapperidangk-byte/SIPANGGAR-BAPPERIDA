import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  BudgetLineItem,
  DataSnapshot,
  ImportHistoryRecord,
  PageId,
  SnapshotDiffResult,
  SubkegiatanAggregate,
  UserAccount,
} from '../types/sipanggar';
import {
  aggregateByKegiatan,
  aggregateByProgram,
  aggregateBySubkegiatan,
  calculatePersentase,
  calculateQuarterlySummaries,
  formatBulanLabel,
  getTriwulanFromBulan,
} from '../services/calculationService';
import {
  clearAllBrowserData,
  createSimulationDataset,
  loadPersistedState,
  loadSessionUser,
  saveHistoryToBrowser,
  saveSessionUser,
  saveSettingsToBrowser,
  saveSnapshotsToBrowser,
  syncSnapshotToRemoteEndpoint,
} from '../services/dataService';

interface CommitSnapshotParams {
  fileName: string;
  sheetName: string;
  tahunAnggaran: number;
  periodeBulan: number;
  items: BudgetLineItem[];
  skippedSubtotalRows: number;
  diff: SnapshotDiffResult;
}

interface SipanggarContextValue {
  user: UserAccount | null;
  login: (account: UserAccount) => void;
  logout: () => void;
  activePage: PageId;
  setActivePage: (page: PageId) => void;

  snapshots: DataSnapshot[];
  history: ImportHistoryRecord[];
  settings: AppSettings;
  updateSettings: (next: AppSettings) => void;

  selectedTahun: number;
  setSelectedTahun: (tahun: number) => void;
  selectedPeriodeBulan: number | 'ACTIVE';
  setSelectedPeriodeBulan: (periode: number | 'ACTIVE') => void;

  activeSnapshot: DataSnapshot | null;
  displayedSnapshot: DataSnapshot | null;

  selectedSubkegiatan: SubkegiatanAggregate | null;
  setSelectedSubkegiatan: (sub: SubkegiatanAggregate | null) => void;

  commitReplaceSnapshot: (params: CommitSnapshotParams) => Promise<{
    snapshot: DataSnapshot;
    syncMessage?: string;
  }>;
  recordFailedImport: (params: {
    fileName: string;
    sheetName: string;
    tahunAnggaran: number;
    periodeBulan: number;
    status: 'GAGAL' | 'DIBATALKAN';
    errorMessage: string;
  }) => void;
  activateHistoricalSnapshot: (snapshotId: string) => void;
  loadSimulationData: () => void;
  clearWorkspaceData: () => void;

  programAggregates: ReturnType<typeof aggregateByProgram>;
  kegiatanAggregates: ReturnType<typeof aggregateByKegiatan>;
  subkegiatanAggregates: ReturnType<typeof aggregateBySubkegiatan>;
  quarterlySummaries: ReturnType<typeof calculateQuarterlySummaries>;
}

const SipanggarContext = createContext<SipanggarContextValue | undefined>(undefined);

export const SipanggarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialState = useMemo(() => loadPersistedState(), []);
  const [user, setUser] = useState<UserAccount | null>(() => loadSessionUser());
  const [activePage, setActivePageState] = useState<PageId>('dashboard');
  const [snapshots, setSnapshots] = useState<DataSnapshot[]>(initialState.snapshots);
  const [history, setHistory] = useState<ImportHistoryRecord[]>(initialState.history);
  const [settings, setSettings] = useState<AppSettings>(initialState.settings);
  const [selectedTahun, setSelectedTahun] = useState<number>(2026);
  const [selectedPeriodeBulan, setSelectedPeriodeBulan] = useState<number | 'ACTIVE'>('ACTIVE');
  const [selectedSubkegiatan, setSelectedSubkegiatan] = useState<SubkegiatanAggregate | null>(
    null
  );

  useEffect(() => {
    saveSnapshotsToBrowser(snapshots);
  }, [snapshots]);

  useEffect(() => {
    saveHistoryToBrowser(history);
  }, [history]);

  useEffect(() => {
    saveSettingsToBrowser(settings);
  }, [settings]);

  const setActivePage = (page: PageId) => {
    // Monitoring Triwulan disembunyikan sesuai permintaan pengguna
    if (page === 'monitoring-triwulan') {
      setActivePageState('dashboard');
      return;
    }
    // Enforce RBAC for Admin-only pages
    const adminOnly: PageId[] = ['import-excel', 'master-data', 'pengaturan'];
    if (user?.role !== 'ADMIN' && adminOnly.includes(page)) {
      setActivePageState('dashboard');
      return;
    }
    setActivePageState(page);
  };

  const login = (account: UserAccount) => {
    setUser(account);
    saveSessionUser(account);
    setActivePageState('dashboard');
  };

  const logout = () => {
    setUser(null);
    saveSessionUser(null);
    setActivePageState('dashboard');
  };

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
  };

  const activeSnapshot = useMemo(() => {
    const forYear = snapshots.filter((s) => s.tahunAnggaran === selectedTahun);
    return (
      forYear.find((s) => s.isActive) ??
      snapshots.find((s) => s.isActive) ??
      forYear[0] ??
      null
    );
  }, [snapshots, selectedTahun]);

  const displayedSnapshot = useMemo(() => {
    if (selectedPeriodeBulan === 'ACTIVE') return activeSnapshot;
    const match = snapshots
      .filter((s) => s.tahunAnggaran === selectedTahun && s.periodeBulan === selectedPeriodeBulan)
      .sort((a, b) => new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime())[0];
    return match ?? null;
  }, [snapshots, selectedTahun, selectedPeriodeBulan, activeSnapshot]);

  const commitReplaceSnapshot = async (params: CommitSnapshotParams) => {
    const totalPagu = params.items.reduce((acc, i) => acc + i.pagu, 0);
    const totalRealisasi = params.items.reduce((acc, i) => acc + i.totalRealisasi, 0);
    const nowIso = new Date().toISOString();
    const bulanLabel = formatBulanLabel(params.periodeBulan);
    const snapshotId = `snap-${params.tahunAnggaran}-m${params.periodeBulan}-${Date.now()}`;

    const newSnapshot: DataSnapshot = {
      id: snapshotId,
      tahunAnggaran: params.tahunAnggaran,
      periodeBulan: params.periodeBulan,
      periodeLabel: `s.d. ${bulanLabel} ${params.tahunAnggaran}`,
      triwulan: getTriwulanFromBulan(params.periodeBulan),
      fileName: params.fileName,
      sheetName: params.sheetName,
      importedAt: nowIso,
      importedBy: user?.namaLengkap ?? 'Admin Keuangan',
      sourceType: 'EXCEL_IMPORT',
      items: params.items,
      totalPagu,
      totalRealisasi,
      sisaAnggaran: totalPagu - totalRealisasi,
      persentaseRealisasi: calculatePersentase(totalRealisasi, totalPagu),
      isActive: true,
    };

    const newHistory: ImportHistoryRecord = {
      id: `hist-${Date.now()}`,
      fileName: params.fileName,
      sheetName: params.sheetName,
      importedAt: nowIso,
      tahunAnggaran: params.tahunAnggaran,
      periodeBulan: params.periodeBulan,
      periodeLabel: `s.d. ${bulanLabel} ${params.tahunAnggaran}`,
      importedBy: user?.namaLengkap ?? 'Admin Keuangan',
      status: 'BERHASIL',
      sourceType: 'EXCEL_IMPORT',
      totalRowsProcessed: params.items.length,
      skippedSubtotalRows: params.skippedSubtotalRows,
      addedCount: params.diff.newItems.length,
      changedCount: params.diff.changedItems.length,
      unchangedCount: params.diff.unchangedItems.length,
      missingCount: params.diff.missingItems.length,
      snapshotId,
    };

    // Replace active snapshot without deleting historical snapshots
    setSnapshots((prev) => [
      ...prev.map((s) => ({ ...s, isActive: false })),
      newSnapshot,
    ]);
    setHistory((prev) => [newHistory, ...prev]);
    setSelectedTahun(params.tahunAnggaran);
    setSelectedPeriodeBulan('ACTIVE');

    let syncMessage: string | undefined;
    if (settings.backend.mode !== 'BROWSER_LOCAL') {
      const syncRes = await syncSnapshotToRemoteEndpoint(settings, newSnapshot, newHistory);
      syncMessage = syncRes.message;
      if (syncRes.ok) {
        setSettings((prev) => ({
          ...prev,
          backend: { ...prev.backend, lastSyncedAt: new Date().toISOString() },
        }));
      }
    }

    return { snapshot: newSnapshot, syncMessage };
  };

  const recordFailedImport: SipanggarContextValue['recordFailedImport'] = (params) => {
    const bulanLabel = formatBulanLabel(params.periodeBulan);
    const rec: ImportHistoryRecord = {
      id: `hist-err-${Date.now()}`,
      fileName: params.fileName,
      sheetName: params.sheetName,
      importedAt: new Date().toISOString(),
      tahunAnggaran: params.tahunAnggaran,
      periodeBulan: params.periodeBulan,
      periodeLabel: `s.d. ${bulanLabel} ${params.tahunAnggaran}`,
      importedBy: user?.namaLengkap ?? 'Admin Keuangan',
      status: params.status,
      sourceType: 'EXCEL_IMPORT',
      totalRowsProcessed: 0,
      skippedSubtotalRows: 0,
      addedCount: 0,
      changedCount: 0,
      unchangedCount: 0,
      missingCount: 0,
      errorMessage: params.errorMessage,
    };
    setHistory((prev) => [rec, ...prev]);
  };

  const activateHistoricalSnapshot = (snapshotId: string) => {
    const target = snapshots.find((s) => s.id === snapshotId);
    if (!target) return;
    setSnapshots((prev) =>
      prev.map((s) => ({
        ...s,
        isActive: s.id === snapshotId,
      }))
    );
    setSelectedTahun(target.tahunAnggaran);
    setSelectedPeriodeBulan('ACTIVE');
  };

  const loadSimulationData = () => {
    const sim = createSimulationDataset(selectedTahun);
    setSnapshots(sim.snapshots);
    setHistory(sim.history);
    setSelectedPeriodeBulan('ACTIVE');
  };

  const clearWorkspaceData = () => {
    clearAllBrowserData();
    setSnapshots([]);
    setHistory([]);
    setSelectedPeriodeBulan('ACTIVE');
  };

  const currentItems = displayedSnapshot?.items ?? [];

  const programAggregates = useMemo(
    () => aggregateByProgram(currentItems),
    [currentItems]
  );

  const kegiatanAggregates = useMemo(
    () => aggregateByKegiatan(currentItems),
    [currentItems]
  );

  const subkegiatanAggregates = useMemo(
    () => aggregateBySubkegiatan(currentItems, settings.thresholds),
    [currentItems, settings.thresholds]
  );

  const quarterlySummaries = useMemo(
    () => calculateQuarterlySummaries(snapshots, activeSnapshot, selectedTahun),
    [snapshots, activeSnapshot, selectedTahun]
  );

  return (
    <SipanggarContext.Provider
      value={{
        user,
        login,
        logout,
        activePage,
        setActivePage,
        snapshots,
        history,
        settings,
        updateSettings,
        selectedTahun,
        setSelectedTahun,
        selectedPeriodeBulan,
        setSelectedPeriodeBulan,
        activeSnapshot,
        displayedSnapshot,
        selectedSubkegiatan,
        setSelectedSubkegiatan,
        commitReplaceSnapshot,
        recordFailedImport,
        activateHistoricalSnapshot,
        loadSimulationData,
        clearWorkspaceData,
        programAggregates,
        kegiatanAggregates,
        subkegiatanAggregates,
        quarterlySummaries,
      }}
    >
      {children}
    </SipanggarContext.Provider>
  );
};

export function useSipanggar(): SipanggarContextValue {
  const ctx = useContext(SipanggarContext);
  if (!ctx) {
    throw new Error('useSipanggar must be used inside SipanggarProvider');
  }
  return ctx;
}
