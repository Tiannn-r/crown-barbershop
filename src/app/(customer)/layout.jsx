import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, User } from 'lucide-react';

export default function CustomerLayout({ children }) {
  return (
    <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col">
      {/* Header Bar */}
      <header className="border-b border-dark-750/80 bg-dark-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-gold-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 shrink-0 flex items-center justify-center">
              <Image src="/images/logo.svg" alt="Crown Logo" width={28} height={28} className="w-full h-full object-contain" />
            </div>
            <span className="font-extrabold text-sm tracking-wider text-white uppercase font-display">
              CROWN <span className="text-gold-400">BARBER</span>
            </span>
          </Link>

          <Link
            href="/my-bookings"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-gold-400 p-1.5 rounded-lg hover:bg-dark-800 transition-colors"
          >
            <User className="w-4 h-4 text-gold-400" />
            <span className="hidden sm:inline">Pesanan</span>
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center">
        {children}
      </main>

      <footer className="py-6 border-t border-dark-800 text-center text-xs text-gray-500">
        Crown Barbershop
      </footer>
    </div>
  );
}
