import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Calendar } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative min-h-[88vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
      {/* Background Hero Image with Dark Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-model.jpg"
          alt="Crown Barbershop"
          fill
          className="object-cover object-center opacity-25 filter brightness-75 scale-105 transition-transform duration-1000"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-950/60 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col lg:flex-row items-center gap-12">
        {/* Left Column */}
        <div className="flex-1 space-y-6">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] font-display">
            Precision Haircuts & <br />
            <span className="text-gold-400">Luxury Grooming.</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-300 max-w-xl">
            Potong rambut presisi, higienis, dan nyaman.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
            <Link href="/booking" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto gap-2 shadow-glow-sm">
                <Calendar className="w-4 h-4" />
                <span>Booking</span>
              </Button>
            </Link>
            <a href="#services" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <span>Layanan</span>
              </Button>
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-dark-750/70 max-w-lg">
            <div>
              <div className="text-lg sm:text-xl font-bold text-gold-400">4.9 / 5.0</div>
              <p className="text-xs text-gray-400 mt-0.5">Rating</p>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-white">6+ Tahun</div>
              <p className="text-xs text-gray-400 mt-0.5">Pengalaman</p>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-white">15.000+</div>
              <p className="text-xs text-gray-400 mt-0.5">Pelanggan</p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="hidden lg:block w-96 relative">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-gold-500/20 shadow-2xl group">
            <Image
              src="/images/gallery-fade.jpg"
              alt="Textured Skin Fade"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl glass-panel">
              <h4 className="text-white font-bold text-sm">Textured Skin Fade</h4>
              <p className="text-xs text-gray-300 mt-0.5">Wahyu Pratama</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
