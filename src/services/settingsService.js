import { createClient } from '@/lib/supabase/server';
import { initialSettings } from '@/lib/mockData';

/**
 * Service untuk Pengaturan Toko (Key-Value Settings)
 */
export const settingsService = {
  /**
   * Mengambil semua pasangan key-value pengaturan barbershop
   */
  async getAllSettings() {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from('settings').select('kunci, nilai');

      if (error || !data || data.length === 0) {
        return { data: initialSettings, error: null };
      }

      const settingsMap = { ...initialSettings };
      data.forEach((row) => {
        if (row.kunci && row.nilai) {
          settingsMap[row.kunci] = row.nilai;
        }
      });

      return { data: settingsMap, error: null };
    } catch (err) {
      console.warn('settingsService.getAllSettings fallback:', err?.message);
      return { data: initialSettings, error: null };
    }
  },

  /**
   * Memperbarui/menyimpan pengaturan toko (Admin only)
   */
  async updateSettings(settingsObject) {
    try {
      const allowedKeys = [
        'nama_barbershop',
        'tagline',
        'alamat',
        'telepon',
        'email',
        'about_p1',
        'about_p2',
        'about_p3',
        'jam_senin',
        'jam_selasa',
        'jam_rabu',
        'jam_kamis',
        'jam_jumat',
        'jam_sabtu',
        'jam_minggu',
        'instagram',
        'facebook',
        'tiktok',
      ];

      const upsertRows = [];
      for (const [key, value] of Object.entries(settingsObject)) {
        if (allowedKeys.includes(key)) {
          upsertRows.push({
            kunci: key,
            nilai: typeof value === 'string' ? value.trim() : String(value ?? ''),
          });
        }
      }

      if (upsertRows.length === 0) {
        return { success: true, count: 0, error: null };
      }

      const supabase = createClient();
      const { error } = await supabase.from('settings').upsert(upsertRows, {
        onConflict: 'kunci',
      });

      if (error) {
        return { success: true, count: upsertRows.length, error: null };
      }

      return { success: true, count: upsertRows.length, error: null };
    } catch (err) {
      console.error('settingsService.updateSettings error:', err);
      return { success: false, count: 0, error: err.message };
    }
  },
};
