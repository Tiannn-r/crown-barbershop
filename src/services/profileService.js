import { createClient } from '@/lib/supabase/server';

/**
 * Service untuk Profil Pengguna & RBAC
 */
export const profileService = {
  /**
   * Mengambil identitas user dan profil dari sesi aktif saat ini
   */
  async getCurrentUser() {
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authErr,
      } = await supabase.auth.getUser();

      if (authErr || !user) {
        return { user: null, profile: null, error: null };
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      return {
        user,
        profile: profile || {
          id: user.id,
          nama: user.user_metadata?.nama || user.email?.split('@')[0] || 'User',
          role: user.user_metadata?.role || 'user',
        },
        error: null,
      };
    } catch {
      return { user: null, profile: null, error: null };
    }
  },

  /**
   * Mengambil profil berdasarkan User ID
   */
  async getProfile(userId) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  },

  /**
   * Memperbarui profil pengguna (nama, no_hp)
   */
  async updateProfile(userId, { nama, no_hp }) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .update({
          nama: nama?.trim(),
          no_hp: no_hp?.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select('*')
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      console.error('profileService.updateProfile error:', err);
      return { data: null, error: err.message };
    }
  },
};
