'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Play, Flame, Sparkles, Filter, ChevronLeft, ChevronRight, Layers, Search, Bookmark, Check } from 'lucide-react';
import { PROVIDER_DISPLAY } from '@/lib/constants';

interface DramaItem {
  id: string;
  title: string;
  cover: string;
  totalEpisodes: number;
}

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentSource = searchParams.get('source') || 'dramabox';
  const currentCategory = searchParams.get('type') || 'trending';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('q') || '';

  const [dramas, setDramas] = useState<DramaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dracinku_bookmarks') || '[]');
      setBookmarkedIds(saved.map((item: any) => `${item.source}:${item.id}`));
    } catch {}
  }, []);

  const toggleBookmark = (e: React.MouseEvent, item: DramaItem) => {
    e.preventDefault();
    e.stopPropagation();
    const key = `${currentSource}:${item.id}`;
    try {
      let saved = JSON.parse(localStorage.getItem('dracinku_bookmarks') || '[]');
      const exists = saved.some((b: any) => b.source === currentSource && b.id === item.id);
      if (exists) {
        saved = saved.filter((b: any) => !(b.source === currentSource && b.id === item.id));
      } else {
        saved.unshift({
          source: currentSource,
          id: item.id,
          title: item.title,
          cover: item.cover,
          totalEpisodes: item.totalEpisodes,
          addedAt: Date.now()
        });
      }
      localStorage.setItem('dracinku_bookmarks', JSON.stringify(saved));
      setBookmarkedIds(saved.map((b: any) => `${b.source}:${b.id}`));
    } catch {}
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        let url = `/api/dracin?source=${encodeURIComponent(currentSource)}&type=${encodeURIComponent(currentCategory)}&page=${currentPage}`;
        if (searchQuery) {
          url = `/api/dracin?source=${encodeURIComponent(currentSource)}&type=search&q=${encodeURIComponent(searchQuery)}`;
        }

        const res = await fetch(url);
        if (!res.ok) throw new Error('Gagal mengambil data drama');
        const data = await res.json();
        
        if (data.error) throw new Error(data.error);

        setDramas(data.items || []);
        setHasMore(!!data.hasMore);
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentSource, currentCategory, currentPage, searchQuery]);

  const updateFilter = (newSource?: string, newCat?: string, newPage?: number) => {
    const params = new URLSearchParams();
    params.set('source', newSource || currentSource);
    params.set('type', newCat || currentCategory);
    params.set('page', String(newPage || 1));
    if (searchQuery && !newSource && !newCat) {
      params.set('q', searchQuery);
    }
    router.push(`/?${params.toString()}`);
  };

  const providers = Object.keys(PROVIDER_DISPLAY);
  const categories = [
    { id: 'trending', name: 'Populer Trending', icon: Flame },
    { id: 'foryou', name: 'Rekomendasi', icon: Sparkles },
    { id: 'hotrank', name: 'Peringkat Atas', icon: Layers },
  ];

  const featuredDrama = dramas.length > 0 ? dramas[0] : null;
  const currentProviderInfo = PROVIDER_DISPLAY[currentSource] || { name: currentSource, color: 'text-brand-400', bg: 'bg-brand-500/10' };

  return (
    <div className="space-y-10">
      
      {/* Hero Banner Section (when not searching) */}
      {!searchQuery && featuredDrama && !loading && (
        <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-6 md:p-10 bg-gradient-to-r from-darkcard via-background to-brand-900/20">
          <div className="absolute -right-20 -top-20 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Featured Poster */}
            <div className="md:col-span-4 lg:col-span-3 flex justify-center">
              <Link href={`/detail/${currentSource}/${featuredDrama.id}`} className="group relative rounded-2xl overflow-hidden shadow-2xl border border-white/15 card-glow max-w-[220px] sm:max-w-[260px] w-full">
                <img
                  src={featuredDrama.cover || '/placeholder.png'}
                  alt={featuredDrama.title}
                  className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80" />
                <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-md ${currentProviderInfo.bg} ${currentProviderInfo.color} border`}>
                  {currentProviderInfo.name}
                </span>
              </Link>
            </div>

            {/* Featured Info */}
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-400">
                <Flame className="w-4 h-4 fill-brand-400" />
                <span>Drama Unggulan Minggu Ini</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                {featuredDrama.title}
              </h1>
              <p className="text-gray-400 text-sm md:text-base max-w-2xl line-clamp-3 leading-relaxed">
                Tonton episode terlengkap dari {featuredDrama.title} di platform {currentProviderInfo.name}. Kualitas HD jernih tanpa iklan gangguan.
              </p>
              
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/watch/${currentSource}/${featuredDrama.id}/1`}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-600 to-amber-500 text-white font-bold shadow-lg shadow-brand-600/30 hover:scale-105 transition-transform"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Mulai Nonton Ep 1</span>
                </Link>
                <Link
                  href={`/detail/${currentSource}/${featuredDrama.id}`}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-md transition-colors"
                >
                  <span>Detail & Episode List</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Provider Selector Pills */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-300">
            <Filter className="w-4 h-4 text-brand-400" />
            <span>Pilih Provider Platform</span>
          </div>
          <span className="text-xs text-gray-500">12 Provider Didukung</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {providers.map((pKey) => {
            const pInfo = PROVIDER_DISPLAY[pKey];
            const isSelected = currentSource === pKey;
            return (
              <button
                key={pKey}
                onClick={() => updateFilter(pKey, currentCategory, 1)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-500 shadow-md shadow-brand-600/30 scale-105'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{pInfo.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Header or Category Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        {searchQuery ? (
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-brand-400" />
              <span>Hasil Pencarian: &quot;{searchQuery}&quot;</span>
            </h2>
            <p className="text-xs text-gray-400">Menampilkan hasil dari provider {currentProviderInfo.name}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = currentCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => updateFilter(currentSource, cat.id, 1)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600/30 to-amber-500/20 text-white border border-brand-500/50'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : ''}`} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {searchQuery && (
          <button
            onClick={() => router.push('/')}
            className="text-xs text-brand-400 hover:underline font-semibold"
          >
            Bersihkan Pencarian
          </button>
        )}
      </div>

      {/* Drama Grid Section */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="w-full h-64 sm:h-72 bg-white/5 rounded-2xl" />
              <div className="h-4 bg-white/10 rounded w-3/4" />
              <div className="h-3 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass-panel p-10 rounded-2xl text-center space-y-4 max-w-md mx-auto">
          <p className="text-red-400 font-semibold">{error}</p>
          <button
            onClick={() => updateFilter()}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl"
          >
            Coba Lagi
          </button>
        </div>
      ) : dramas.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
          <p className="text-gray-400">Tidak ada drama ditemukan untuk kriteria ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {dramas.map((drama) => {
            const isBookmarked = bookmarkedIds.includes(`${currentSource}:${drama.id}`);
            return (
              <Link
                key={drama.id}
                href={`/detail/${currentSource}/${drama.id}`}
                className="group relative flex flex-col space-y-2 card-glow rounded-2xl"
              >
                {/* Poster Container */}
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-darkcard border border-white/10">
                  <img
                    src={drama.cover || '/placeholder.png'}
                    alt={drama.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/50 transform scale-75 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Top Badges */}
                  <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md ${currentProviderInfo.bg} ${currentProviderInfo.color} border`}>
                    {currentProviderInfo.name}
                  </span>

                  <button
                    onClick={(e) => toggleBookmark(e, drama)}
                    className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-colors ${
                      isBookmarked
                        ? 'bg-brand-600 text-white'
                        : 'bg-black/40 text-gray-300 hover:text-white hover:bg-black/60'
                    }`}
                    title={isBookmarked ? 'Hapus Bookmark' : 'Simpan Bookmark'}
                  >
                    {isBookmarked ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  </button>

                  {/* Episode Count Badge */}
                  {drama.totalEpisodes > 0 && (
                    <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 text-amber-300 backdrop-blur-md border border-white/10">
                      {drama.totalEpisodes} Ep
                    </span>
                  )}
                </div>

                {/* Title & Info */}
                <div className="px-1 space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-brand-400 transition-colors line-clamp-2 leading-snug">
                    {drama.title}
                  </h3>
                  <p className="text-[11px] text-gray-400 flex items-center justify-between">
                    <span>Sub Indo</span>
                    <span className="text-brand-400">Gratis</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {!searchQuery && !loading && dramas.length > 0 && (
        <div className="flex items-center justify-center gap-4 pt-6">
          <button
            disabled={currentPage <= 1}
            onClick={() => updateFilter(currentSource, currentCategory, currentPage - 1)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs disabled:opacity-30 disabled:pointer-events-none transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <span className="text-xs font-bold text-gray-400 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            Halaman {currentPage}
          </span>

          <button
            disabled={!hasMore && dramas.length < 18}
            onClick={() => updateFilter(currentSource, currentCategory, currentPage + 1)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs disabled:opacity-30 disabled:pointer-events-none transition-all"
          >
            <span>Selanjutnya</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="p-12 text-center text-gray-400 animate-pulse">Memuat Dracinku...</div>
    }>
      <HomeContent />
    </Suspense>
  );
}
