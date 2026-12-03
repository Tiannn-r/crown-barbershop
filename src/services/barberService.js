import { createClient } from '@/lib/supabase/server';
import { initialBarbers } from '@/lib/mockData';

/**
 * Service untuk master data Barber
 */
export const barberService = {
  /**
   * Mengambil semua data barber
   */
  async getAllBarbers({ onlyActive = false } = {}) {
    try {
      const supabase = createClient();
      let query = supabase.from('barbers').select('*').order('id', { ascending: true });

      if (onlyActive) {
        query = query.eq('status', 'aktif');
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        const fallback = onlyActive
          ? initialBarbers.filter((b) => b.status === 'aktif')
          : initialBarbers;
        return { data: fallback, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.warn('barberService.getAllBarbers fallback to initial data:', err?.message);
      const fallback = onlyActive
        ? initialBarbers.filter((b) => b.status === 'aktif')
        : initialBarbers;
      return { data: fallback, error: null };
    }
  },

  /**
   * Mengambil satu barber berdasarkan ID
   */
  async getBarberById(id) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('barbers')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        const found = initialBarbers.find((b) => b.id === parseInt(id));
        return { data: found || null, error: null };
      }
      return { data, error: null };
    } catch (err) {
      const found = initialBarbers.find((b) => b.id === parseInt(id));
      return { data: found || null, error: null };
    }
  },

  /**
   * Menambah barber baru (Admin only)
   */
  async createBarber({
    nama,
    email = '',
    instagram = '',
    keahlian = '',
    deskripsi = '',
    foto_url = '',
    spesialisasi_tags = 'Haircut, Styling',
    status = 'aktif',
  }) {
    try {
      if (!nama || !nama.trim()) throw new Error('Nama barber tidak boleh kosong.');

      const supabase = createClient();
      const { data, error } = await supabase
        .from('barbers')
        .insert({
          nama: nama.trim(),
          email: email?.trim() || null,
          instagram: instagram?.trim() || null,
          keahlian: keahlian?.trim() || null,
          deskripsi: deskripsi?.trim() || null,
          foto_url: foto_url || '/images/barber-wahyu.jpg',
          spesialisasi_tags,
          rating: 5.0,
          status: ['aktif', 'nonaktif'].includes(status) ? status : 'aktif',
        })
        .select('*')
        .single();

      if (error) {
        // Mock fallback for offline dev
        const mockNew = {
          id: Date.now(),
          nama: nama.trim(),
          email,
          instagram,
          keahlian,
          deskripsi,
          foto_url: foto_url || '/images/barber-wahyu.jpg',
          spesialisasi_tags,
          rating: 5.0,
          status,
        };
        return { data: mockNew, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('barberService.createBarber error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Memperbarui data barber (Admin only)
   */
  async updateBarber(id, updates) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('barbers')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        return { data: { id, ...updates }, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('barberService.updateBarber error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Menghapus barber dengan GUARD: tidak boleh jika masih ada booking aktif
   */
  async deleteBarber(id) {
    try {
      if (!id) throw new Error('ID barber tidak valid.');
      const supabase = createClient();
      const { data: activeBookings } = await supabase
        .from('bookings')
        .select('id')
        .eq('barber_id', id)
        .in('status', ['pending', 'accepted']);

      if (activeBookings && activeBookings.length > 0) {
        throw new Error(
          `Barber masih memiliki ${activeBookings.length} booking aktif. Tidak dapat dihapus.`
        );
      }

      await supabase.from('barbers').delete().eq('id', id);
      return { success: true, error: null };
    } catch (err) {
      console.error('barberService.deleteBarber error:', err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Upload foto barber ke Supabase Storage bucket 'barbers'
   */
  async uploadBarberPhoto(file, barberId) {
    try {
      const supabase = createClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `barber-${barberId}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('barbers')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('barbers')
        .getPublicUrl(fileName);

      return { publicUrl: publicUrlData.publicUrl, error: null };
    } catch (err) {
      console.error('barberService.uploadBarberPhoto error:', err);
      return { publicUrl: null, error: err.message };
    }
  },
};
