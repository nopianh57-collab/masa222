-- Tambahan template bawaan untuk chat WhatsApp lead di halaman Leads.
-- Idempoten agar aman diulang dan tidak menimpa perubahan admin.
insert into public.templates (id, type, title, is_default, data, updated_at)
values
  (
    'lead-perkenalan',
    'lead',
    'Perkenalan & tanya kebutuhan',
    false,
    jsonb_build_object(
      'id', 'lead-perkenalan',
      'type', 'lead',
      'title', 'Perkenalan & tanya kebutuhan',
      'isDefault', false,
      'body', 'Halo {{nama}}, saya dari {{atas_nama}}. Terima kasih sudah menghubungi kami. Boleh dibagikan detail acaranya (kategori, tanggal, dan lokasi) agar kami bisa merekomendasikan paket yang paling sesuai? — {{wa_admin}}.'
    ),
    now()
  ),
  (
    'lead-follow-up',
    'lead',
    'Follow-up lead',
    false,
    jsonb_build_object(
      'id', 'lead-follow-up',
      'type', 'lead',
      'title', 'Follow-up lead',
      'isDefault', false,
      'body', 'Halo {{nama}}, kami ingin menindaklanjuti pertanyaan Anda untuk {{kategori}} di {{lokasi}} ({{tanggal}}). Apakah ada yang bisa kami bantu? Kami siap membantu memilih paket foto & video yang sesuai. — {{atas_nama}}'
    ),
    now()
  ),
  (
    'lead-penawaran-paket',
    'lead',
    'Penawaran paket & promo',
    false,
    jsonb_build_object(
      'id', 'lead-penawaran-paket',
      'type', 'lead',
      'title', 'Penawaran paket & promo',
      'isDefault', false,
      'body', 'Halo {{nama}}, berikut penawaran paket untuk acara {{kategori}} Anda. Silakan lihat katalog paket di {{katalog}} dan halaman pemesanan {{link_paket}} . Bila ada paket yang cocok, balas chat ini agar kami bantu kunci jadwalnya. — {{atas_nama}}'
    ),
    now()
  ),
  (
    'lead-konfirmasi-jadwal',
    'lead',
    'Konfirmasi jadwal',
    false,
    jsonb_build_object(
      'id', 'lead-konfirmasi-jadwal',
      'type', 'lead',
      'title', 'Konfirmasi jadwal',
      'isDefault', false,
      'body', 'Halo {{nama}}, jadwal {{kategori}} pada {{tanggal}} di {{lokasi}} sudah kami catat. Mohon konfirmasi kesediaan waktunya, lalu kami lanjutkan proses pemesanan. Terima kasih. — {{atas_nama}}'
    ),
    now()
  ),
  (
    'lead-terima-kasih',
    'lead',
    'Ucapan terima kasih (deal)',
    false,
    jsonb_build_object(
      'id', 'lead-terima-kasih',
      'type', 'lead',
      'title', 'Ucapan terima kasih (deal)',
      'isDefault', false,
      'body', 'Halo {{nama}}, terima kasih telah mempercayakan momen {{kategori}} Anda kepada {{atas_nama}}. Kami akan menghubungi kembali menjelang hari acara untuk detail teknis. Sampai jumpa di {{tanggal}}!'
    ),
    now()
  ),
  (
    'lead-form-konsultasi',
    'lead',
    'Kirim form konsultasi',
    false,
    jsonb_build_object(
      'id', 'lead-form-konsultasi',
      'type', 'lead',
      'title', 'Kirim form konsultasi',
      'isDefault', false,
      'body', 'Halo {{nama}}, agar data acara Anda lebih lengkap, silakan isi form konsultasi berikut: {{form}} . Setelah terkirim, tim kami akan segera menghubungi Anda. Terima kasih. — {{atas_nama}}'
    ),
    now()
  )
on conflict (id) do nothing;
