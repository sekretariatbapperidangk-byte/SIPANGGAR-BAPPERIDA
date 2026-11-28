import React from 'react';
import { Banknote, CheckCircle2, Coins, Percent } from 'lucide-react';
import { formatPersen, formatRupiah } from '../services/calculationService';

interface KpiCardsProps {
  totalPagu: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  persentaseRealisasi: number;
  periodeLabel?: string;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  totalPagu,
  totalRealisasi,
  sisaAnggaran,
  persentaseRealisasi,
  periodeLabel,
}) => {
  const cards = [
    {
      title: 'Total Pagu Anggaran',
      value: formatRupiah(totalPagu),
      subtitle: 'Akumulasi pagu rincian aktif',
      icon: Banknote,
      iconBg: 'bg-blue-50 text-blue-700',
      valueColor: 'text-slate-900',
    },
    {
      title: 'Total Realisasi SPJ',
      value: formatRupiah(totalRealisasi),
      subtitle: periodeLabel ? `Kumulatif ${periodeLabel}` : 'Jumlah realisasi SPJ valid',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-700',
      valueColor: 'text-emerald-700',
    },
    {
      title: 'Sisa Anggaran',
      value: formatRupiah(sisaAnggaran),
      subtitle: 'Pagu dikurangi Total Realisasi',
      icon: Coins,
      iconBg: 'bg-amber-50 text-amber-700',
      valueColor: sisaAnggaran < 0 ? 'text-red-700' : 'text-slate-900',
    },
    {
      title: 'Persentase Realisasi',
      value: formatPersen(persentaseRealisasi),
      subtitle: 'Rasio realisasi terhadap pagu',
      icon: Percent,
      iconBg: 'bg-slate-100 text-slate-800',
      valueColor: 'text-blue-700',
    },
  ];

  return (
    <section
      aria-label="Ringkasan Anggaran dan Realisasi"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">{card.title}</span>
              <div className={`p-2 rounded-lg shrink-0 ${card.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div
                className={`font-display text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
              >
                {card.value}
              </div>
              <p className="mt-1 text-xs text-slate-500">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
};
