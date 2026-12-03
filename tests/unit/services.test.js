import { describe, it, expect } from 'vitest';
import { barberService } from '@/services/barberService';
import { serviceService } from '@/services/serviceService';
import { galleryService } from '@/services/galleryService';
import { settingsService } from '@/services/settingsService';
import { bookingService } from '@/services/bookingService';

describe('Model / Service Layer Tests (src/services/)', () => {
  describe('barberService', () => {
    it('getAllBarbers should return a list of master barbers', async () => {
      const { data, error } = await barberService.getAllBarbers();
      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty('nama');
      expect(data[0]).toHaveProperty('rating');
    });

    it('getAllBarbers with onlyActive=true should return only active barbers', async () => {
      const { data } = await barberService.getAllBarbers({ onlyActive: true });
      expect(data.every((b) => b.status === 'aktif')).toBe(true);
    });

    it('createBarber should fail if nama is empty', async () => {
      const { data, error } = await barberService.createBarber({ nama: '' });
      expect(data).toBeNull();
      expect(error).toContain('Nama barber');
    });

    it('deleteBarber should reject invalid id', async () => {
      const { success, error } = await barberService.deleteBarber(null);
      expect(success).toBe(false);
      expect(error).toContain('ID barber');
    });
  });

  describe('serviceService', () => {
    it('getAllServices should return a catalog of services', async () => {
      const { data, error } = await serviceService.getAllServices();
      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty('nama');
      expect(data[0]).toHaveProperty('harga');
      expect(data[0]).toHaveProperty('durasi');
    });

    it('getAllServices should filter by category', async () => {
      const { data } = await serviceService.getAllServices({ kategori: 'Dewasa' });
      expect(data.every((s) => s.kategori === 'Dewasa')).toBe(true);
    });

    it('createService should validate required fields (nama, harga)', async () => {
      const res1 = await serviceService.createService({ nama: '', harga: 50000 });
      expect(res1.error).toContain('Nama layanan');

      const res2 = await serviceService.createService({ nama: 'Buzz Cut', harga: 0 });
      expect(res2.error).toContain('Harga');
    });

    it('deleteService should reject invalid id', async () => {
      const { success, error } = await serviceService.deleteService(null);
      expect(success).toBe(false);
      expect(error).toContain('ID layanan');
    });
  });

  describe('galleryService', () => {
    it('getAllGallery should return list of portfolio items', async () => {
      const { data, error } = await galleryService.getAllGallery();
      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty('judul');
      expect(data[0]).toHaveProperty('foto_url');
    });

    it('uploadGalleryPhoto should reject without file or title', async () => {
      const res1 = await galleryService.uploadGalleryPhoto(null, { judul: '' });
      expect(res1.data).toBeNull();
      expect(res1.error).toContain('Judul foto');

      const res2 = await galleryService.uploadGalleryPhoto(null, { judul: 'Cool Fade' });
      expect(res2.data).toBeNull();
      expect(res2.error).toContain('Berkas gambar');
    });
  });

  describe('settingsService', () => {
    it('getAllSettings should return a mapped settings object', async () => {
      const { data, error } = await settingsService.getAllSettings();
      expect(error).toBeNull();
      expect(data).toHaveProperty('nama_barbershop');
      expect(data).toHaveProperty('alamat');
      expect(data).toHaveProperty('telepon');
      expect(data).toHaveProperty('jam_senin');
    });

    it('updateSettings should filter unallowed keys and accept valid ones', async () => {
      const { success, count, error } = await settingsService.updateSettings({
        nama_barbershop: 'Crown Barbershop Premium',
        unsupported_hacked_key: 'malicious_value',
      });
      expect(error).toBeNull();
      expect(success).toBe(true);
      expect(count).toBe(1); // Only allowed key counted
    });
  });

  describe('bookingService', () => {
    it('getAllBookings should return bookings list', async () => {
      const { data, error } = await bookingService.getAllBookings();
      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty('status');
      expect(data[0]).toHaveProperty('tanggal');
    });

    it('createBooking should reject if user_id is missing', async () => {
      const res = await bookingService.createBooking({
        userId: null,
        serviceId: 1,
        barberId: 1,
        tanggal: '2026-11-20',
        jam: '10:00',
      });
      expect(res.data).toBeNull();
      expect(res.error).toContain('Pengguna belum terautentikasi');
    });

    it('createBooking should reject if date or time is missing', async () => {
      const res = await bookingService.createBooking({
        userId: 'usr-123',
        serviceId: 1,
        barberId: 1,
        tanggal: '',
        jam: '',
      });
      expect(res.data).toBeNull();
      expect(res.error).toContain('Layanan, tanggal, dan slot jam');
    });

    it('cancelBooking should reject invalid booking ID', async () => {
      const res = await bookingService.cancelBooking({ bookingId: null, userId: 'usr-1' });
      expect(res.success).toBe(false);
      expect(res.error).toContain('ID Booking tidak valid');
    });
  });
});
