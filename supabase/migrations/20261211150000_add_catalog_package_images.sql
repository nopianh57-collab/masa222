-- Gambar kartu katalog kini berupa galeri (maks. 10 foto) yang digeser
-- horizontal pada kartu halaman publik /katalog-paket.
-- Kolom `image` tetap dipertahankan sebagai sampul (foto pertama).
alter table public.catalog_packages
  add column if not exists images jsonb not null default '[]'::jsonb;

-- Isi awal: pakai gambar yang sudah ada sebagai foto pertama galeri.
update public.catalog_packages
set images = jsonb_build_array(image)
where (images is null or images = '[]'::jsonb)
  and image is not null
  and image <> '';
