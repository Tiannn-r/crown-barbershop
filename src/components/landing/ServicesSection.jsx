'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { initialServices } from '@/lib/mockData';
import { formatIDR } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Clock, ArrowRight } from 'lucide-react';

export function ServicesSection({ services = initialServices }) {
  const [activeCategory, setActiveCategory] = useState('Semua');

  const dynamicCategories = Array.from(
    new Set(services.map((s) => s.kategori).filter(Boolean))
  );
  const categories = [
    'Semua',
    ...(dynamicCategories.length > 0 ? dynamicCategories : ['Dewasa', 'Anak-anak']),
  ];

  const filteredServices =
    activeCategory === 'Semua'
      ? services
      : services.filter((s) => s.kategori === activeCategory);

  return (
    <section id="services" className="py-20 bg-dark-900/50 border-t border-dark-750/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Daftar Layanan
          </h2>

          {/* Category Tabs */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-gold-500 text-dark-950 font-bold shadow-sm'
                    : 'bg-dark-800 text-gray-300 hover:bg-dark-750 hover:text-white border border-dark-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <Card
              key={service.id}
              className="flex flex-col justify-between overflow-hidden border-dark-700 hover:border-gold-500/40 transition-all hover:-translate-y-1 group"
            >
              <div>
                {/* Service Photo / Thumbnail */}
                <div className="relative h-44 w-full bg-dark-800 overflow-hidden">
                  <Image
                    src={service.foto_url || '/images/service-cut.jpg'}
                    alt={service.nama}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent opacity-90" />

                  <div className="absolute bottom-3 left-4">
                    <Badge variant="default" className="text-[11px] bg-dark-900/80 backdrop-blur-md">
                      {service.kategori}
                    </Badge>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-base font-bold text-white group-hover:text-gold-300 transition-colors">
                      {service.nama}
                    </h3>
                    <span className="text-base font-extrabold text-gold-400 shrink-0">
                      {formatIDR(service.harga)}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4">
                    {service.deskripsi}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-gold-500/80" />
                    <span>± {service.durasi} menit</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Link href={`/booking?serviceId=${service.id}`} className="block">
                  <Button variant="secondary" size="sm" className="w-full justify-between group-hover:border-gold-500/50">
                    <span>Pilih Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
