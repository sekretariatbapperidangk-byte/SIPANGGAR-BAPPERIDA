import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  ChevronRight,
  Search,
} from 'lucide-react';
import { SubkegiatanAggregate, SubkegiatanStatus } from '../types/sipanggar';
import {
  formatPersen,
  formatRupiah,
  getStatusLabel,
} from '../services/calculationService';

interface SubkegiatanTableProps {
  subkegiatans: SubkegiatanAggregate[];
  onSelectSubkegiatan: (sub: SubkegiatanAggregate) => void;
  batasRealisasiBaik: number;
  onViewAll?: () => void;
  compactLimit?: number;
}

type SortKey = 'kode' | 'pagu' | 'realisasi' | 'sisa' | 'persen';

export const SubkegiatanTable: React.FC<SubkegiatanTableProps> = ({
  subkegiatans,
  onSelectSubkegiatan,
  batasRealisasiBaik,
  onViewAll,
  compactLimit,
}) => {
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubkegiatanStatus>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('kode');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const uniquePrograms = useMemo(
    () => Array.from(new Set(subkegiatans.map((s) => s.programNama))),
    [subkegiatans]
  );

  const counts = useMemo(() => {
    let belum = 0;
    let rendah = 0;
    let baik = 0;
    for (const s of subkegiatans) {
      if (s.status === 'BELUM_TEREALISASI') belum += 1;
      else if (s.status === 'REALISASI_RENDAH') rendah += 1;
      else baik += 1;
    }
    return { belum, rendah, baik, total: subkegiatans.length };
  }, [subkegiatans]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = subkegiatans
      .filter((s) => {
        if (programFilter !== 'ALL' && s.programNama !== programFilter) return false;
        if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
        if (q) {
          const hay = `${s.subkegiatanKode} ${s.subkegiatanNama} ${s.kegiatanNama} ${s.programNama}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'kode') cmp = a.subkegiatanKode.localeCompare(b.subkegiatanKode);
        else if (sortKey === 'pagu') cmp = a.pagu - b.pagu;
        else if (sortKey === 'realisasi') cmp = a.totalRealisasi - b.totalRealisasi;
        else if (sortKey === 'sisa') cmp = a.sisaAnggaran - b.sisaAnggaran;
        else cmp = a.persentaseRealisasi - b.persentaseRealisasi;
        return sortAsc ? cmp : -cmp;
      });
    return compactLimit ? list.slice(0, compactLimit) : list;
  }, [subkegiatans, search, programFilter, statusFilter, sortKey, sortAsc, compactLimit]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === 'kode');
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Monitoring Subkegiatan
            </h3>
            <p className="text-[11px] text-slate-500">
              Klik baris subkegiatan untuk rincian rekening · Target realisasi baik &ge;{' '}
              {batasRealisasiBaik}%
            </p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'BELUM_TEREALISASI' ? 'ALL' : 'BELUM_TEREALISASI')
          }
          className={`px-3.5 py-3 rounded-xl border text-left transition-colors ${
            statusFilter === 'BELUM_TEREALISASI'
              ? 'border-red-600 bg-red-100/70'
              : 'border-red-200 bg-red-50/70 hover:bg-red-100/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-red-700 tabular-nums">
              {counts.belum}
            </span>
          </div>
          <div className="mt-1 text-xs font-semibold text-red-900">Belum Terealisasi (0%)</div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'REALISASI_RENDAH' ? 'ALL' : 'REALISASI_RENDAH')
          }
          className={`px-3.5 py-3 rounded-xl border text-left transition-colors ${
            statusFilter === 'REALISASI_RENDAH'
              ? 'border-amber-600 bg-amber-100/70'
              : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-amber-700 tabular-nums">
              {counts.rendah}
            </span>
          </div>
          <div className="mt-1 text-xs font-semibold text-amber-950">
            Realisasi Rendah (&lt; {batasRealisasiBaik}%)
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'REALISASI_BAIK' ? 'ALL' : 'REALISASI_BAIK')
          }
          className={`px-3.5 py-3 rounded-xl border text-left transition-colors ${
            statusFilter === 'REALISASI_BAIK'
              ? 'border-emerald-600 bg-emerald-100/70'
              : 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
              {counts.baik}
            </span>
          </div>
          <div className="mt-1 text-xs font-semibold text-emerald-950">
            Realisasi Baik (&ge; {batasRealisasiBaik}%)
          </div>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode atau nama subkegiatan, kegiatan..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg max-w-full sm:max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          aria-label="Filter Program"
        >
          <option value="ALL">Semua Program ({uniquePrograms.length})</option>
          {uniquePrograms.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | SubkegiatanStatus)}
          className="h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          aria-label="Filter Status Realisasi"
        >
          <option value="ALL">Semua Status</option>
          <option value="BELUM_TEREALISASI">Belum Terealisasi (0%)</option>
          <option value="REALISASI_RENDAH">Realisasi Rendah</option>
          <option value="REALISASI_BAIK">Realisasi Baik</option>
        </select>
      </div>

      <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-2.5 px-3 w-10">No</th>
              <th className="py-2.5 px-3">
                <button
                  type="button"
                  onClick={() => toggleSort('kode')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Program / Kegiatan / Subkegiatan</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('pagu')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Pagu Anggaran</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('realisasi')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Realisasi</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('sisa')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Sisa Anggaran</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('persen')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>% Realisasi</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
              <th className="py-2.5 px-2 w-8" aria-label="Detail" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 px-4 text-center text-slate-500">
                  Tidak ada subkegiatan yang sesuai dengan filter pencarian.
                </td>
              </tr>
            ) : (
              filtered.map((sub, idx) => {
                const statusClass =
                  sub.status === 'BELUM_TEREALISASI'
                    ? 'text-red-700 bg-red-50 border-red-200'
                    : sub.status === 'REALISASI_RENDAH'
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-emerald-800 bg-emerald-50 border-emerald-200';

                return (
                  <tr
                    key={sub.key}
                    onClick={() => onSelectSubkegiatan(sub)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-mono text-slate-500 tabular-nums align-top">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 align-top max-w-md">
                      <div className="font-mono text-[11px] text-slate-500">
                        {sub.subkegiatanKode}
                      </div>
                      <div className="font-semibold text-slate-900 leading-snug">
                        {sub.subkegiatanNama}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                        {sub.kegiatanNama} · {sub.programNama}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(sub.pagu)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(sub.totalRealisasi)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(sub.sisaAnggaran)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap align-top">
                      {formatPersen(sub.persentaseRealisasi)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap align-top">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                      >
                        {getStatusLabel(sub.status)}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-400 align-top">
                      <ChevronRight className="w-4 h-4" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
