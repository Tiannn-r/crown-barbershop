'use server';

import { createClient } from '@/lib/supabase/server';
import { barberService } from '@/services/barberService';
import { serviceService } from '@/services/serviceService';
import { galleryService } from '@/services/galleryService';
import { settingsService } from '@/services/settingsService';
import { revalidatePath } from 'next/cache';

/**
 * Helper internal untuk memverifikasi role admin
 */
async function verifyAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isDemoOrDev =
    process.env.NODE_ENV === 'development' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder');

  if (!user) {
    if (isDemoOrDev) {
      return { id: 'demo-admin-id', role: 'admin' };
    }
    throw new Error('Akses ditolak. Sesi tidak ditemukan.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    if (isDemoOrDev) {
      return { id: user.id, role: 'admin' };
    }
    throw new Error('Akses ditolak. Anda tidak memiliki otoritas Administrator.');
  }

  return user;
}

// ============================================================
// 1. BARBER ACTIONS
// ============================================================

export async function createBarberAction(payload) {
  try {
    await verifyAdmin();
    const { data, error } = await barberService.createBarber(payload);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/barbers');
    revalidatePath('/');
    return { success: true, message: 'Barber berhasil ditambahkan!', data };
  } catch (err) {
    console.error('createBarberAction error:', err);
    return { success: false, message: err.message };
  }
}

export async function updateBarberAction(id, updates) {
  try {
    await verifyAdmin();
    const { data, error } = await barberService.updateBarber(id, updates);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/barbers');
    revalidatePath('/');
    return { success: true, message: 'Data barber berhasil diperbarui.', data };
  } catch (err) {
    console.error('updateBarberAction error:', err);
    return { success: false, message: err.message };
  }
}

export async function deleteBarberAction(id) {
  try {
    await verifyAdmin();
    const { success, error } = await barberService.deleteBarber(id);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/barbers');
    revalidatePath('/');
    return { success: true, message: 'Barber berhasil dihapus.' };
  } catch (err) {
    console.error('deleteBarberAction error:', err);
    return { success: false, message: err.message };
  }
}

// ============================================================
// 2. SERVICE ACTIONS
// ============================================================

export async function createServiceAction(payload) {
  try {
    await verifyAdmin();
    const { data, error } = await serviceService.createService(payload);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/services');
    revalidatePath('/');
    revalidatePath('/booking');
    return { success: true, message: 'Layanan baru berhasil ditambahkan!', data };
  } catch (err) {
    console.error('createServiceAction error:', err);
    return { success: false, message: err.message };
  }
}

export async function updateServiceAction(id, updates) {
  try {
    await verifyAdmin();
    const { data, error } = await serviceService.updateService(id, updates);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/services');
    revalidatePath('/');
    revalidatePath('/booking');
    return { success: true, message: 'Layanan berhasil diperbarui.', data };
  } catch (err) {
    console.error('updateServiceAction error:', err);
    return { success: false, message: err.message };
  }
}

export async function deleteServiceAction(id) {
  try {
    await verifyAdmin();
    const { success, error } = await serviceService.deleteService(id);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/services');
    revalidatePath('/');
    revalidatePath('/booking');
    return { success: true, message: 'Layanan berhasil dihapus.' };
  } catch (err) {
    console.error('deleteServiceAction error:', err);
    return { success: false, message: err.message };
  }
}

// ============================================================
// 3. GALLERY ACTIONS
// ============================================================

export async function uploadGalleryAction(formData) {
  try {
    await verifyAdmin();

    const file = formData.get('file');
    const judul = formData.get('judul');
    const kategori = formData.get('kategori') || 'Haircut';
    const deskripsi = formData.get('deskripsi') || '';

    if (!file || !judul) {
      return { success: false, message: 'File gambar dan judul wajib diisi.' };
    }

    const { data, error } = await galleryService.uploadGalleryPhoto(file, {
      judul,
      kategori,
      deskripsi,
    });

    if (error) return { success: false, message: error };

    revalidatePath('/admin/gallery');
    revalidatePath('/');
    return { success: true, message: 'Foto berhasil diunggah ke galeri!', data };
  } catch (err) {
    console.error('uploadGalleryAction error:', err);
    return { success: false, message: err.message };
  }
}

export async function deleteGalleryAction(id) {
  try {
    await verifyAdmin();
    const { success, error } = await galleryService.deleteGalleryPhoto(id);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/gallery');
    revalidatePath('/');
    return { success: true, message: 'Foto galeri berhasil dihapus.' };
  } catch (err) {
    console.error('deleteGalleryAction error:', err);
    return { success: false, message: err.message };
  }
}

// ============================================================
// 4. SETTINGS ACTIONS
// ============================================================

export async function updateSettingsAction(settingsMap) {
  try {
    await verifyAdmin();
    const { success, count, error } = await settingsService.updateSettings(settingsMap);
    if (error) return { success: false, message: error };

    revalidatePath('/admin/settings');
    revalidatePath('/');
    return { success: true, message: `${count} pengaturan berhasil diperbarui!` };
  } catch (err) {
    console.error('updateSettingsAction error:', err);
    return { success: false, message: err.message };
  }
}
