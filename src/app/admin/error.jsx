'use client';

import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';

export default function AdminError({ error, reset }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto">
      <div className="p-3.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-white mb-2">Gagal Memuat Data Admin</h3>
      <p className="text-xs text-gray-400 mb-6">
        {error?.message || 'Terjadi kesalahan sistem di modul admin panel.'}
      </p>
      <Button variant="primary" onClick={() => reset()}>
        Muat Ulang
      </Button>
    </div>
  );
}
