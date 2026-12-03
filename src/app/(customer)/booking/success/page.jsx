'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle, Calendar, Scissors, User, Clock, ArrowRight } from 'lucide-react';
import { formatIDR, formatDateIndo } from '@/lib/utils';

export default function BookingSuccessPage() {
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const data = sessionStorage.getItem('crown_last_booking');
      if (data) {
        try {
          setReceipt(JSON.parse(data));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  return (
    <div className="max-w-md mx-auto w-full py-8 text-center animate-fade-in">
      {/* Success Animated Icon */}
      <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-6 shadow-glow-sm">
        <CheckCircle className="w-12 h-12" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display mb-2">
        Booking Terkirim
      </h1>
      <p className="text-xs sm:text-sm text-gray-400 mb-8 max-w-sm mx-auto">
        Jadwal tercatat dan menunggu konfirmasi barber.
      </p>

      {/* Booking Receipt Summary Card */}
      <Card className="text-left p-6 mb-8 border-gold-500/30 shadow-card">
        <div className="flex items-center justify-between pb-4 border-b border-dark-750 mb-4">
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
            Tanda Terima Booking
          </span>
          <Badge variant="pending">Menunggu Konfirmasi</Badge>
        </div>

        <div className="space-y-3.5 text-xs text-gray-300">
          <div className="flex items-start gap-2.5">
            <Scissors className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-gray-400 block text-[11px]">Layanan Pilihan:</span>
              <strong className="text-white text-sm">
                {receipt?.service || 'Cukur + Cuci + Pijat'}
              </strong>
              {receipt?.servicePrice && (
                <span className="text-gold-400 font-semibold ml-2">
                  ({formatIDR(receipt.servicePrice)})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <User className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-gray-400 block text-[11px]">Master Barber:</span>
              <strong className="text-white">{receipt?.barber || 'Wahyu Pratama'}</strong>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-gray-400 block text-[11px]">Tanggal & Jam:</span>
              <strong className="text-white">
                {formatDateIndo(receipt?.date || '2026-11-17')} · Pukul{' '}
                {receipt?.time || '10:00'} WIB
              </strong>
            </div>
          </div>

          {receipt?.notes && (
            <div className="pt-2 border-t border-dark-750">
              <span className="text-gray-400 block text-[11px] mb-0.5">Catatan Khusus:</span>
              <p className="text-gray-300 italic">{receipt.notes}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href="/my-bookings" className="w-full sm:w-auto">
          <Button variant="primary" className="w-full sm:w-auto gap-2">
            <span>Riwayat Booking</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/booking" className="w-full sm:w-auto">
          <Button variant="secondary" className="w-full sm:w-auto">
            Booking Lagi
          </Button>
        </Link>
      </div>
    </div>
  );
}
