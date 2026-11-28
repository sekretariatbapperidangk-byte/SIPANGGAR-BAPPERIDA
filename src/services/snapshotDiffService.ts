import {
  BudgetLineItem,
  DataSnapshot,
  SnapshotDiffChangedItem,
  SnapshotDiffResult,
} from '../types/sipanggar';

export function compareSnapshots(
  currentSnapshot: DataSnapshot | null,
  incomingItems: BudgetLineItem[]
): SnapshotDiffResult {
  if (!currentSnapshot || currentSnapshot.items.length === 0) {
    return {
      newItems: incomingItems,
      changedItems: [],
      unchangedItems: [],
      missingItems: [],
    };
  }

  const prevMap = new Map<string, BudgetLineItem>();
  for (const item of currentSnapshot.items) {
    prevMap.set(item.id, item);
  }

  const nextMap = new Map<string, BudgetLineItem>();
  const newItems: BudgetLineItem[] = [];
  const changedItems: SnapshotDiffChangedItem[] = [];
  const unchangedItems: BudgetLineItem[] = [];
  const missingItems: BudgetLineItem[] = [];

  for (const next of incomingItems) {
    nextMap.set(next.id, next);
    const prev = prevMap.get(next.id);
    if (!prev) {
      newItems.push(next);
      continue;
    }

    const paguChanged = Math.round(prev.pagu) !== Math.round(next.pagu);
    const realisasiChanged = Math.round(prev.totalRealisasi) !== Math.round(next.totalRealisasi);
    const uraianChanged =
      prev.rekeningUraian.trim() !== next.rekeningUraian.trim() ||
      prev.subkegiatanNama.trim() !== next.subkegiatanNama.trim();

    if (paguChanged || realisasiChanged || uraianChanged) {
      changedItems.push({
        id: next.id,
        previous: prev,
        next,
        deltaPagu: next.pagu - prev.pagu,
        deltaRealisasi: next.totalRealisasi - prev.totalRealisasi,
      });
    } else {
      unchangedItems.push(next);
    }
  }

  for (const prev of currentSnapshot.items) {
    if (!nextMap.has(prev.id)) {
      missingItems.push(prev);
    }
  }

  return {
    newItems,
    changedItems,
    unchangedItems,
    missingItems,
  };
}
