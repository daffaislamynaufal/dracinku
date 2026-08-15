'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { History, Play, Trash2, ChevronLeft } from 'lucide-react';
import { PROVIDER_DISPLAY } from '@/lib/constants';

interface HistoryItem {
  source: string;
  id: string;
  title: string;
  cover: string;
  lastEpisode: number;
  updatedAt: number;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dracinku_history') || '[]');
      setHistory(saved);
    } catch {}
    setLoaded(true);
  }, []);

  const removeHistoryItem = (e: React.MouseEvent, item: HistoryItem) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const updated = history.filter((h) => !(h.source === item.source && h.id === item.id));
      localStorage.setItem('dracinku_history', JSON.stringify(updated));
      setHistory(updated);
    } catch {}
  };

  const clearAllHistory = () => {
    if (confirm('Apakah anda yakin ingin menghapus semua riwayat tontonan?')) {
      localStorage.removeItem('dracinku_history');
      setHistory([]);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <History className="w-6 h-6 text-brand-400" />
            <span>Riwayat Tontonan</span>
          </h1>
          <p className="text-xs text-gray-400">Daftar drama yang terakhir anda tonton</p>
        </div>

        {history.length > 0 && (
          <button
            onClick={clearAllHistory}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Riwayat</span>
          </button>
        )}
      </div>

      {!loaded ? (
        <div className="p-12 text-center text-gray-400 animate-pulse">Memuat riwayat...</div>
      ) : history.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-md mx-auto my-12">
          <History className="w-12 h-12 text-gray-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">Belum Ada Riwayat Tontonan</h3>
          <p className="text-xs text-gray-400">
            Drama yang anda tonton akan otomatis muncul di sini agar mudah dilanjutkan.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-600 to-amber-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 hover:scale-105 transition-transform"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Mulai Nonton Sekarang</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {history.map((item) => {
            const providerInfo = PROVIDER_DISPLAY[item.source] || { name: item.source, color: 'text-brand-400', bg: 'bg-brand-500/10' };
            return (
              <div
                key={`${item.source}:${item.id}`}
                className="group relative flex items-center gap-4 p-3 rounded-2xl glass-panel border border-white/10 hover:border-brand-500/40 transition-all card-glow"
              >
                <div className="relative w-20 h-28 rounded-xl overflow-hidden bg-darkcard flex-shrink-0">
                  <img src={item.cover || '/placeholder.png'} alt={item.title} className="w-full h-full object-cover" />
                  <span className={`absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${providerInfo.bg} ${providerInfo.color}`}>
                    {providerInfo.name}
                  </span>
                </div>

                <div className="flex-1 space-y-2 min-w-0">
                  <h3 className="text-sm font-bold text-white truncate group-hover:text-brand-400 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30 text-xs font-bold">
                      Terakhir: Ep {item.lastEpisode}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/watch/${item.source}/${item.id}/${item.lastEpisode}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-all shadow"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Lanjutkan</span>
                    </Link>

                    <button
                      onClick={(e) => removeHistoryItem(e, item)}
                      className="p-1.5 rounded-full bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                      title="Hapus dari Riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
