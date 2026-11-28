import React from 'react';
import { PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ProgramAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface ProgramChartProps {
  programs: ProgramAggregate[];
  totalPersentase: number;
}

const PROGRAM_COLORS = ['#1D70F5', '#16A34A', '#F59E0B', '#7C3AED', '#0284C7'];

export const ProgramChart: React.FC<ProgramChartProps> = ({
  programs,
  totalPersentase,
}) => {
  const chartData = programs.map((p, index) => ({
    kode: p.programKode,
    fullName: p.programNama,
    pagu: p.pagu,
    realisasi: p.totalRealisasi,
    sisa: p.sisaAnggaran,
    persentase: p.persentaseRealisasi,
    color: PROGRAM_COLORS[index % PROGRAM_COLORS.length],
  }));

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
          <PieChartIcon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Realisasi per Program
          </h3>
          <p className="text-[11px] text-slate-500">
            Persentase serapan masing-masing program resmi BAPPERIDA
          </p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-slate-500">
          Belum ada data program untuk ditampilkan.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="realisasi"
                  nameKey="fullName"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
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
                    maxWidth: '300px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                {formatPersen(totalPersentase)}
              </span>
              <span className="text-[11px] font-medium text-slate-500">Total Realisasi</span>
            </div>
          </div>

          <div className="md:col-span-7 space-y-3">
            {chartData.map((item) => (
              <div
                key={`${item.kode}-${item.fullName}`}
                className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-xs shrink-0 mt-1"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 leading-snug">
                      {item.fullName}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {formatRupiah(item.realisasi)} / {formatRupiah(item.pagu)}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums shrink-0">
                  {formatPersen(item.persentase)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
