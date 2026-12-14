-- Hapus fitur Layanan: tabel categories tidak lagi dipakai aplikasi.
-- RLS, policy, dan grant ikut terhapus bersama tabelnya.
drop table if exists public.categories;
