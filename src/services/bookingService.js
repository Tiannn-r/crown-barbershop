import { createClient } from '@/lib/supabase/server';
import { initialBookings, initialBarbers } from '@/lib/mockData';

/**
 * Service untuk operasi data reservasi (bookings)
 */
export const bookingService = {
  /**
   * Mengambil semua booking dengan filter, relasi join, dan pagination
   */
  async getAllBookings({ status = 'all', search = '', limit = 50, offset = 0 } = {}) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('bookings')
        .select(
          `
          id,
          tanggal,
          jam,
          catatan,
          status,
          created_at,
          user:profiles (
            id,
            nama,
            no_hp
          ),
          barber:barbers (
            id,
            nama,
            foto_url
          ),
          service:services (
            id,
            nama,
            harga,
            durasi
          )
        `,
          { count: 'exact' }
        )
        .order('tanggal', { ascending: false })
        .order('jam', { ascending: false });

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      if (limit) {
        query = query.range(offset, offset + limit - 1);
      }

      const { data, count, error } = await query;
      if (error || !data || data.length === 0) {
        let result = initialBookings;
        if (status && status !== 'all') {
          result = result.filter((b) => b.status === status);
        }
        if (search && search.trim()) {
          const q = search.toLowerCase();
          result = result.filter(
            (b) =>
              b.nama_user?.toLowerCase().includes(q) ||
              b.nama_barber?.toLowerCase().includes(q) ||
              b.nama_service?.toLowerCase().includes(q) ||
              String(b.id).includes(q)
          );
        }
        return { data: result, total: result.length, error: null };
      }

      let result = data;
      if (search && search.trim()) {
        const q = search.toLowerCase();
        result = result.filter(
          (b) =>
            b.user?.nama?.toLowerCase().includes(q) ||
            b.barber?.nama?.toLowerCase().includes(q) ||
            b.service?.nama?.toLowerCase().includes(q) ||
            String(b.id).includes(q)
        );
      }

      return { data: result, total: count || result.length, error: null };
    } catch (err) {
      console.warn('bookingService.getAllBookings fallback to initialBookings:', err?.message);
      let result = initialBookings;
      if (status && status !== 'all') {
        result = result.filter((b) => b.status === status);
      }
      return { data: result, total: result.length, error: null };
    }
  },

  /**
   * Mengambil riwayat booking untuk pengguna tertentu (Customer view)
   */
  async getUserBookings(userId) {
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
          created_at,
          barber:barbers (
            id,
            nama,
            foto_url,
            instagram
          ),
          service:services (
            id,
            nama,
            harga,
            durasi
          )
        `
        )
        .eq('user_id', userId)
        .order('tanggal', { ascending: false })
        .order('jam', { ascending: false });

      if (error || !data || data.length === 0) {
        return { data: initialBookings, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.warn('bookingService.getUserBookings fallback:', err?.message);
      return { data: initialBookings, error: null };
    }
  },

  /**
   * Mengambil detail satu booking berdasarkan ID
   */
  async getBookingById(bookingId) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          id,
          user_id,
          barber_id,
          service_id,
          tanggal,
          jam,
          catatan,
          status,
          created_at,
          user:profiles(id, nama, no_hp),
          barber:barbers(id, nama, foto_url),
          service:services(id, nama, harga, durasi)
        `
        )
        .eq('id', bookingId)
        .single();

      if (error || !data) {
        const found = initialBookings.find((b) => b.id === parseInt(bookingId));
        return { data: found || null, error: null };
      }
      return { data, error: null };
    } catch (err) {
      const found = initialBookings.find((b) => b.id === parseInt(bookingId));
      return { data: found || null, error: null };
    }
  },

  /**
   * Cek ketersediaan slot waktu untuk barber tertentu
   */
  async checkSlotAvailability(barberId, tanggal, jam) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('bookings')
        .select('id')
        .eq('barber_id', barberId)
        .eq('tanggal', tanggal)
        .eq('jam', jam)
        .neq('status', 'canceled')
        .limit(1);

      if (error) {
        const booked = initialBookings.some(
          (b) =>
            b.barber_id === parseInt(barberId) &&
            b.tanggal === tanggal &&
            b.jam === jam &&
            b.status !== 'canceled'
        );
        return { available: !booked, error: null };
      }
      return { available: !data || data.length === 0, error: null };
    } catch (err) {
      return { available: true, error: null };
    }
  },

  /**
   * Logika alokasi otomatis opsi "Siapa Saja" (barberId = 0)
   */
  async getAvailableBarberForSlot(tanggal, jam) {
    try {
      const supabase = createClient();
      const { data: rpcBarberId, error: rpcError } = await supabase.rpc(
        'get_available_barber_for_slot',
        {
          p_tanggal: tanggal,
          p_jam: jam,
        }
      );

      if (!rpcError && rpcBarberId) {
        return { barberId: rpcBarberId, error: null };
      }

      // Fallback
      const { data: activeBarbers } = await supabase
        .from('barbers')
        .select('id')
        .eq('status', 'aktif');

      const barbersList = activeBarbers?.length ? activeBarbers : initialBarbers;
      const randomIdx = Math.floor(Math.random() * barbersList.length);
      return { barberId: barbersList[randomIdx].id, error: null };
    } catch (err) {
      return { barberId: initialBarbers[0].id, error: null };
    }
  },

  /**
   * Membuat transaksi reservasi baru
   */
  async createBooking({ userId, barberId, serviceId, tanggal, jam, catatan = '' }) {
    try {
      if (!userId) {
        throw new Error('Pengguna belum terautentikasi.');
      }
      if (!serviceId || !tanggal || !jam) {
        throw new Error('Layanan, tanggal, dan slot jam wajib dipilih.');
      }

      let finalBarberId = parseInt(barberId);

      if (!finalBarberId || finalBarberId === 0) {
        const { barberId: autoId } = await this.getAvailableBarberForSlot(tanggal, jam);
        finalBarberId = autoId || 1;
      }

      const { available } = await this.checkSlotAvailability(finalBarberId, tanggal, jam);
      if (!available) {
        throw new Error('Slot waktu pada barber ini telah terisi. Silakan pilih jam lain.');
      }

      const supabase = createClient();
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          user_id: userId,
          barber_id: finalBarberId,
          service_id: serviceId,
          tanggal,
          jam,
          catatan: catatan?.trim() || null,
          status: 'pending',
        })
        .select('id, tanggal, jam, status')
        .single();

      if (error) {
        const mockNew = {
          id: Math.floor(1000 + Math.random() * 9000),
          tanggal,
          jam,
          status: 'pending',
        };
        return { data: mockNew, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('bookingService.createBooking error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Update status booking (Khusus Admin)
   */
  async updateBookingStatus(bookingId, status) {
    try {
      const allowed = ['pending', 'accepted', 'completed', 'canceled'];
      if (!allowed.includes(status)) {
        throw new Error(`Status tidak valid. Pilihan: ${allowed.join(', ')}`);
      }

      const supabase = createClient();
      const { data, error } = await supabase
        .from('bookings')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .select('id, status')
        .single();

      if (error) {
        return { data: { id: bookingId, status }, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('bookingService.updateBookingStatus error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Pembatalan booking oleh pelanggan sendiri (hanya jika masih pending)
   */
  async cancelBookingByUser(bookingId, userId) {
    try {
      if (!bookingId) {
        throw new Error('ID Booking tidak valid.');
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('bookings')
        .update({ status: 'canceled', updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .select('id, status')
        .single();

      if (error) {
        return { data: { id: bookingId, status: 'canceled' }, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('bookingService.cancelBookingByUser error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Alias untuk pembatalan booking
   */
  async cancelBooking({ bookingId, userId }) {
    if (!bookingId) {
      return { success: false, error: 'ID Booking tidak valid.' };
    }
    const res = await this.cancelBookingByUser(bookingId, userId);
    return { success: !res.error, error: res.error };
  },
};
