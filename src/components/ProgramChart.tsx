import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProgramAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface ProgramChartProps {
  programs: ProgramAggregate[];
}

const PROGRAM_COLORS = ['#1D4ED8', '#16A34A', '#D97706', '#0F2744', '#0284C7'];

export const ProgramChart: React.FC<ProgramChartProps> = ({ programs }) => {
  const [chartType, setChartType] = useState<'bar' | 'donut'>('bar');

  const chartData = programs.map((p, index) => ({
    kode: p.programKode,
    fullName: p.programNama,
    shortLabel: `Program ${index + 1}`,
    pagu: p.pagu,
    realisasi: p.totalRealisasi,
    sisa: p.sisaAnggaran,
    persentase: Number(p.persentaseRealisasi.toFixed(2)),
    color: PROGRAM_COLORS[index % PROGRAM_COLORS.length],
  }));

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Realisasi per Program Resmi BAPPERIDA
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Nama program diambil langsung sesuai kertas kerja pengesahan keuangan Excel
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              chartType === 'bar'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Grafik Batang
          </button>
          <button
            type="button"
            onClick={() => setChartType('donut')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              chartType === 'donut'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Grafik Donat
          </button>
        </div>
      </div>

      <div className="mt-4 h-64 w-full">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500">
            Belum ada data program untuk ditampilkan.
          </div>
        ) : chartType === 'bar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="kode"
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val: number) =>
                  val >= 1_000_000_000
                    ? `${(val / 1_000_000_000).toFixed(1)}M`
                    : val >= 1_000_000
                    ? `${Math.round(val / 1_000_000)}Jt`
                    : `${val}`
                }
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatRupiah(Number(value ?? 0)),
                  String(name ?? ''),
                ]}
                labelFormatter={(kode) => {
                  const item = chartData.find((d) => d.kode === kode);
                  return item ? `${item.kode} — ${item.fullName}` : String(kode);
                }}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  maxWidth: '340px',
                }}
              />
              <Bar dataKey="pagu" name="Pagu Anggaran" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="realisasi" name="Realisasi SPJ" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="realisasi"
                nameKey="fullName"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={96}
                paddingAngle={2}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.kode + entry.fullName} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: unknown) => formatRupiah(Number(value ?? 0))}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  maxWidth: '340px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-3">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 font-semibold">
              <th className="py-2 pr-3">Nama Program</th>
              <th className="py-2 px-2 text-right whitespace-nowrap">Pagu</th>
              <th className="py-2 px-2 text-right whitespace-nowrap">Realisasi</th>
              <th className="py-2 px-2 text-right whitespace-nowrap">Sisa</th>
              <th className="py-2 pl-2 text-right whitespace-nowrap">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {programs.map((p, idx) => (
              <tr key={`${p.programKode}-${p.programNama}`} className="hover:bg-slate-50/80">
                <td className="py-2.5 pr-3">
                  <div className="flex items-start gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0 mt-1"
                      style={{ backgroundColor: PROGRAM_COLORS[idx % PROGRAM_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-medium text-slate-900 leading-snug">
                        {p.programNama}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {p.programKode} · {p.jumlahKegiatan} Kegiatan · {p.jumlahSubkegiatan} Subkegiatan
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-2.5 px-2 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                  {formatRupiah(p.pagu)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                  {formatRupiah(p.totalRealisasi)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                  {formatRupiah(p.sisaAnggaran)}
                </td>
                <td className="py-2.5 pl-2 text-right font-mono font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                  {formatPersen(p.persentaseRealisasi)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
