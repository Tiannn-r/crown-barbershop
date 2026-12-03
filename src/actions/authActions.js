'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Server Action: Autentikasi Pengguna (Login)
 */
export async function loginAction(formData) {
  const email = (formData.get ? formData.get('email') : formData.email)?.trim();
  const password = (formData.get ? formData.get('password') : formData.password)?.trim();

  if (!email || !password) {
    return { success: false, message: 'Alamat email dan kata sandi wajib diisi.' };
  }

  const supabase = createClient();

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, message: error.message || 'Email atau kata sandi tidak sesuai.' };
    }

    // Ambil profil untuk menentukan redirect role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const role = profile?.role || 'user';
    const redirectUrl = role === 'admin' ? '/admin' : '/booking';

    revalidatePath('/', 'layout');
    return { success: true, redirect: redirectUrl };
  } catch (err) {
    console.error('loginAction error:', err);
    return { success: false, message: err.message || 'Terjadi kesalahan sistem saat masuk.' };
  }
}

/**
 * Server Action: Pendaftaran Pengguna Baru (Register)
 */
export async function registerAction(formData) {
  const email = (formData.get ? formData.get('email') : formData.email)?.trim();
  const password = (formData.get ? formData.get('password') : formData.password)?.trim();
  const nama = (formData.get ? formData.get('nama') : formData.nama)?.trim();
  const phone = (formData.get ? formData.get('phone') : formData.phone)?.trim();

  if (!email || !password || !nama) {
    return { success: false, message: 'Nama lengkap, email, dan kata sandi wajib diisi.' };
  }

  if (password.length < 6) {
    return { success: false, message: 'Kata sandi minimal 6 karakter.' };
  }

  const formattedPhone = phone ? (phone.startsWith('+62') ? phone : `+62${phone.replace(/^0+/, '')}`) : null;

  const supabase = createClient();

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nama,
          no_hp: formattedPhone,
          role: 'user',
        },
      },
    });

    if (error) {
      return { success: false, message: error.message || 'Gagal melakukan pendaftaran.' };
    }

    return {
      success: true,
      message: 'Pendaftaran berhasil! Silakan masuk ke akun Anda.',
      redirect: '/login',
    };
  } catch (err) {
    console.error('registerAction error:', err);
    return { success: false, message: err.message || 'Terjadi kesalahan sistem saat mendaftar.' };
  }
}

/**
 * Server Action: Keluar dari Sesi (Logout)
 */
export async function logoutAction() {
  const supabase = createClient();
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('logoutAction error:', err);
  }

  revalidatePath('/', 'layout');
  redirect('/login');
}
