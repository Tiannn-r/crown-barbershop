import { Loader2 } from 'lucide-react';

export default function RootLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-dark-700 border-t-gold-500 animate-spin" />
      </div>
      <p className="text-sm font-medium text-gray-400 tracking-wide animate-pulse">
        Memuat data Crown Barbershop...
      </p>
    </div>
  );
}
