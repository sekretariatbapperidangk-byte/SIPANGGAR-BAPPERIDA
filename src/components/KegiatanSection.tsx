import React, { useMemo, useState } from 'react';
import { BarChart2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KegiatanAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface KegiatanSectionProps {
  kegiatans: KegiatanAggregate[];
  targetPersen?: number;
}

export const KegiatanSection: React.FC<KegiatanSectionProps> = ({
  kegiatans,
  targetPersen = 50,
}) => {
  const [programFilter, setProgramFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');

  const uniquePrograms = useMemo(
    () => Array.from(new Set(kegiatans.map((k) => k.programNama))),
    [kegiatans]
  );

  const filtered = useMemo(() => {
    if (programFilter === 'ALL') return kegiatans;
    return kegiatans.filter((k) => k.programNama === programFilter);
  }, [kegiatans, programFilter]);

  const chartData = useMemo(
    () =>
      filtered.slice(0, 8).map((k) => ({
        kode: k.kegiatanKode,
        shortName:
          k.kegiatanNama.length > 34 ? `${k.kegiatanNama.slice(0, 34)}...` : k.kegiatanNama,
        fullName: k.kegiatanNama,
        pagu: k.pagu,
        realisasi: k.totalRealisasi,
        persen: k.persentaseRealisasi,
      })),
    [filtered]
  );

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <BarChart2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Detail Realisasi Berdasarkan Kegiatan
            </h3>
            <p className="text-[11px] text-slate-500">
              Perbandingan pagu dan realisasi SPJ per kegiatan (target &ge; {targetPersen}%)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                viewMode === 'chart'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Grafik
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tabel
            </button>
          </div>

          <select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-lg max-w-[220px] focus:outline-none focus:ring-2 focus:ring-blue-600"
            aria-label="Filter Program Kegiatan"
          >
            <option value="ALL">Semua Program ({uniquePrograms.length})</option>
            {uniquePrograms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          Belum ada data kegiatan pada periode ini.
        </div>
      ) : viewMode === 'chart' ? (
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(val: number) =>
                  val >= 1_000_000_000
                    ? `${(val / 1_000_000_000).toFixed(1)}M`
                    : val >= 1_000_000
                    ? `${Math.round(val / 1_000_000)}Jt`
                    : `${val}`
                }
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                width={150}
                tick={{ fontSize: 11, fill: '#334155' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatRupiah(Number(value ?? 0)),
                  String(name ?? ''),
                ]}
                labelFormatter={(label) => {
                  const found = chartData.find((d) => d.shortName === label);
                  return found
                    ? `${found.kode} — ${found.fullName} (${formatPersen(found.persen)})`
                    : String(label);
                }}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  maxWidth: '340px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
              <Bar dataKey="pagu" name="Anggaran" fill="#1D70F5" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar
                dataKey="realisasi"
                name="Realisasi"
                fill="#16A34A"
                radius={[0, 4, 4, 0]}
                barSize={10}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg max-h-72">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2 px-3">Nama Kegiatan</th>
                <th className="py-2 px-3 text-right whitespace-nowrap">Pagu</th>
                <th className="py-2 px-3 text-right whitespace-nowrap">Realisasi</th>
                <th className="py-2 px-3 text-right whitespace-nowrap">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((k) => {
                const belowTarget = k.pagu > 0 && k.persentaseRealisasi < targetPersen;
                return (
                  <tr key={k.key} className="hover:bg-slate-50">
                    <td className="py-2 px-3">
                      <div className="font-mono text-[10px] text-slate-500">{k.kegiatanKode}</div>
                      <div className="font-medium text-slate-900">{k.kegiatanNama}</div>
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatRupiah(k.pagu)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatRupiah(k.totalRealisasi)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                      <span className={belowTarget ? 'text-amber-700' : 'text-blue-700'}>
                        {formatPersen(k.persentaseRealisasi)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
