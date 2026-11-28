import React, { useMemo, useState } from 'react';
import { OFFICIAL_BAPPERIDA_PROGRAMS } from '../config/appConfig';
import { useSipanggar } from '../context/SipanggarContext';
import { EmptyDataBanner } from '../components/EmptyDataBanner';

export const MasterDataPage: React.FC = () => {
  const { displayedSnapshot } = useSipanggar();
  const [tab, setTab] = useState<'program' | 'kegiatan' | 'subkegiatan' | 'rekening' | 'sumber'>(
    'program'
  );

  const items = displayedSnapshot?.items ?? [];

  const uniqueKegiatan = useMemo(() => {
    const map = new Map<string, { kode: string; nama: string; program: string }>();
    for (const i of items) {
      map.set(`${i.kegiatanKode}::${i.kegiatanNama}`, {
        kode: i.kegiatanKode,
        nama: i.kegiatanNama,
        program: i.programNama,
      });
    }
    return Array.from(map.values());
  }, [items]);

  const uniqueSubkegiatan = useMemo(() => {
    const map = new Map<string, { kode: string; nama: string; kegiatan: string }>();
    for (const i of items) {
      map.set(`${i.subkegiatanKode}::${i.subkegiatanNama}`, {
        kode: i.subkegiatanKode,
        nama: i.subkegiatanNama,
        kegiatan: i.kegiatanNama,
      });
    }
    return Array.from(map.values());
  }, [items]);

  const uniqueRekening = useMemo(() => {
    const map = new Map<string, { kode: string; uraian: string }>();
    for (const i of items) {
      map.set(i.rekeningKode, { kode: i.rekeningKode, uraian: i.rekeningUraian });
    }
    return Array.from(map.values()).sort((a, b) => a.kode.localeCompare(b.kode));
  }, [items]);

  const uniqueSumber = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of items) {
      counts.set(i.sumberDana, (counts.get(i.sumberDana) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [items]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Master Data</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
          Referensi Program resmi BAPPERIDA Kabupaten Nagekeo dan daftar entitas terekstrak dari
          snapshot aktif
        </p>
      </div>

      <EmptyDataBanner />

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {[
            { id: 'program', label: 'Program Resmi (4)' },
            { id: 'kegiatan', label: `Kegiatan (${uniqueKegiatan.length})` },
            { id: 'subkegiatan', label: `Subkegiatan (${uniqueSubkegiatan.length})` },
            { id: 'rekening', label: `Kode Rekening (${uniqueRekening.length})` },
            { id: 'sumber', label: `Sumber Dana (${uniqueSumber.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'program' && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 w-12">No</th>
                  <th className="py-2.5 px-3">Nama Program Resmi BAPPERIDA Kabupaten Nagekeo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {OFFICIAL_BAPPERIDA_PROGRAMS.map((prog, idx) => (
                  <tr key={prog} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{prog}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'kegiatan' && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">Kode Kegiatan</th>
                  <th className="py-2.5 px-3">Nama Kegiatan</th>
                  <th className="py-2.5 px-3">Program Induk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniqueKegiatan.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      Belum ada data kegiatan aktif.
                    </td>
                  </tr>
                ) : (
                  uniqueKegiatan.map((k) => (
                    <tr key={`${k.kode}-${k.nama}`} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {k.kode}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{k.nama}</td>
                      <td className="py-2.5 px-3 text-slate-600">{k.program}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'subkegiatan' && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">Kode Subkegiatan</th>
                  <th className="py-2.5 px-3">Nama Subkegiatan</th>
                  <th className="py-2.5 px-3">Kegiatan Induk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniqueSubkegiatan.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500">
                      Belum ada data subkegiatan aktif.
                    </td>
                  </tr>
                ) : (
                  uniqueSubkegiatan.map((s) => (
                    <tr key={`${s.kode}-${s.nama}`} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {s.kode}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{s.nama}</td>
                      <td className="py-2.5 px-3 text-slate-600">{s.kegiatan}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'rekening' && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">Kode Rekening</th>
                  <th className="py-2.5 px-3">Uraian Rekening</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniqueRekening.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="py-6 text-center text-slate-500">
                      Belum ada data rekening aktif.
                    </td>
                  </tr>
                ) : (
                  uniqueRekening.map((r) => (
                    <tr key={r.kode} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {r.kode}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{r.uraian}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'sumber' && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Sumber Dana</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Jumlah Baris Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniqueSumber.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="py-6 text-center text-slate-500">
                      Belum ada sumber dana aktif.
                    </td>
                  </tr>
                ) : (
                  uniqueSumber.map(([sumber, count]) => (
                    <tr key={sumber} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{sumber}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{count}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
