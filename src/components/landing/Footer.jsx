import Link from 'next/link';
import Image from 'next/image';
import { initialSettings } from '@/lib/mockData';
import { InstagramIcon, FacebookIcon } from '@/components/ui/Icons';
import { MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export function Footer({ settings = initialSettings }) {
  const currentSettings = settings || initialSettings;

  return (
    <footer className="bg-dark-900 border-t border-dark-750/80 pt-16 pb-12 text-gray-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                <Image src="/images/logo.svg" alt="Crown Logo" width={32} height={32} className="w-full h-full object-contain" />
              </div>
              <span className="text-lg font-bold text-white tracking-wider uppercase font-display">
                CROWN <span className="text-gold-400">BARBER</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              {currentSettings.tagline || 'Look Sharp. Feel Royal.'}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-dark-800 text-gray-400 hover:text-gold-400 hover:bg-dark-750 transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-dark-800 text-gray-400 hover:text-gold-400 hover:bg-dark-750 transition-colors"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#about" className="hover:text-gold-400 transition-colors">
                  Tentang
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-gold-400 transition-colors">
                  Layanan
                </a>
              </li>
              <li>
                <a href="#barbers" className="hover:text-gold-400 transition-colors">
                  Barber
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-gold-400 transition-colors">
                  Galeri
                </a>
              </li>
              <li>
                <Link href="/booking" className="text-gold-400 hover:underline">
                  Booking
                </Link>
              </li>
            </ul>
          </div>

          {/* Jam Operasional */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Jam Operasional
            </h4>
            <ul className="space-y-1.5 text-xs text-gray-400">
              <li className="flex justify-between py-1 border-b border-dark-800">
                <span>Senin – Kamis</span>
                <span className="text-gray-200">
                  {currentSettings.jam_senin || '10:00 – 20:00'}
                </span>
              </li>
              <li className="flex justify-between py-1 border-b border-dark-800">
                <span>Jum&apos;at</span>
                <span className="text-rose-400 font-medium">Libur</span>
              </li>
              <li className="flex justify-between py-1 border-b border-dark-800">
                <span>Sabtu</span>
                <span className="text-gray-200">
                  {currentSettings.jam_sabtu || '12:00 – 22:00'}
                </span>
              </li>
              <li className="flex justify-between py-1">
                <span>Minggu</span>
                <span className="text-gray-200">
                  {currentSettings.jam_minggu || '08:00 – 21:00'}
                </span>
              </li>
            </ul>
          </div>

          {/* Kontak & Lokasi */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Studio & Kontak
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {currentSettings.alamat?.split('\n')[0] || 'Jl. Melati Indah No. 27, Kota Seruni 45123'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{currentSettings.telepon || '(021) 8890 1122'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{currentSettings.email || 'info@crownbarber.com'}</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gold-400 text-[11px] transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-dark-800 flex items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Crown Barbershop</p>
        </div>
      </div>
    </footer>
  );
}
