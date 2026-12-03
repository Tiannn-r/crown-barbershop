'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { initialBookings } from '@/lib/mockData';
import { cancelBookingAction } from '@/actions/bookingActions';
import { createClient } from '@/lib/supabase/client';
import { formatIDR, formatDateIndo } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Calendar, Scissors, User, Clock, Plus, XCircle, AlertCircle } from 'lucide-react';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState(initialBookings);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelingBooking, setCancelingBooking] = useState(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch current user bookings live from Supabase
  useEffect(() => {
    async function loadBookings() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data, error } = await supabase
            .from('bookings')
            .select(
              `
              id,
              tanggal,
              jam,
              catatan,
              status,
              created_at,
              barber:barbers (id, nama),
              service:services (id, nama, harga, durasi)
            `
            )
            .eq('user_id', user.id)
            .order('tanggal', { ascending: false });

          if (!error && data && data.length > 0) {
            const formatted = data.map((b) => ({
              id: b.id,
              nama_service: b.service?.nama || 'Layanan',
              harga_service: b.service?.harga || 0,
              nama_barber: b.barber?.nama || 'Barber',
              tanggal: b.tanggal,
              jam: b.jam,
              status: b.status,
              catatan: b.catatan,
            }));
            setBookings(formatted);
          }
        }
      } catch (err) {
        // Fallback to initial seed
      }
    }
    loadBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'all') return true;
    return b.status === statusFilter;
  });

  const handleConfirmCancel = async (id) => {
    setIsCanceling(true);
    setErrorMsg('');

    try {
      const result = await cancelBookingAction({ bookingId: id });
      setIsCanceling(false);

      if (!result.success) {
        setErrorMsg(result.message || 'Gagal membatalkan booking.');
        return;
      }

      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'canceled' } : b))
      );
      setCancelingBooking(null);
      router.refresh();
    } catch (err) {
      setIsCanceling(false);
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    }
  };

  return (
    <div className="w-full py-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
          Riwayat Booking
        </h1>

        <Link href="/booking">
          <Button variant="primary" size="sm" className="gap-1.5 shadow-glow-sm">
            <Plus className="w-4 h-4" />
            <span>Booking Baru</span>
          </Button>
        </Link>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Filter Status Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-thin">
        {[
          { key: 'all', label: 'Semua Status' },
          { key: 'pending', label: 'Menunggu' },
          { key: 'accepted', label: 'Dikonfirmasi' },
          { key: 'completed', label: 'Selesai' },
          { key: 'canceled', label: 'Dibatalkan' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              statusFilter === tab.key
                ? 'bg-gold-500 text-dark-950 font-bold shadow-sm'
                : 'bg-dark-850 hover:bg-dark-800 text-gray-300 border border-dark-750'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List or Empty State */}
      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Belum Ada Reservasi"
          description="Belum ada jadwal pada filter ini."
          action={
            <Link href="/booking">
              <Button variant="primary" size="sm">
                Booking
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <Card
              key={booking.id}
              className="p-5 border-dark-750 hover:border-dark-600 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 font-mono">
                    ID #{booking.id}
                  </span>
                  <Badge variant={booking.status}>
                    {booking.status === 'pending'
                      ? 'Menunggu Konfirmasi'
                      : booking.status === 'accepted'
                      ? 'Telah Dikonfirmasi'
                      : booking.status === 'completed'
                      ? 'Selesai'
                      : 'Dibatalkan'}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-white font-bold text-base">
                  <Scissors className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>{booking.nama_service}</span>
                  <span className="text-sm font-semibold text-gold-400 ml-1">
                    · {formatIDR(booking.harga_service)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gray-500" />
                    <span>Barber: {booking.nama_barber}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    <span>{formatDateIndo(booking.tanggal)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                    <span>Pukul {booking.jam} WIB</span>
                  </div>
                </div>

                {booking.catatan && (
                  <p className="text-xs text-gray-400 italic pt-1">
                    &ldquo;{booking.catatan}&rdquo;
                  </p>
                )}
              </div>

              {/* Action for pending bookings */}
              <div className="shrink-0 pt-2 sm:pt-0">
                {booking.status === 'pending' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 gap-1.5"
                    onClick={() => setCancelingBooking(booking)}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Batalkan</span>
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Confirmation Modal Cancel Booking */}
      <Modal isOpen={!!cancelingBooking} onClose={() => setCancelingBooking(null)}>
        <Modal.Header>
          <Modal.Title>Batalkan Reservasi?</Modal.Title>
          <Modal.Description>
            Slot jadwal akan dibuka kembali.
          </Modal.Description>
        </Modal.Header>
        <Modal.Body>
          <p className="text-xs text-gray-300 leading-relaxed">
            Batalkan booking <strong className="text-white">#{cancelingBooking?.id}</strong> (
            {cancelingBooking?.nama_service}, {cancelingBooking?.tanggal})?
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setCancelingBooking(null)}>
            Kembali
          </Button>
          <Button
            variant="danger"
            isLoading={isCanceling}
            onClick={() => handleConfirmCancel(cancelingBooking?.id)}
          >
            Ya, Batalkan
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
