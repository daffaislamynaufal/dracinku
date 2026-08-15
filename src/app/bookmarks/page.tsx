'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Play, Trash2, ChevronLeft } from 'lucide-react';
import { PROVIDER_DISPLAY } from '@/lib/constants';

interface BookmarkItem {
  source: string;
  id: string;
  title: string;
  cover: string;
  totalEpisodes: number;
  addedAt: number;
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dracinku_bookmarks') || '[]');
      setBookmarks(saved);
    } catch {}
    setLoaded(true);
  }, []);

  const removeBookmark = (e: React.MouseEvent, item: BookmarkItem) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const updated = bookmarks.filter((b) => !(b.source === item.source && b.id === item.id));
      localStorage.setItem('dracinku_bookmarks', JSON.stringify(updated));
      setBookmarks(updated);
    } catch {}
  };

  const clearAllBookmarks = () => {
    if (confirm('Apakah anda yakin ingin menghapus semua bookmark?')) {
      localStorage.removeItem('dracinku_bookmarks');
      setBookmarks([]);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-brand-400 fill-brand-400/20" />
            <span>Drama Tersimpan (Bookmark)</span>
          </h1>
          <p className="text-xs text-gray-400">Koleksi drama pilihan yang anda simpan</p>
        </div>

        {bookmarks.length > 0 && (
          <button
            onClick={clearAllBookmarks}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus Semua</span>
          </button>
        )}
      </div>

      {!loaded ? (
        <div className="p-12 text-center text-gray-400 animate-pulse">Memuat bookmark...</div>
      ) : bookmarks.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-md mx-auto my-12">
          <Bookmark className="w-12 h-12 text-gray-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">Belum Ada Drama Tersimpan</h3>
          <p className="text-xs text-gray-400">
            Jelajahi berbagai short drama menarik dan tekan ikon bookmark untuk menyimpannya di sini.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-600 to-amber-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 hover:scale-105 transition-transform"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Mulai Jelajah</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {bookmarks.map((drama) => {
            const providerInfo = PROVIDER_DISPLAY[drama.source] || { name: drama.source, color: 'text-brand-400', bg: 'bg-brand-500/10' };
            return (
              <Link
                key={`${drama.source}:${drama.id}`}
                href={`/detail/${drama.source}/${drama.id}`}
                className="group relative flex flex-col space-y-2 card-glow rounded-2xl"
              >
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-darkcard border border-white/10">
                  <img
                    src={drama.cover || '/placeholder.png'}
                    alt={drama.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/50 transform scale-75 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>

                  <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md ${providerInfo.bg} ${providerInfo.color} border`}>
                    {providerInfo.name}
                  </span>

                  <button
                    onClick={(e) => removeBookmark(e, drama)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors shadow"
                    title="Hapus dari Bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="px-1 space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-brand-400 transition-colors line-clamp-2 leading-snug">
                    {drama.title}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
