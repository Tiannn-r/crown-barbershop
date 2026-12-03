import { describe, it, expect, vi } from 'vitest';
import { loginAction, registerAction } from '@/actions/authActions';
import {
  createBookingAction,
  updateBookingStatusAction,
  cancelBookingAction,
} from '@/actions/bookingActions';
import {
  createBarberAction,
  deleteBarberAction,
  createServiceAction,
  deleteServiceAction,
  uploadGalleryAction,
  updateSettingsAction,
} from '@/actions/adminActions';

describe('Controller / Server Actions Tests (src/actions/)', () => {
  describe('authActions', () => {
    it('loginAction should fail if email or password is empty', async () => {
      const res1 = await loginAction({ email: '', password: 'password123' });
      expect(res1.success).toBe(false);
      expect(res1.message).toContain('Alamat email dan kata sandi wajib diisi');

      const res2 = await loginAction({ email: 'user@test.com', password: '' });
      expect(res2.success).toBe(false);
      expect(res2.message).toContain('Alamat email dan kata sandi wajib diisi');
    });

    it('registerAction should validate password length (min 6 chars)', async () => {
      const res = await registerAction({
        email: 'test@test.com',
        password: '123',
        nama: 'Budi Test',
      });
      expect(res.success).toBe(false);
      expect(res.message).toContain('Kata sandi minimal 6 karakter');
    });

    it('registerAction should validate required name', async () => {
      const res = await registerAction({
        email: 'test@test.com',
        password: 'password123',
        nama: '',
      });
      expect(res.success).toBe(false);
      expect(res.message).toContain('Nama lengkap, email, dan kata sandi wajib diisi');
    });
  });

  describe('bookingActions', () => {
    it('createBookingAction should require login or complete parameters', async () => {
      const res = await createBookingAction({
        serviceId: null,
        barberId: 1,
        tanggal: '',
        jam: '',
      });
      expect(res.success).toBe(false);
      expect(res.message).toBeDefined();
    });

    it('updateBookingStatusAction should validate bookingId', async () => {
      const res = await updateBookingStatusAction({
        bookingId: null,
        status: 'accepted',
      });
      expect(res.success).toBe(false);
      expect(res.message).toContain('ID Booking wajib disertakan');
    });

    it('updateBookingStatusAction should validate valid status enum', async () => {
      const res = await updateBookingStatusAction({
        bookingId: 101,
        status: 'invalid_status_enum',
      });
      expect(res.success).toBe(false);
      expect(res.message).toContain('Status tidak valid');
    });

    it('cancelBookingAction should validate bookingId', async () => {
      const res = await cancelBookingAction({ bookingId: null });
      expect(res.success).toBe(false);
      expect(res.message).toContain('ID Booking wajib disertakan');
    });
  });

  describe('adminActions', () => {
    it('createBarberAction should validate payload nama', async () => {
      const res = await createBarberAction({ nama: '' });
      expect(res.success).toBe(false);
      expect(res.message).toContain('Nama barber');
    });

    it('deleteBarberAction should validate barber id', async () => {
      const res = await deleteBarberAction(null);
      expect(res.success).toBe(false);
      expect(res.message).toContain('ID barber');
    });

    it('createServiceAction should validate payload nama and price', async () => {
      const res1 = await createServiceAction({ nama: '', harga: 50000 });
      expect(res1.success).toBe(false);
      expect(res1.message).toContain('Nama layanan');

      const res2 = await createServiceAction({ nama: 'Cut', harga: 0 });
      expect(res2.success).toBe(false);
      expect(res2.message).toContain('Harga');
    });

    it('deleteServiceAction should validate service id', async () => {
      const res = await deleteServiceAction(null);
      expect(res.success).toBe(false);
      expect(res.message).toContain('ID layanan');
    });

    it('uploadGalleryAction should validate presence of file and title', async () => {
      const formData = new FormData();
      formData.append('judul', '');
      const res = await uploadGalleryAction(formData);
      expect(res.success).toBe(false);
      expect(res.message).toContain('File gambar dan judul wajib diisi');
    });

    it('updateSettingsAction should accept settings map and execute update', async () => {
      const res = await updateSettingsAction({
        nama_barbershop: 'Crown Barbershop Updated',
      });
      expect(res.success).toBe(true);
    });
  });
});
