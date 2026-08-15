'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Play, Bookmark, Check, ChevronLeft, Tv, Eye, List, Sparkles } from 'lucide-react';
import { PROVIDER_DISPLAY } from '@/lib/constants';

interface Episode {
  episodeNumber: number;
  number: number;
  title: string;
}

interface DetailData {
  id: string;
  title: string;
  cover: string;
  totalEpisodes: number;
  description: string;
  synopsis: string;
  viewCount?: number;
  episodes: Episode[];
}

export default function DetailPage() {
  const params = useParams();
  const source = (params.source as string) || 'dramabox';
  const id = (params.id as string) || '';

  const [detail, setDetail] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const providerInfo = PROVIDER_DISPLAY[source] || { name: source, color: 'text-brand-400', bg: 'bg-brand-500/10' };

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dracinku_bookmarks') || '[]');
      const exists = saved.some((b: any) => b.source === source && b.id === id);
      setIsBookmarked(exists);
    } catch {}
  }, [source, id]);

  const toggleBookmark = () => {
    if (!detail) return;
    try {
      let saved = JSON.parse(localStorage.getItem('dracinku_bookmarks') || '[]');
      const exists = saved.some((b: any) => b.source === source && b.id === id);
      if (exists) {
        saved = saved.filter((b: any) => !(b.source === source && b.id === id));
        setIsBookmarked(false);
      } else {
        saved.unshift({
          source,
          id,
          title: detail.title,
          cover: detail.cover,
          totalEpisodes: detail.totalEpisodes,
          addedAt: Date.now()
        });
        setIsBookmarked(true);
      }
      localStorage.setItem('dracinku_bookmarks', JSON.stringify(saved));
    } catch {}
  };

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/dracin?source=${encodeURIComponent(source)}&type=detail&id=${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error('Gagal memuat detail drama');
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        setDetail(data);
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan');
      } finally {
        setLoading(false);
      }
    }
    if (id) loadDetail();
  }, [source, id]);

  if (loading) {
    return (
      <div className="py-12 space-y-8 animate-pulse">
        <div className="h-8 bg-white/5 rounded-xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 h-96 bg-white/5 rounded-3xl" />
          <div className="md:col-span-8 space-y-4">
            <div className="h-10 bg-white/10 rounded-xl w-3/4" />
            <div className="h-4 bg-white/5 rounded w-1/2" />
            <div className="h-24 bg-white/5 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="py-16 text-center space-y-4 glass-panel rounded-3xl max-w-md mx-auto my-12">
        <p className="text-red-400 font-semibold">{error || 'Drama tidak ditemukan'}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-full"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Utama</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-bold transition-all w-fit"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Kembali ke Jelajah</span>
      </Link>

      {/* Detail Header Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-6 md:p-10 bg-gradient-to-r from-darkcard via-background to-brand-900/10">
        
        {/* Backdrop Blurred Poster Background */}
        <div className="absolute inset-0 opacity-15 blur-3xl pointer-events-none">
          <img src={detail.cover} alt="" className="w-full h-full object-cover" />
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Poster Image */}
          <div className="md:col-span-4 lg:col-span-3 flex justify-center">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 card-glow max-w-[240px] w-full">
              <img
                src={detail.cover || '/placeholder.png'}
                alt={detail.title}
                className="w-full h-80 sm:h-96 object-cover"
              />
              <span className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md ${providerInfo.bg} ${providerInfo.color} border`}>
                {providerInfo.name}
              </span>
            </div>
          </div>

          {/* Info Details */}
          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30">
                Short Drama
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 text-gray-300 border border-white/10">
                Sub Indo
              </span>
              {detail.viewCount ? (
                <span className="px-3 py-1 rounded-full bg-white/5 text-amber-400 border border-white/10 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{detail.viewCount.toLocaleString()} x Ditonton</span>
                </span>
              ) : null}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              {detail.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-gray-400 font-semibold">
              <div className="flex items-center gap-1.5 text-amber-400">
                <Tv className="w-4 h-4" />
                <span>Total {detail.totalEpisodes || detail.episodes.length} Episode</span>
              </div>
            </div>

            {/* Synopsis */}
            {detail.description || detail.synopsis ? (
              <div className="space-y-1 bg-white/5 p-4 rounded-2xl border border-white/5">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sinopsis</h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {detail.description || detail.synopsis}
                </p>
              </div>
            ) : null}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              {detail.episodes.length > 0 && (
                <Link
                  href={`/watch/${source}/${id}/1`}
                  className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-brand-600 to-amber-500 text-white font-bold shadow-lg shadow-brand-600/30 hover:scale-105 transition-transform"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Nonton Episode 1</span>
                </Link>
              )}

              <button
                onClick={toggleBookmark}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-full font-semibold transition-all border ${
                  isBookmarked
                    ? 'bg-brand-600/30 border-brand-500 text-white'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                }`}
              >
                {isBookmarked ? <Check className="w-5 h-5 text-brand-400" /> : <Bookmark className="w-5 h-5" />}
                <span>{isBookmarked ? 'Tersimpan di Bookmark' : 'Tambah ke Bookmark'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Episode List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <List className="w-5 h-5 text-brand-400" />
            <span>Pilih Episode ({detail.episodes.length})</span>
          </h2>
          <span className="text-xs text-gray-400">Klik episode untuk memutar</span>
        </div>

        {detail.episodes.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center text-gray-400 text-sm">
            Daftar episode belum tersedia.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
            {detail.episodes.map((ep) => (
              <Link
                key={ep.episodeNumber}
                href={`/watch/${source}/${id}/${ep.episodeNumber}`}
                className="group flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-brand-600 hover:border-brand-500 text-white font-bold text-sm transition-all hover:scale-105 shadow-sm"
              >
                <span className="text-[10px] text-gray-400 group-hover:text-white/80 uppercase">EP</span>
                <span className="text-base">{ep.episodeNumber}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
