import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative bg-dark-950">
      {/* Background Accent Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] bg-gold-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Header Logo */}
      <div className="mb-8 text-center z-10">
        <Link href="/" className="inline-flex flex-col items-center group">
          <div className="w-14 h-14 mb-3 transition-transform group-hover:scale-105 shrink-0 flex items-center justify-center">
            <Image
              src="/images/logo.svg"
              alt="Crown Barbershop Logo"
              width={56}
              height={56}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <span className="text-xl font-bold tracking-widest text-white uppercase font-display">
            CROWN <span className="text-gold-400">BARBER</span>
          </span>
        </Link>
      </div>

      {/* Main Form Container */}
      <div className="w-full max-w-md z-10">{children}</div>

      {/* Footer Return Link */}
      <div className="mt-8 text-center z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-gold-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Beranda
        </Link>
      </div>
    </div>
  );
}
