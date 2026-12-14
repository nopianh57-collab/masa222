-- Template bawaan untuk chat WhatsApp lead di halaman Leads:
-- share katalog paket dan share paket publik. Idempoten agar aman diulang.
insert into public.templates (id, type, title, is_default, data, updated_at)
values
  (
    'lead-share-katalog-paket',
    'lead',
    'Share katalog paket',
    true,
    jsonb_build_object(
      'id', 'lead-share-katalog-paket',
      'type', 'lead',
      'title', 'Share katalog paket',
      'isDefault', true,
      'body', 'Halo {{nama}}, terima kasih sudah menghubungi {{atas_nama}}. Berikut katalog paket foto & video kami: {{katalog}} . Silakan pilih paket yang sesuai, lalu balas chat ini untuk konsultasi jadwal. Salam, {{wa}}.'
    ),
    now()
  ),
  (
    'lead-share-paket-publik',
    'lead',
    'Share paket publik',
    false,
    jsonb_build_object(
      'id', 'lead-share-paket-publik',
      'type', 'lead',
      'title', 'Share paket publik',
      'isDefault', false,
      'body', 'Halo {{nama}}, ini halaman paket publik kami: {{link_paket}} . Semua paket bisa dipesan langsung dari halaman tersebut. Bila butuh rekomendasi untuk {{kategori}} di {{lokasi}} ({{tanggal}}), balas chat ini ya. Salam, {{wa}}.'
    ),
    now()
  )
on conflict (id) do nothing;
