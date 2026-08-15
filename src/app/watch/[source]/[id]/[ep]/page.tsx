'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Play, List, Tv, ShieldAlert, RotateCcw, Info, Check, AutoPlay } from 'lucide-react';
import Hls from 'hls.js';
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
  episodes: Episode[];
}

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();

  const source = (params.source as string) || 'dramabox';
  const id = (params.id as string) || '';
  const currentEp = parseInt((params.ep as string) || '1', 10);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [detail, setDetail] = useState<DetailData | null>(null);
  const [loadingStream, setLoadingStream] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoNext, setAutoNext] = useState(true);

  const providerInfo = PROVIDER_DISPLAY[source] || { name: source, color: 'text-brand-400', bg: 'bg-brand-500/10' };

  // 1. Fetch Drama Detail
  useEffect(() => {
    async function fetchDetail() {
      setLoadingDetail(true);
      try {
        const res = await fetch(`/api/dracin?source=${encodeURIComponent(source)}&type=detail&id=${encodeURIComponent(id)}`);
        if (res.ok) {
          const data = await res.json();
          if (!data.error) {
            setDetail(data);

            // Save to Watch History
            try {
              let history = JSON.parse(localStorage.getItem('dracinku_history') || '[]');
              history = history.filter((h: any) => !(h.source === source && h.id === id));
              history.unshift({
                source,
                id,
                title: data.title,
                cover: data.cover,
                lastEpisode: currentEp,
                updatedAt: Date.now()
              });
              localStorage.setItem('dracinku_history', JSON.stringify(history.slice(0, 50)));
            } catch {}
          }
        }
      } catch (err) {
        console.error('Failed to fetch detail:', err);
      } finally {
        setLoadingDetail(false);
      }
    }
    if (id) fetchDetail();
  }, [source, id, currentEp]);

  // 2. Fetch Episode Stream
  useEffect(() => {
    async function fetchStream() {
      setLoadingStream(true);
      setError(null);
      setStreamUrl(null);
      try {
        const res = await fetch(`/api/dracin?source=${encodeURIComponent(source)}&type=episode&id=${encodeURIComponent(id)}&ep=${currentEp}`);
        if (!res.ok) throw new Error('Gagal memuat video stream');
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        if (!data.videoUrl) throw new Error('URL Video tidak ditemukan');

        setStreamUrl(data.videoUrl);
      } catch (err: any) {
        setError(err.message || 'Gagal memutar video');
      } finally {
        setLoadingStream(false);
      }
    }
    if (id && currentEp) fetchStream();
  }, [source, id, currentEp]);

  // 3. Initialize HLS Player
  useEffect(() => {
    if (!streamUrl || !videoRef.current) return;

    const video = videoRef.current;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hlsRef.current = hls;
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [streamUrl]);

  // Auto next handler
  const handleVideoEnded = () => {
    if (autoNext && detail && currentEp < detail.episodes.length) {
      router.push(`/watch/${source}/${id}/${currentEp + 1}`);
    }
  };

  const hasPrev = currentEp > 1;
  const hasNext = detail ? currentEp < detail.episodes.length : true;

  return (
    <div className="space-y-8">
      
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link
          href={`/detail/${source}/${id}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-bold transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Detail Drama</span>
        </Link>

        {detail && (
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${providerInfo.bg} ${providerInfo.color} border`}>
              {providerInfo.name}
            </span>
            <span className="text-sm font-bold text-white line-clamp-1">
              {detail.title} — <span className="text-brand-400">Episode {currentEp}</span>
            </span>
          </div>
        )}
      </div>

      {/* Main Video & Sidebar Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Video Player Column */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl">
            {loadingStream ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-darkcard text-gray-400">
                <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-semibold">Memuat Stream Episode {currentEp}...</p>
              </div>
            ) : error ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 space-y-3 bg-darkcard text-center">
                <ShieldAlert className="w-10 h-10 text-red-500" />
                <p className="text-sm text-red-400 font-semibold">{error}</p>
                <button
                  onClick={() => router.refresh()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-full"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Muat Ulang Video</span>
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                controls
                controlsList="nodownload"
                playsInline
                onEnded={handleVideoEnded}
                className="w-full h-full object-contain bg-black"
              />
            )}
          </div>

          {/* Player Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel border border-white/10">
            <div className="flex items-center gap-2">
              <Link
                href={`/watch/${source}/${id}/${currentEp - 1}`}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                  hasPrev
                    ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
                    : 'bg-white/5 border-white/5 text-gray-600 pointer-events-none'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Ep</span>
              </Link>

              <Link
                href={`/watch/${source}/${id}/${currentEp + 1}`}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                  hasNext
                    ? 'bg-brand-600 border-brand-500 text-white hover:bg-brand-700 shadow-md shadow-brand-600/30'
                    : 'bg-white/5 border-white/5 text-gray-600 pointer-events-none'
                }`}
              >
                <span>Next Ep</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoNext}
                  onChange={(e) => setAutoNext(e.target.checked)}
                  className="rounded accent-brand-500 w-4 h-4"
                />
                <span>Auto Next Episode</span>
              </label>
            </div>
          </div>

          {/* Drama Synopsis / Meta */}
          {detail && (
            <div className="p-6 rounded-2xl glass-panel border border-white/10 space-y-3">
              <h2 className="text-lg font-bold text-white">{detail.title}</h2>
              {detail.description && (
                <p className="text-sm text-gray-300 leading-relaxed">{detail.description}</p>
              )}
            </div>
          )}
        </div>

        {/* Episode Sidebar Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-3xl glass-panel border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <List className="w-5 h-5 text-brand-400" />
                <span>Daftar Episode</span>
              </h3>
              {detail && (
                <span className="text-xs font-bold text-amber-400">
                  {detail.episodes.length} Ep
                </span>
              )}
            </div>

            {loadingDetail ? (
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-10 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : detail && detail.episodes ? (
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2 max-h-[500px] overflow-y-auto pr-1">
                {detail.episodes.map((ep) => {
                  const isActive = ep.episodeNumber === currentEp;
                  return (
                    <Link
                      key={ep.episodeNumber}
                      href={`/watch/${source}/${id}/${ep.episodeNumber}`}
                      className={`flex items-center justify-center p-2.5 rounded-xl text-xs font-bold transition-all border ${
                        isActive
                          ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-600/30 scale-105'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>EP {ep.episodeNumber}</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-400">Gagal memuat episode list.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
