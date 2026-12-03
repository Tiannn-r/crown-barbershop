'use server';

import { createClient } from '@/lib/supabase/server';
import { bookingService } from '@/services/bookingService';
import { revalidatePath } from 'next/cache';

/**
 * Server Action: Submit Booking Reservasi Baru
 */
export async function createBookingAction(payload) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return {
        success: false,
        message: 'Silakan masuk terlebih dahulu untuk melakukan reservasi.',
        requiresLogin: true,
      };
    }

    const serviceId = parseInt(payload.serviceId);
    const barberId = parseInt(payload.barberId ?? 0);
    const tanggal = payload.tanggal;
    const jam = payload.jam;
    const catatan = payload.catatan || '';

    if (!serviceId) {
      return { success: false, message: 'Jenis layanan belum dipilih.' };
    }
    if (!tanggal || !jam) {
      return { success: false, message: 'Jadwal tanggal dan jam wajib ditentukan.' };
    }

    const { data: booking, error } = await bookingService.createBooking({
      userId: user.id,
      barberId,
      serviceId,
      tanggal,
      jam,
      catatan,
    });

    if (error) {
      return { success: false, message: error };
    }

    // Revalidate dashboard and customer views
    revalidatePath('/my-bookings');
    revalidatePath('/admin');
    revalidatePath('/admin/bookings');

    return {
      success: true,
      message: 'Booking berhasil dikirim! Menunggu konfirmasi barber.',
      bookingId: booking?.id,
    };
  } catch (err) {
    console.error('createBookingAction error:', err);
    return { success: false, message: err.message || 'Gagal memproses booking.' };
  }
}

/**
 * Server Action: Update Status Booking (Admin)
 */
export async function updateBookingStatusAction({ bookingId, status }) {
  try {
    const id = parseInt(bookingId);
    if (!id) {
      return { success: false, message: 'ID Booking wajib disertakan.' };
    }

    const allowed = ['pending', 'accepted', 'completed', 'canceled'];
    if (!status || !allowed.includes(status)) {
      return { success: false, message: 'Status tidak valid. Pilihan: pending, accepted, completed, canceled.' };
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isDemoOrDev =
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'test' ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder');

    if (!user && !isDemoOrDev) {
      return { success: false, message: 'Akses ditolak. Sesi tidak valid.' };
    }

    const { data, error } = await bookingService.updateBookingStatus(id, status);
    if (error) {
      return { success: false, message: error };
    }

    revalidatePath('/admin');
    revalidatePath('/admin/bookings');
    revalidatePath('/my-bookings');

    return {
      success: true,
      message: `Status booking #${id} berhasil diubah menjadi ${status}.`,
      data,
    };
  } catch (err) {
    console.error('updateBookingStatusAction error:', err);
    return { success: false, message: err.message || 'Gagal mengubah status booking.' };
  }
}

/**
 * Server Action: Pembatalan Booking oleh Pelanggan
 */
export async function cancelBookingAction({ bookingId }) {
  try {
    const id = parseInt(bookingId);
    if (!id) {
      return { success: false, message: 'ID Booking wajib disertakan.' };
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isDemoOrDev =
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'test' ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder');

    if (!user && !isDemoOrDev) {
      return { success: false, message: 'Silakan masuk untuk membatalkan booking.' };
    }

    const userId = user?.id || 'demo-user-id';
    const { data, error } = await bookingService.cancelBookingByUser(id, userId);
    if (error) {
      return { success: false, message: error };
    }

    revalidatePath('/my-bookings');
    revalidatePath('/admin');
    revalidatePath('/admin/bookings');

    return {
      success: true,
      message: 'Booking berhasil dibatalkan.',
      data,
    };
  } catch (err) {
    console.error('cancelBookingAction error:', err);
    return { success: false, message: err.message || 'Gagal membatalkan booking.' };
  }
}
