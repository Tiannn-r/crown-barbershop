import { createClient } from '@/lib/supabase/server';
import { initialGallery } from '@/lib/mockData';

/**
 * Service untuk Galeri Portofolio & Upload Storage
 */
export const galleryService = {
  /**
   * Mengambil semua foto galeri portofolio
   */
  async getAllGallery({ kategori = null } = {}) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('gallery')
        .select('*')
        .order('uploaded_at', { ascending: false });

      if (kategori && kategori !== 'Semua') {
        query = query.eq('kategori', kategori);
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        const fallback =
          kategori && kategori !== 'Semua'
            ? initialGallery.filter((g) => g.kategori === kategori)
            : initialGallery;
        return { data: fallback, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.warn('galleryService.getAllGallery fallback to initial data:', err?.message);
      const fallback =
        kategori && kategori !== 'Semua'
          ? initialGallery.filter((g) => g.kategori === kategori)
          : initialGallery;
      return { data: fallback, error: null };
    }
  },

  /**
   * Unggah foto ke Supabase Storage bucket 'gallery' lalu simpan metadata ke table
   */
  async uploadGalleryPhoto(file, { judul, kategori = 'Haircut', deskripsi = '' }) {
    try {
      if (!judul || !judul.trim()) throw new Error('Judul foto wajib diisi.');
      if (!file) throw new Error('Berkas gambar wajib diunggah.');

      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedMimes.includes(file.type)) {
        throw new Error('Tipe berkas tidak didukung. Gunakan JPG, PNG, atau WebP.');
      }
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Ukuran berkas melebihi batas maksimal 5 MB.');
      }

      const supabase = createClient();
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `gallery-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

      // Upload ke Storage Bucket
      const { error: uploadError } = await supabase.storage
        .from('gallery')
        .upload(fileName, file, {
          contentType: file.type,
          upsert: true,
        });

      let publicUrl = `/images/gallery-fade.jpg`;
      if (!uploadError) {
        const { data: publicData } = supabase.storage
          .from('gallery')
          .getPublicUrl(fileName);
        if (publicData?.publicUrl) publicUrl = publicData.publicUrl;
      }

      // Simpan ke database table gallery
      const { data, error: dbError } = await supabase
        .from('gallery')
        .insert({
          judul: judul.trim(),
          kategori: kategori || 'Haircut',
          deskripsi: deskripsi?.trim() || null,
          foto_url: publicUrl,
        })
        .select('*')
        .single();

      if (dbError) {
        const mockNew = {
          id: Date.now(),
          judul: judul.trim(),
          kategori: kategori || 'Haircut',
          deskripsi: deskripsi?.trim() || null,
          foto_url: publicUrl,
        };
        return { data: mockNew, error: null };
      }
      return { data, error: null };
    } catch (err) {
      console.error('galleryService.uploadGalleryPhoto error:', err);
      return { data: null, error: err.message };
    }
  },

  /**
   * Hapus foto dari tabel dan dari Supabase Storage
   */
  async deleteGalleryPhoto(id) {
    try {
      const supabase = createClient();
      const { data: photo } = await supabase
        .from('gallery')
        .select('id, foto_url')
        .eq('id', id)
        .single();

      if (photo?.foto_url && photo.foto_url.includes('/storage/v1/object/public/gallery/')) {
        const fileName = photo.foto_url.split('/storage/v1/object/public/gallery/').pop();
        if (fileName) {
          await supabase.storage.from('gallery').remove([fileName]);
        }
      }

      await supabase.from('gallery').delete().eq('id', id);
      return { success: true, error: null };
    } catch (err) {
      console.error('galleryService.deleteGalleryPhoto error:', err);
      return { success: false, error: err.message };
    }
  },
};
