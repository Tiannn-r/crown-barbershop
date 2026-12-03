import { initialSettings } from '@/lib/mockData';
import { Card } from '@/components/ui/Card';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export function LocationSection({ settings = initialSettings }) {
  const currentSettings = settings || initialSettings;

  const schedule = [
    { day: 'Senin', hours: currentSettings.jam_senin || '10.00 - 20.00' },
    { day: 'Selasa', hours: currentSettings.jam_selasa || '11.00 - 21.00' },
    { day: 'Rabu', hours: currentSettings.jam_rabu || '09.00 - 20.00' },
    { day: 'Kamis', hours: currentSettings.jam_kamis || '09.00 - 20.00' },
    { day: "Jum'at", hours: currentSettings.jam_jumat || 'Libur', isClosed: true },
    { day: 'Sabtu', hours: currentSettings.jam_sabtu || '12.00 - 22.00' },
    { day: 'Minggu', hours: currentSettings.jam_minggu || '08.00 - 21.00' },
  ];

  return (
    <section id="location" className="py-20 bg-dark-900/40 border-t border-dark-750/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Lokasi & Jam Buka
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card Jam Operasional */}
          <Card className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-dark-750">
                <div className="p-2.5 rounded-lg bg-gold-500/10 text-gold-400">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">Jam Operasional</h3>
              </div>

              <div className="divide-y divide-dark-750/70 text-sm">
                {schedule.map((item) => (
                  <div key={item.day} className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-gray-300">{item.day}</span>
                    <span
                      className={`font-semibold ${
                        item.isClosed ? 'text-rose-400' : 'text-gray-100'
                      }`}
                    >
                      {item.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Card Alamat & Kontak */}
          <Card className="p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-dark-750">
                <div className="p-2.5 rounded-lg bg-gold-500/10 text-gold-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">Crown Barbershop</h3>
              </div>

              <div className="space-y-4 text-sm text-gray-300">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Alamat
                  </span>
                  <p className="leading-relaxed whitespace-pre-line text-gray-200">
                    {currentSettings.alamat}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                      Telepon
                    </span>
                    <p className="text-white font-semibold flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-gold-400" />
                      {currentSettings.telepon}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                      Email
                    </span>
                    <p className="text-white font-semibold flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-gold-400" />
                      {currentSettings.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-dark-750">
              <a
                href="https://maps.google.com"
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-dark-800 hover:bg-dark-750 border border-dark-700 text-xs font-semibold text-gray-200 hover:text-gold-400 transition-colors"
              >
                <MapPin className="w-4 h-4 text-gold-400" />
                <span>Buka Maps</span>
              </a>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
