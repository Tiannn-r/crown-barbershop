import Link from 'next/link';
import Image from 'next/image';
import { initialBarbers } from '@/lib/mockData';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { InstagramIcon } from '@/components/ui/Icons';
import { Star, Calendar } from 'lucide-react';

export function BarbersSection({ barbers = initialBarbers }) {
  return (
    <section id="barbers" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Master Barber
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {barbers.map((barber) => (
            <Card
              key={barber.id}
              className="flex flex-col justify-between overflow-hidden border-dark-700/80 hover:border-gold-500/40 transition-all hover:-translate-y-1 group"
            >
              <div>
                <div className="relative h-64 w-full bg-dark-800 overflow-hidden">
                  <Image
                    src={barber.foto_url || '/images/barber-wahyu.jpg'}
                    alt={barber.nama}
                    fill
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent opacity-95" />

                  {/* Rating pill */}
                  <div className="absolute top-3 right-3">
                    <Badge variant="gold" className="gap-1 shadow-md">
                      <Star className="w-3 h-3 text-gold-400 fill-gold-400" />
                      <span>{barber.rating}</span>
                    </Badge>
                  </div>

                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-lg font-bold text-white leading-tight">
                      {barber.nama}
                    </h3>
                    {barber.instagram && (
                      <span className="text-xs text-gold-400 font-medium flex items-center gap-1 mt-0.5">
                        <InstagramIcon className="w-3 h-3" />
                        {barber.instagram}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-xs text-gold-400 font-medium">
                    {barber.keahlian}
                  </p>
                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
                    {barber.deskripsi}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Link href={`/booking?barberId=${barber.id}`} className="block">
                  <Button variant="secondary" size="sm" className="w-full justify-center gap-2 group-hover:bg-gold-500 group-hover:text-dark-950 transition-colors">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Pilih Barber</span>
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
