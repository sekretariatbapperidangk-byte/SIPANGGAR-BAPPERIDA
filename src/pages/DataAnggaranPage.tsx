import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';
import { formatPersen, formatRupiah } from '../services/calculationService';

export const DataAnggaranPage: React.FC = () => {
  const { displayedSnapshot } = useSipanggar();
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('ALL');
  const [sumberFilter, setSumberFilter] = useState('ALL');

  const items = displayedSnapshot?.items ?? [];

  const programs = useMemo(
    () => Array.from(new Set(items.map((i) => i.programNama))),
    [items]
  );

  const sumberList = useMemo(
    () => Array.from(new Set(items.map((i) => i.sumberDana))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (programFilter !== 'ALL' && i.programNama !== programFilter) return false;
      if (sumberFilter !== 'ALL' && i.sumberDana !== sumberFilter) return false;
      if (q) {
        const hay = `${i.programNama} ${i.kegiatanNama} ${i.subkegiatanKode} ${i.subkegiatanNama} ${i.rekeningKode} ${i.rekeningUraian}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, programFilter, sumberFilter]);

  const totalFilteredPagu = filtered.reduce((s, i) => s + i.pagu, 0);
  const totalFilteredRealisasi = filtered.reduce((s, i) => s + i.totalRealisasi, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Data Anggaran</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Rincian hierarki Program, Kegiatan, Subkegiatan, Kode Rekening, dan Sumber Dana sesuai
          kertas kerja Excel aktif
        </p>
      </div>

      <EmptyDataBanner />

      {displayedSnapshot && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode rekening, uraian belanja, subkegiatan..."
                className="w-full h-9 pl-9 pr-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="h-9 px-3 text-xs border border-slate-200 rounded-lg max-w-xs"
            >
              <option value="ALL">Semua Program</option>
              {programs.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={sumberFilter}
              onChange={(e) => setSumberFilter(e.target.value)}
              className="h-9 px-3 text-xs border border-slate-200 rounded-lg"
            >
              <option value="ALL">Semua Sumber Dana</option>
              {sumberList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <div>
              Menampilkan <strong className="tabular-nums">{filtered.length}</strong> rincian
              rekening
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                Total Pagu Tersaring:{' '}
                <strong className="font-mono text-slate-900 tabular-nums">
                  {formatRupiah(totalFilteredPagu)}
                </strong>
              </div>
              <div>
                Total Realisasi:{' '}
                <strong className="font-mono text-emerald-700 tabular-nums">
                  {formatRupiah(totalFilteredRealisasi)}
                </strong>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Program / Kegiatan / Subkegiatan</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Kode Rekening</th>
                  <th className="py-2.5 px-3">Uraian Rekening</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Sumber Dana</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Pagu Anggaran</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Realisasi</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sisa</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 max-w-sm align-top">
                      <div className="font-mono text-[11px] text-slate-500">
                        {item.subkegiatanKode}
                      </div>
                      <div className="font-medium text-slate-900">{item.subkegiatanNama}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.kegiatanNama} · {item.programNama}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap align-top">
                      {item.rekeningKode}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 align-top max-w-xs">
                      {item.rekeningUraian}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap align-top">
                      {item.sumberDana}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(item.pagu)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(item.totalRealisasi)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap align-top">
                      {formatRupiah(item.sisaAnggaran)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap align-top">
                      {formatPersen(item.persentaseRealisasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
