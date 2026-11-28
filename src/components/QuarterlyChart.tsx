import React from 'react';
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
import { Info } from 'lucide-react';
import { QuarterlySummary } from '../types/sipanggar';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface QuarterlyChartProps {
  summaries: QuarterlySummary[];
  tahunAnggaran: number;
}

export const QuarterlyChart: React.FC<QuarterlyChartProps> = ({
  summaries,
  tahunAnggaran,
}) => {
  const chartData = summaries.map((q) => ({
    name: q.label,
    rentang: q.rentangBulan,
    pagu: q.pagu,
    realisasiMurni: q.realisasiTriwulan ?? 0,
    kumulatif: q.realisasiKumulatif ?? 0,
    hasQuarterlyValue: q.realisasiTriwulan !== null,
    isComplete: q.isComplete,
    keterangan: q.keterangan,
  }));

  const incompleteCount = summaries.filter((q) => q.realisasiTriwulan === null).length;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Realisasi Anggaran per Triwulan ({tahunAnggaran})
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Perbandingan Pagu Anggaran dengan Realisasi Murni Triwulan (bukan penjumlahan angka kumulatif)
          </p>
        </div>
      </div>

      {incompleteCount > 0 && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2 text-xs text-slate-700">
          <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <span>
            Sebagian triwulan belum memiliki data historis penutup periode yang lengkap. Sistem
            menghitung realisasi triwulan dari selisih kumulatif antarperiode agar tidak terjadi
            penghitungan ganda.
          </span>
        </div>
      )}

      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 12, left: 10, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#475569' }}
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
              labelFormatter={(label) => {
                const found = chartData.find((d) => d.name === label);
                return found ? `${found.name} (${found.rentang})` : String(label);
              }}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar
              dataKey="pagu"
              name="Pagu Anggaran"
              fill="#1E3A5F"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <Bar
              dataKey="realisasiMurni"
              name="Realisasi Murni Triwulan"
              fill="#16A34A"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <Bar
              dataKey="kumulatif"
              name="Realisasi Kumulatif s.d. Periode"
              fill="#2563EB"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
        {summaries.map((q) => (
          <div key={q.triwulan} className="text-xs">
            <div className="flex items-center justify-between gap-2 font-semibold text-slate-800">
              <span>{q.label}</span>
              <span className="text-[11px] font-normal text-slate-500">{q.rentangBulan}</span>
            </div>
            {q.realisasiTriwulan !== null ? (
              <>
                <div className="mt-1 font-mono font-semibold text-emerald-700 tabular-nums">
                  {formatRupiah(q.realisasiTriwulan)}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  Porsi Triwulan: {formatPersen(q.persentaseTriwulan ?? 0)}
                </div>
              </>
            ) : (
              <div className="mt-1 text-[11px] font-medium text-amber-700">
                Data triwulan belum lengkap
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
