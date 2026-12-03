-- ============================================================
--  CROWN BARBERSHOP — SEED DATA INITIALIZATION
--  File: supabase/seed.sql
-- ============================================================

-- 1. SEED SETTINGS (Pengaturan Toko)
INSERT INTO public.settings (kunci, nilai) VALUES
('nama_barbershop', 'Crown Barbershop'),
('tagline',         'Look Sharp. Feel Royal. The Crown.'),
('alamat',          'Jl. Melati Indah No. 27, Kel. Sukamurni, Kec. Cendana\nKota Seruni 45123 – Indonesia'),
('telepon',         '(021) 8890 1122'),
('email',           'info@crownbarber.com'),
('about_p1',        'Di Crown Barbershop, kami percaya bahwa rambut Anda adalah mahkota yang menentukan karakter Anda. Kami bukan sekadar tempat potong rambut; kami adalah destinasi bagi pria yang menghargai detail, kenyamanan, dan presisi.'),
('about_p2',        'Datanglah, nikmati pelayanan terbaik kami, dan biarkan barber ahli kami memberikan transformasi yang membuat Anda keluar dengan kepercayaan diri maksimal.'),
('about_p3',        'Mulai dari classic pompadour, modern skin fade, hingga ritual cukur jenggot tradisional — di Crown, setiap pelanggan dilayani layaknya raja.'),
('jam_senin',       '10.00 - 20.00'),
('jam_selasa',      '11.00 - 21.00'),
('jam_rabu',        '09.00 - 20.00'),
('jam_kamis',       '09.00 - 20.00'),
('jam_jumat',       'Libur'),
('jam_sabtu',       '12.00 - 22.00'),
('jam_minggu',      '08.00 - 21.00'),
('instagram',       '@crownbarbershop'),
('facebook',        'Crown Barbershop Official'),
('tiktok',          '@crown.barber')
ON CONFLICT (kunci) DO UPDATE SET nilai = EXCLUDED.nilai;

-- 2. SEED MASTER BARBERS
INSERT INTO public.barbers (nama, email, instagram, keahlian, deskripsi, foto_url, spesialisasi_tags, rating, status) VALUES
('Wahyu Pratama',  'wahyu@crownbarber.com', '@wahyu_cut', 'Modern Fade, Textured Crop, Classic Cut', 'Berpengalaman lebih dari 6 tahun. Spesialis teknik taper fade dan gentleman cut berpresisi tinggi.', '/images/barber-wahyu.jpg', 'Modern Fade, Textured Crop, Beard Trim', 4.9, 'aktif'),
('Ade Shawarma',   'ade@crownbarber.com',   '@ade_cut',   'Beard Trim, Sculpting, Hot Towel',         'Spesialis perawatan jenggot dan razor line tajam dengan standar kenyamanan dan ketelitian tinggi.',    '/images/barber-ade.jpg',   'Beard Sculpting, Hot Towel Shave, Razor Line', 5.0, 'aktif'),
('Eko Saputra',    'eko@crownbarber.com',   '@eko_cut',   'Textured Cut, Messy Modern, Styling',      'Berpengalaman dalam gaya rambut bertekstur, messy modern, dan teknik layering terkini.',               '/images/barber-eko.jpg',   'Textured Cut, Messy Modern, Hair Color',   4.8, 'aktif');

-- 3. SEED SERVICES
INSERT INTO public.services (nama, kategori, harga, durasi, foto_url, deskripsi, is_popular) VALUES
-- Dewasa
('Cukur Biasa',                  'Dewasa',    35000, 30, '/images/service-cut.jpg',            'Potongan rambut presisi sesuai bentuk wajah, diselesaikan dengan styling rapi.', true),
('Cukur + Cuci',                 'Dewasa',    45000, 45, '/images/service-wash.jpg',           'Potong rambut dengan keramas bersih, hair tonic, dan penataan gaya.',                 true),
('Cukur + Cuci + Pijat',         'Dewasa',    55000, 60, '/images/service-massage.jpg',        'Layanan lengkap potong rambut, keramas, pijat pundak dan kepala, serta handuk hangat.', true),
('Hair Styling',                 'Dewasa',    25000, 20, '/images/service-styling.jpg',        'Penataan gaya rambut menggunakan produk pomade atau clay berkualitas.',     false),
-- Anak-anak
('Cukur Biasa (Junior)',         'Anak-anak', 25000, 25, '/images/service-junior.jpg',         'Potongan rambut anak dengan teknik sabar dan nyaman.',                          false),
('Cukur + Cuci (Junior)',        'Anak-anak', 30000, 35, '/images/service-junior-wash.jpg',    'Potong rambut anak plus keramas dengan sampo lembut khusus anak.',              false),
('Cukur + Cuci + Pijat (Junior)','Anak-anak', 40000, 50, '/images/service-junior-massage.jpg', 'Paket potong rambut, keramas, dan relaksasi pijat ringan untuk anak.',        false);

-- 4. SEED GALLERY
INSERT INTO public.gallery (judul, kategori, foto_url, deskripsi) VALUES
('Textured Skin Fade',     'Haircut',  '/images/gallery-fade.jpg',      'Potongan fade bersih dengan tekstur atas modern.'),
('Executive Gentleman Cut','Styling',  '/images/hero-model.jpg',        'Gaya rambut klasik pria eksekutif dengan belahan samping presisi.'),
('Royal Beard Sculpt',     'Beard',    '/images/service-beard.jpg',     'Perawatan jenggot rapi dengan teknik handuk hangat dan razor presisi.'),
('Modern Pompadour',       'Styling',  '/images/gallery-pompadour.jpg', 'Gaya pompadour bervolume dengan low fade bersih di bagian samping.'),
('Textured French Crop',   'Haircut',  '/images/gallery-crop.jpg',      'Potongan French crop bertekstur dengan garis razor tajam.'),
('Studio Atmosphere',      'Interior', '/images/about-interior.jpg',    'Suasana ruang tunggu dan kursi pangkas yang nyaman dan bersih.');
