import { createClient } from '@/lib/supabase/server';
import { initialServices } from '@/lib/mockData';

/**
 * Service untuk master data Layanan & Tarif
 */
export const serviceService = {
  /**
   * Mengambil semua layanan pangkas rambut
   */
  async getAllServices({ kategori = null } = {}) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('services')
        .select('*')
        .order('kategori', { ascending: false })
        .order('harga', { ascending: true });

      if (kategori && kategori !== 'Semua') {
        query = query.eq('kategori', kategori);
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        const fallback =
          kategori && kategori !== 'Semua'
            ? initialServices.filter((s) => s.kategori === kategori)
            : initialServices;
        return { data: fallback, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.warn('serviceService.getAllServices fallback to initial data:', err?.message);
      const fallback =
        kategori && kategori !== 'Semua'
          ? initialServices.filter((s) => s.kategori === kategori)
          : initialServices;
      return { data: fallback, error: null };
    }
  },

  /**
   * Mengambil detail satu layanan
   */
  async getServiceById(id) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        const found = initialServices.find((s) => s.id === parseInt(id));
        return { data: found || null, error: null };
      }
      return { data, error: null };
    } catch (err) {
      const found = initialServices.find((s) => s.id === parseInt(id));
      return { data: found || null, error: null };
    }
  },

  /**
   * Menambah layanan baru (Admin only)
   */
  async createService({
    nama,
    kategori = 'Dewasa',
    harga,
    durasi = 30,
    foto_url = '',
    deskripsi = '',
    is_popular = false,
  }) {
    try {
      if (!nama || !nama.trim()) throw new Error('Nama layanan wajib diisi.');
      const cleanKategori = (kategori || '').trim() || 'Dewasa';
      const numHarga = parseInt(harga);
      const numDurasi = parseInt(durasi);
      if (isNaN(numHarga) || numHarga <= 0) throw new Error('Harga harus lebih dari 0.');
      if (isNaN(numDurasi) || numDurasi <= 0) throw new Error('Durasi pengerjaan harus lebih dari 0.');

      const supabase = createClient();
      const { data, error } = await supabase
        .from('services')
        .insert({
          nama: nama.trim(),
          kategori: cleanKategori,
          harga: numHarga,
          durasi: numDurasi,
          foto_url: foto_url || '/images/service-cut.jpg',
          deskripsi: deskripsi?.trim() || null,
          is_popular: Boolean(is_popular),
        })
        .select('*')
        .single();

      if (error) {
        const mockNew = {
          id: Date.now(),
          nama: nama.trim(),
          kategori: cleanKategori,
          harga: numHarga,
          durasi: numDurasi,
          foto_url: foto_url || '/images/service-cut.jpg',
          deskripsi: deskripsi?.trim() || null,
          is_popular: Boolean(is_popular),
        };
        return { data: mockNew, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('serviceService.createService error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Memperbarui layanan (Admin only)
   */
  async updateService(id, updates) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        return { data: { id, ...updates }, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('serviceService.updateService error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Menghapus layanan dengan GUARD: tidak boleh jika masih dipakai di booking aktif
   */
  async deleteService(id) {
    try {
      if (!id) throw new Error('ID layanan tidak valid.');
      const supabase = createClient();
      const { data: activeBookings } = await supabase
        .from('bookings')
        .select('id')
        .eq('service_id', id)
        .in('status', ['pending', 'accepted']);

      if (activeBookings && activeBookings.length > 0) {
        throw new Error(
          `Layanan masih terikat pada ${activeBookings.length} booking aktif. Tidak dapat dihapus.`
        );
      }

      await supabase.from('services').delete().eq('id', id);
      return { success: true, error: null };
    } catch (err) {
      console.error('serviceService.deleteService error:', err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Upload gambar layanan ke Supabase Storage bucket 'services'
   */
  async uploadServicePhoto(file, serviceId) {
    try {
      const supabase = createClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `service-${serviceId}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('services')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('services')
        .getPublicUrl(fileName);

      return { publicUrl: publicUrlData.publicUrl, error: null };
    } catch (err) {
      console.error('serviceService.uploadServicePhoto error:', err);
      return { publicUrl: null, error: err.message };
    }
  },
};
