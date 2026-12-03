import Image from 'next/image';
import { initialSettings } from '@/lib/mockData';
import { ShieldCheck, Scissors } from 'lucide-react';

export function AboutSection({ settings = initialSettings }) {
  return (
    <section id="about" className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Visual Column */}
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-dark-700 shadow-xl">
              <Image
                src="/images/about-interior.jpg"
                alt="Studio Crown Barbershop Interior"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950/60 via-transparent to-transparent" />
            </div>
          </div>

          {/* Text Column */}
          <div className="space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
              Tentang Crown Barbershop
            </h2>

            <p className="text-sm text-gray-300 leading-relaxed">
              {settings?.about_p1 ||
                'Potong rambut presisi dengan alat steril dan suasana studio yang nyaman.'}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dark-750">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white uppercase">Alat Steril</h4>
                  <p className="text-[11px] text-gray-400">Sanitasi setiap sesi</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Scissors className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white uppercase">Konsultasi Gaya</h4>
                  <p className="text-[11px] text-gray-400">Sesuai bentuk wajah</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
