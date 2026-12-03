'use client';

import Link from 'next/link';
import { Menu, ExternalLink, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function AdminTopbar({ title = 'Dashboard', onOpenMobile }) {
  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-md border-b border-dark-750 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-800 focus-ring"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Sesi Aktif</span>
        </div>

        <Link href="/" target="_blank">
          <Button variant="secondary" size="sm" className="gap-1.5">
            <ExternalLink className="w-3.5 h-3.5 text-gold-400" />
            <span className="hidden sm:inline">Lihat Website</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
