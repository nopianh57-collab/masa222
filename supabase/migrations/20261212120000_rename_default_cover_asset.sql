-- Rename aset sampul default dari "Desain tanpa judul.png" (nama ekspor mentah,
-- ber-spasi) menjadi "masa-poto-cover.png" yang deskriptif. Perbarui nilai yang
-- sudah tersimpan agar tidak lagi menunjuk berkas yang tidak ada.

alter table wedding_event_pages
  alter column cover_image set default '/masa-poto-cover.png';

update wedding_event_pages
set cover_image = '/masa-poto-cover.png'
where cover_image = '/Desain%20tanpa%20judul.png';

update app_settings
set data = replace(data::text, '/Desain%20tanpa%20judul.png', '/masa-poto-cover.png')::jsonb
where strpos(data::text, '/Desain%20tanpa%20judul.png') > 0;
