import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
      <div className="p-4 rounded-full bg-dark-800 border border-dark-700 text-gold-400 mb-5">
        <Compass className="w-10 h-10" />
      </div>
      <h1 className="text-4xl font-extrabold text-white mb-2">404</h1>
      <h2 className="text-lg font-semibold text-gray-200 mb-6">Halaman Tidak Ditemukan</h2>
      <Link href="/">
        <Button variant="primary">Ke Beranda</Button>
      </Link>
    </div>
  );
}
