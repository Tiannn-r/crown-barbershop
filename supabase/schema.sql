-- ============================================================
--  CROWN BARBERSHOP — SUPABASE POSTGRESQL SCHEMA & RLS
--  Database Migration: MySQL -> Supabase (PostgreSQL)
-- ============================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 2. TABEL: PROFILES (Extends auth.users 1:1)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama VARCHAR(150) NOT NULL,
    no_hp VARCHAR(25),
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for searching and RBAC lookup
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ============================================================
-- 3. TABEL: BARBERS (Master Data Barber/Kapster)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.barbers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    instagram VARCHAR(100),
    keahlian VARCHAR(255),
    deskripsi TEXT,
    foto_url TEXT,
    spesialisasi_tags VARCHAR(255) DEFAULT 'Haircut, Styling',
    rating NUMERIC(2, 1) DEFAULT 4.9,
    status VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_barbers_status ON public.barbers(status);

-- ============================================================
-- 4. TABEL: SERVICES (Katalog Layanan & Harga)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.services (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    kategori VARCHAR(50) NOT NULL DEFAULT 'Dewasa',
    harga INTEGER NOT NULL CHECK (harga > 0),
    durasi INTEGER NOT NULL CHECK (durasi > 0), -- dalam menit
    foto_url TEXT,
    deskripsi TEXT,
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_kategori ON public.services(kategori);

-- ============================================================
-- 5. TABEL: BOOKINGS (Transaksi Reservasi)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    barber_id BIGINT NOT NULL REFERENCES public.barbers(id) ON DELETE RESTRICT,
    service_id BIGINT NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    tanggal DATE NOT NULL,
    jam TIME WITHOUT TIME ZONE NOT NULL,
    catatan TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed', 'canceled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partial Unique Index: Mencegah double-booking pada barber di slot jam & tanggal sama
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_booking 
ON public.bookings (barber_id, tanggal, jam) 
WHERE status != 'canceled';

-- Index performa pencarian booking
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_barber ON public.bookings(barber_id);
CREATE INDEX IF NOT EXISTS idx_bookings_tanggal_jam ON public.bookings(tanggal, jam);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);

-- ============================================================
-- 6. TABEL: GALLERY (Portofolio Foto Hasil Pangkas)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.gallery (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    judul VARCHAR(150) NOT NULL DEFAULT 'Gentleman Style',
    kategori VARCHAR(50) NOT NULL DEFAULT 'Haircut',
    foto_url TEXT NOT NULL,
    deskripsi TEXT,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_kategori ON public.gallery(kategori);

-- ============================================================
-- 7. TABEL: SETTINGS (Pengaturan Toko Key-Value)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.settings (
    kunci VARCHAR(100) PRIMARY KEY,
    nilai TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. TRIGGER: SINKRONISASI OTOMATIS auth.users -> public.profiles
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, nama, no_hp, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', NEW.raw_user_meta_data->>'full_name', 'Pelanggan Crown'),
    COALESCE(NEW.raw_user_meta_data->>'no_hp', NEW.phone, NULL),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO UPDATE SET
    nama = EXCLUDED.nama,
    no_hp = EXCLUDED.no_hp,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Pasang trigger di auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger helper untuk auto update timestamp
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_updated_at_profiles ON public.profiles;
CREATE TRIGGER trigger_set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

DROP TRIGGER IF EXISTS trigger_set_updated_at_bookings ON public.bookings;
CREATE TRIGGER trigger_set_updated_at_bookings
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

DROP TRIGGER IF EXISTS trigger_set_updated_at_settings ON public.settings;
CREATE TRIGGER trigger_set_updated_at_settings
  BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- ============================================================
-- 9. STORED PROCEDURE / RPC: ALOKASI BARBER "SIAPA SAJA"
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_available_barber_for_slot(
    p_tanggal DATE,
    p_jam TIME WITHOUT TIME ZONE
)
RETURNS BIGINT AS $$
DECLARE
    v_barber_id BIGINT;
BEGIN
    -- Cari barber aktif yang TIDAK memiliki booking aktif di tanggal & jam tersebut
    SELECT id INTO v_barber_id
    FROM public.barbers
    WHERE status = 'aktif'
      AND id NOT IN (
          SELECT barber_id FROM public.bookings
          WHERE tanggal = p_tanggal
            AND jam = p_jam
            AND status != 'canceled'
      )
    ORDER BY RANDOM()
    LIMIT 1;

    RETURN v_barber_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Aktifkan RLS pada seluruh tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Helper function untuk verifikasi peran admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- --- Kebijakan: PROFILES ---
CREATE POLICY "Profiles can be read by owner or admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Profiles can be updated by owner or admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin());

-- --- Kebijakan: BARBERS (Publik read, Admin write) ---
CREATE POLICY "Anyone can view active barbers"
  ON public.barbers FOR SELECT
  USING (true);

CREATE POLICY "Admin can insert barbers"
  ON public.barbers FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update barbers"
  ON public.barbers FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin can delete barbers"
  ON public.barbers FOR DELETE
  USING (public.is_admin());

-- --- Kebijakan: SERVICES (Publik read, Admin write) ---
CREATE POLICY "Anyone can view services"
  ON public.services FOR SELECT
  USING (true);

CREATE POLICY "Admin can insert services"
  ON public.services FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update services"
  ON public.services FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin can delete services"
  ON public.services FOR DELETE
  USING (public.is_admin());

-- --- Kebijakan: BOOKINGS ---
-- Pelanggan melihat booking miliknya sendiri; Admin melihat semua booking
CREATE POLICY "Bookings viewable by owner or admin"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- Pelanggan terautentikasi dapat membuat booking atas namanya sendiri
CREATE POLICY "Authenticated users can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Pelanggan dapat membatalkan booking jika status masih 'pending'; Admin dapat mengubah semua status
CREATE POLICY "Bookings can be updated by owner if pending or by admin"
  ON public.bookings FOR UPDATE
  USING (
    (auth.uid() = user_id AND status = 'pending') OR public.is_admin()
  );

-- --- Kebijakan: GALLERY (Publik read, Admin write) ---
CREATE POLICY "Anyone can view gallery"
  ON public.gallery FOR SELECT
  USING (true);

CREATE POLICY "Admin can manage gallery"
  ON public.gallery FOR ALL
  USING (public.is_admin());

-- --- Kebijakan: SETTINGS (Publik read, Admin write) ---
CREATE POLICY "Anyone can view settings"
  ON public.settings FOR SELECT
  USING (true);

CREATE POLICY "Admin can manage settings"
  ON public.settings FOR ALL
  USING (public.is_admin());

-- ============================================================
-- 11. SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================
-- Buat bucket untuk gallery dan assets jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('gallery', 'gallery', true),
  ('barbers', 'barbers', true),
  ('services', 'services', true)
ON CONFLICT (id) DO NOTHING;

-- Kebijakan Storage: Publik boleh melihat/mengunduh gambar
CREATE POLICY "Public Access Storage"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('gallery', 'barbers', 'services'));

-- Kebijakan Storage: Hanya user admin yang boleh upload/update/delete gambar
CREATE POLICY "Admin Insert Storage"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('gallery', 'barbers', 'services') AND public.is_admin());

CREATE POLICY "Admin Update Storage"
  ON storage.objects FOR UPDATE
  USING (bucket_id IN ('gallery', 'barbers', 'services') AND public.is_admin());

CREATE POLICY "Admin Delete Storage"
  ON storage.objects FOR DELETE
  USING (bucket_id IN ('gallery', 'barbers', 'services') AND public.is_admin());
