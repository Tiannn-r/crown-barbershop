'use client';

import { useState, useEffect } from 'react';
import { initialBookings } from '@/lib/mockData';
import { updateBookingStatusAction } from '@/actions/bookingActions';
import { createClient } from '@/lib/supabase/client';
import { formatIDR } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormField';
import { Table } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Search, Calendar } from 'lucide-react';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState(initialBookings);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadingActionId, setLoadingActionId] = useState(null);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('bookings')
          .select(
            `
            id,
            tanggal,
            jam,
            catatan,
            status,
            user:profiles(nama, no_hp),
            barber:barbers(nama),
            service:services(nama, harga)
          `
          )
          .order('tanggal', { ascending: false });

        if (!error && data && data.length > 0) {
          const mapped = data.map((b) => ({
            id: b.id,
            nama_user: b.user?.nama || 'Pelanggan',
            no_hp_user: b.user?.no_hp || '-',
            nama_barber: b.barber?.nama || 'Barber',
            nama_service: b.service?.nama || 'Layanan',
            harga_service: b.service?.harga || 0,
            tanggal: b.tanggal,
            jam: b.jam,
            status: b.status,
            catatan: b.catatan,
          }));
          setBookings(mapped);
        }
      } catch {
        // Fallback to initial seeds
      }
    }
    fetchBookings();
  }, []);

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      b.nama_user?.toLowerCase().includes(q) ||
      b.nama_barber?.toLowerCase().includes(q) ||
      b.nama_service?.toLowerCase().includes(q) ||
      String(b.id).includes(q);
    return matchStatus && matchSearch;
  });

  const handleUpdateStatus = async (id, newStatus) => {
    setLoadingActionId(id);
    try {
      const res = await updateBookingStatusAction({ bookingId: id, status: newStatus });
      setLoadingActionId(null);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
      }
    } catch {
      setLoadingActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
        Manajemen Reservasi
      </h1>

      {/* Filter and Search Bar */}
      <Card className="p-4 border-dark-750">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Cari nama, barber, layanan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-xs"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'pending', label: 'Pending' },
              { key: 'accepted', label: 'Diterima' },
              { key: 'completed', label: 'Selesai' },
              { key: 'canceled', label: 'Batal' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  statusFilter === tab.key
                    ? 'bg-gold-500 text-dark-950 font-bold shadow-sm'
                    : 'bg-dark-800 text-gray-300 hover:bg-dark-750 border border-dark-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Bookings DataTable */}
      <Card className="border-dark-750 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Tidak Ada Booking"
            description="Data reservasi tidak ditemukan."
          />
        ) : (
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>ID & Pelanggan</Table.HeaderCell>
                <Table.HeaderCell>Layanan</Table.HeaderCell>
                <Table.HeaderCell>Barber</Table.HeaderCell>
                <Table.HeaderCell>Jadwal Pangkas</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell className="text-right">Aksi Status</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {filtered.map((b) => (
                <Table.Row key={b.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-gray-500 font-bold">
                        #{b.id}
                      </span>
                      <span className="font-semibold text-white">{b.nama_user}</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      Tel: {b.no_hp_user}
                    </div>
                    {b.catatan && (
                      <p className="text-[11px] text-gray-400 italic max-w-xs truncate mt-0.5">
                        &ldquo;{b.catatan}&rdquo;
                      </p>
                    )}
                  </Table.Cell>

                  <Table.Cell>
                    <div className="text-gray-200 font-medium">{b.nama_service}</div>
                    <div className="text-[11px] text-gold-400 font-semibold">
                      {formatIDR(b.harga_service)}
                    </div>
                  </Table.Cell>

                  <Table.Cell className="text-gray-300">{b.nama_barber}</Table.Cell>

                  <Table.Cell>
                    <div className="text-xs font-medium text-white">{b.tanggal}</div>
                    <div className="text-[11px] text-gold-500/90 font-semibold">
                      Pukul {b.jam} WIB
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <Badge variant={b.status}>{b.status}</Badge>
                  </Table.Cell>

                  <Table.Cell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === 'pending' && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            isLoading={loadingActionId === b.id}
                            className="h-7 text-xs bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30"
                            onClick={() => handleUpdateStatus(b.id, 'accepted')}
                          >
                            Terima
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            isLoading={loadingActionId === b.id}
                            className="h-7 text-xs bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border-rose-500/30"
                            onClick={() => handleUpdateStatus(b.id, 'canceled')}
                          >
                            Tolak
                          </Button>
                        </>
                      )}
                      {b.status === 'accepted' && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            isLoading={loadingActionId === b.id}
                            className="h-7 text-xs text-blue-400 hover:bg-blue-500/10 border-blue-500/30"
                            onClick={() => handleUpdateStatus(b.id, 'completed')}
                          >
                            Selesai
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            isLoading={loadingActionId === b.id}
                            className="h-7 text-xs text-rose-400 hover:bg-rose-500/10"
                            onClick={() => handleUpdateStatus(b.id, 'canceled')}
                          >
                            Batal
                          </Button>
                        </>
                      )}
                      {b.status === 'completed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          isLoading={loadingActionId === b.id}
                          className="h-7 text-xs text-gray-500 hover:text-rose-400"
                          onClick={() => handleUpdateStatus(b.id, 'canceled')}
                        >
                          Batalkan
                        </Button>
                      )}
                      {b.status === 'canceled' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={loadingActionId === b.id}
                          className="h-7 text-xs text-gold-400 hover:bg-gold-500/10 border-gold-500/30"
                          onClick={() => handleUpdateStatus(b.id, 'accepted')}
                        >
                          Aktifkan
                        </Button>
                      )}
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </Card>
    </div>
  );
}
