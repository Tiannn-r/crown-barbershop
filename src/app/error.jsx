'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';

export default function RootError({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
      <div className="p-4 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 mb-5">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Terjadi Kendala Sistem</h2>
      <p className="text-sm text-gray-400 mb-6 leading-relaxed">
        {error?.message || 'Maaf, terjadi kesalahan saat memuat halaman. Silakan coba kembali.'}
      </p>
      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={() => (window.location.href = '/')}>
          Kembali ke Beranda
        </Button>
        <Button variant="primary" onClick={() => reset()}>
          Coba Lagi
        </Button>
      </div>
    </div>
  );
}
