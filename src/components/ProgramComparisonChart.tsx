import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { ProgramAggregate } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface ProgramComparisonChartProps {
  programs: ProgramAggregate[];
  tahunAnggaran: number;
}

export const ProgramComparisonChart: React.FC<ProgramComparisonChartProps> = ({
  programs,
  tahunAnggaran,
}) => {
  const chartData = programs.map((p, index) => ({
    label: `Program ${index + 1}`,
    kode: p.programKode,
    fullName: p.programNama,
    pagu: p.pagu,
    realisasi: p.totalRealisasi,
    persenLabel: formatPersen(p.persentaseRealisasi, 1),
  }));

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Pagu &amp; Realisasi Anggaran per Program ({tahunAnggaran})
            </h3>
            <p className="text-[11px] text-slate-500">
              Perbandingan pagu dan realisasi SPJ pada 4 program resmi BAPPERIDA
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 h-64 w-full">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500">
            Belum ada data program untuk ditampilkan.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 12, left: 6, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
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
                width={52}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatRupiah(Number(value ?? 0)),
                  String(name ?? ''),
                ]}
                labelFormatter={(lbl) => {
                  const found = chartData.find((d) => d.label === lbl);
                  return found ? `${found.kode} — ${found.fullName}` : String(lbl);
                }}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  maxWidth: '340px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
              <Bar
                dataKey="pagu"
                name="Anggaran"
                fill="#1D70F5"
                radius={[5, 5, 0, 0]}
                barSize={28}
              />
              <Bar
                dataKey="realisasi"
                name="Realisasi"
                fill="#16A34A"
                radius={[5, 5, 0, 0]}
                barSize={28}
              >
                <LabelList
                  dataKey="persenLabel"
                  position="top"
                  style={{ fontSize: '10px', fontWeight: 700, fill: '#0F172A' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {programs.map((p, idx) => (
          <div key={p.programNama} className="text-[11px] text-slate-600 leading-snug">
            <span className="font-bold text-slate-800">Program {idx + 1}:</span> {p.programNama}
          </div>
        ))}
      </div>
    </section>
  );
};
