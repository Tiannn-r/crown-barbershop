'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { initialBookings, initialBarbers } from '@/lib/mockData';
import { updateBookingStatusAction } from '@/actions/bookingActions';
import { createClient } from '@/lib/supabase/client';
import { formatIDR, formatShortDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table } from '@/components/ui/DataTable';
import {
  Calendar,
  Clock,
  Users,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState(initialBookings);
  const [barbers, setBarbers] = useState(initialBarbers);
  const [loadingActionId, setLoadingActionId] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const supabase = createClient();
        const [{ data: bData }, { data: barbData }] = await Promise.all([
          supabase
            .from('bookings')
            .select(
              `
              id,
              tanggal,
              jam,
              status,
              created_at,
              user:profiles(nama, no_hp),
              barber:barbers(nama),
              service:services(nama, harga)
            `
            )
            .order('tanggal', { ascending: false })
            .limit(10),
          supabase.from('barbers').select('*'),
        ]);

        if (bData && bData.length > 0) {
          const mapped = bData.map((b) => ({
            id: b.id,
            nama_user: b.user?.nama || 'Pelanggan',
            no_hp_user: b.user?.no_hp || '-',
            nama_barber: b.barber?.nama || 'Barber',
            nama_service: b.service?.nama || 'Layanan',
            harga_service: b.service?.harga || 0,
            tanggal: b.tanggal,
            jam: b.jam,
            status: b.status,
          }));
          setBookings(mapped);
        }

        if (barbData && barbData.length > 0) {
          setBarbers(barbData);
        }
      } catch {
        // Fallback to initial seeds
      }
    }
    loadData();
  }, []);

  // Computed Metrics
  const activeBarbersCount = barbers.filter((b) => b.status === 'aktif').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const totalRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + (b.harga_service || 0), 0);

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

  const statCards = [
    {
      title: 'Total Booking',
      value: String(bookings.length),
      icon: Calendar,
      color: 'text-gold-400 bg-gold-500/10 border-gold-500/30',
    },
    {
      title: 'Pending',
      value: String(pendingCount),
      icon: Clock,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    },
    {
      title: 'Barber Aktif',
      value: String(activeBarbersCount),
      icon: Users,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    },
    {
      title: 'Omset Selesai',
      value: formatIDR(totalRevenue || 185000),
      icon: TrendingUp,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
        Dashboard
      </h1>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-5 border-dark-750">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {stat.title}
                </span>
                <div className={`p-2 rounded-lg border ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-white tracking-tight">
                {stat.value}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Bookings Quick Table */}
      <Card className="border-dark-750">
        <Card.Header className="flex flex-row items-center justify-between py-4">
          <Card.Title className="text-base">Reservasi Terbaru</Card.Title>
          <Link href="/admin/bookings">
            <Button variant="ghost" size="sm" className="gap-1 text-gold-400 hover:text-gold-300">
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card.Header>

        <Card.Content className="p-0">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>Pelanggan</Table.HeaderCell>
                <Table.HeaderCell>Layanan</Table.HeaderCell>
                <Table.HeaderCell>Barber</Table.HeaderCell>
                <Table.HeaderCell>Jadwal</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell className="text-right">Aksi Cepat</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {bookings.slice(0, 5).map((b) => (
                <Table.Row key={b.id}>
                  <Table.Cell>
                    <div className="font-semibold text-white">{b.nama_user}</div>
                    <div className="text-[11px] text-gray-500">{b.no_hp_user}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-gray-200">{b.nama_service}</div>
                    <div className="text-[11px] text-gold-400">{formatIDR(b.harga_service)}</div>
                  </Table.Cell>
                  <Table.Cell className="text-gray-300">{b.nama_barber}</Table.Cell>
                  <Table.Cell>
                    <div className="text-white text-xs">{formatShortDate(b.tanggal)}</div>
                    <div className="text-[11px] text-gray-400">Pukul {b.jam} WIB</div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant={b.status}>{b.status}</Badge>
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    {b.status === 'pending' && (
                      <div className="flex items-center justify-end gap-1.5">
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
                      </div>
                    )}
                    {b.status === 'accepted' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={loadingActionId === b.id}
                        className="h-7 text-xs text-blue-400 hover:bg-blue-500/10 border-blue-500/30"
                        onClick={() => handleUpdateStatus(b.id, 'completed')}
                      >
                        Selesaikan
                      </Button>
                    )}
                    {b.status === 'completed' && (
                      <span className="text-[11px] text-gray-500 italic">Selesai</span>
                    )}
                    {b.status === 'canceled' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-gray-400 hover:text-white"
                        onClick={() => handleUpdateStatus(b.id, 'accepted')}
                      >
                        Aktifkan
                      </Button>
                    )}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Card.Content>
      </Card>
    </div>
  );
}
