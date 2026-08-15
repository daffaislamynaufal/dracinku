import React from 'react';
import Link from 'next/link';
import { PlayCircle, Heart, ShieldCheck, Sparkles, Tv } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-background/90 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          {/* Col 1: Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center shadow-lg shadow-brand-600/30">
                <PlayCircle className="w-5 h-5 text-white fill-white/20" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                DRACIN<span className="gradient-text-red">KU</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              Platform streaming Short Drama (Dracin) China terlengkap dan tercepat. Nonton DramaBox, ReelShort, ShortMax, NetShort & provider terkenal lainnya tanpa kendala.
            </p>
            <div className="flex items-center gap-2 text-xs text-brand-400 font-semibold bg-brand-500/10 border border-brand-500/20 px-3 py-1.5 rounded-full w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full HD Multi-Server & Fast Stream</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Navigasi Utama</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-brand-400 transition-colors">Halaman Utaman</Link>
              </li>
              <li>
                <Link href="/bookmarks" className="hover:text-brand-400 transition-colors">Daftar Bookmark</Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-brand-400 transition-colors">Riwayat Tontonan</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Provider Partners */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Provider Didukung</h3>
            <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-amber-400">DramaBox</span>
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-rose-400">ReelShort</span>
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-purple-400">ShortMax</span>
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-red-400">NetShort</span>
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-emerald-400">GoodShort</span>
              <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-cyan-400">DramaWave</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Dracinku. Hak Cipta Dilindungi.</p>
          <p className="flex items-center gap-1">
            Dibuat dengan <Heart className="w-3.5 h-3.5 text-brand-500 fill-brand-500" /> untuk pecinta Dracin Indonesia.
          </p>
        </div>
      </div>
    </footer>
  );
}
