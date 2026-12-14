-- Mock data pesanan & klien untuk dashboard (contoh, bukan data nyata).
-- Menghapus placeholder lama lalu mengisi lima pesanan dan lima klien.
-- Idempoten: baris yang sudah ada tidak ditimpa.

delete from public.orders where id = 'W1234567890';
delete from public.clients where id = 'klien-contoh';

insert into public.orders (
  id, order_date, status, total, subtotal, promo_code, discount,
  settlement_amount, settlement_date, customer_phone, customer_name, bride_type,
  customer_email, customer_instagram, event_name, event_type, event_date,
  event_city, event_address, home_address, data
) values
  (
    'W2412100001', '2026-12-10', 'Menunggu', 3500000, 3500000, '', 0,
    0, null, '0812-3456-7801', 'Ayu Lestari & Bagas Prasetyo', 'Langsung',
    'ayu.bagas@example.com', '@ayulestari', 'Pernikahan Ayu & Bagas', 'Wedding', '2027-06-12',
    'Yogyakarta', 'Graha Sabha Pramana, Jl. Bulaksumur', 'Jl. Kaliurang KM 8 No. 21, Sleman',
    '{"id":"W2412100001","date":"2026-12-10","status":"Menunggu","subtotal":3500000,"total":3500000,"promo":{"code":"","discount":0},"settlement":null,"settlementChat":[],"items":["PRE-WEDDING PHOTO & VIDEO · HALF DAY"],"note":"Booking dari form publik, menunggu verifikasi bukti transfer DP.","proof":null,"statusLog":[{"status":"Menunggu","at":"2026-12-10T02:15:00.000Z","by":"Sistem"}],"customer":{"clientId":"klien-081234567801","name":"Ayu Lestari & Bagas Prasetyo","jenisPengantin":"Langsung","phone":"0812-3456-7801","email":"ayu.bagas@example.com","instagram":"@ayulestari","namaAcara":"Pernikahan Ayu & Bagas","jenisAcara":"Wedding","tanggalAcara":"2027-06-12","city":"Yogyakarta","address":"Graha Sabha Pramana, Jl. Bulaksumur","alamatRumah":"Jl. Kaliurang KM 8 No. 21, Sleman"}}'::jsonb
  ),
  (
    'W2412090002', '2026-12-09', 'Menunggu', 3500000, 3500000, '', 0,
    0, null, '0812-3456-7805', 'Kevin Wijaya & Clara Halim', 'Langsung',
    'kevin.clara@example.com', '@clarahalim', 'Intimate Wedding Kevin & Clara', 'Intimate Wedding', '2027-04-24',
    'Surabaya', 'Hotel Majapahit, Jl. Tunjungan No. 65', 'Jl. Manyar Jaya VII No. 12, Surabaya',
    '{"id":"W2412090002","date":"2026-12-09","status":"Menunggu","subtotal":3500000,"total":3500000,"promo":{"code":"","discount":0},"settlement":null,"settlementChat":[],"items":["WEDDING INTIMATE SILVER"],"note":"Konsultasi via WhatsApp, menunggu konfirmasi jadwal akad.","proof":null,"statusLog":[{"status":"Menunggu","at":"2026-12-09T07:45:00.000Z","by":"Sistem"}],"customer":{"clientId":"klien-081234567805","name":"Kevin Wijaya & Clara Halim","jenisPengantin":"Langsung","phone":"0812-3456-7805","email":"kevin.clara@example.com","instagram":"@clarahalim","namaAcara":"Intimate Wedding Kevin & Clara","jenisAcara":"Intimate Wedding","tanggalAcara":"2027-04-24","city":"Surabaya","address":"Hotel Majapahit, Jl. Tunjungan No. 65","alamatRumah":"Jl. Manyar Jaya VII No. 12, Surabaya"}}'::jsonb
  ),
  (
    'W2412080003', '2026-12-08', 'Disetujui', 5500000, 5500000, '', 0,
    0, null, '0812-3456-7802', 'Rina Marlina & Dwi Handoko', 'Langsung',
    'rina.dwi@example.com', '@rinamarlina', 'Resepsi Rina & Dwi', 'Wedding', '2027-05-16',
    'Bandung', 'Gedung Merdeka, Jl. Asia Afrika No. 65', 'Jl. Setiabudi No. 88, Bandung',
    '{"id":"W2412080003","date":"2026-12-08","status":"Disetujui","subtotal":5500000,"total":5500000,"promo":{"code":"","discount":0},"settlement":null,"settlementChat":[],"items":["WEDDING STANDARD"],"note":"DP 50% terverifikasi, jadwal sudah dikunci.","proof":null,"statusLog":[{"status":"Menunggu","at":"2026-12-08T01:20:00.000Z","by":"Sistem"},{"status":"Disetujui","at":"2026-12-08T04:05:00.000Z","by":"Budi Santoso"}],"customer":{"clientId":"klien-081234567802","name":"Rina Marlina & Dwi Handoko","jenisPengantin":"Langsung","phone":"0812-3456-7802","email":"rina.dwi@example.com","instagram":"@rinamarlina","namaAcara":"Resepsi Rina & Dwi","jenisAcara":"Wedding","tanggalAcara":"2027-05-16","city":"Bandung","address":"Gedung Merdeka, Jl. Asia Afrika No. 65","alamatRumah":"Jl. Setiabudi No. 88, Bandung"}}'::jsonb
  ),
  (
    'W2412050004', '2026-12-05', 'Disetujui', 8000000, 8000000, '', 0,
    2000000, '2026-12-09', '0812-3456-7803', 'Nadia Puspita & Fajar Nugroho', 'Langsung',
    'nadia.fajar@example.com', '@nadiapuspita', 'Pernikahan Nadia & Fajar', 'Wedding', '2027-07-03',
    'Jakarta', 'Balai Kartini, Jl. Gatot Subroto Kav. 37', 'Jl. Kemang Selatan VIII No. 5, Jakarta',
    '{"id":"W2412050004","date":"2026-12-05","status":"Disetujui","subtotal":8000000,"total":8000000,"promo":{"code":"","discount":0},"settlement":{"amount":2000000,"date":"2026-12-09","proof":null},"settlementChat":[{"at":"2026-12-09T02:10:00.000Z","channel":"WhatsApp","by":"Budi Santoso","amount":2000000,"text":"Pelunasan sebagian sudah kami terima, terima kasih."}],"items":["WEDDING PREMIUM"],"note":"Pelunasan dibayar bertahap, sisa dilunasi H-3.","proof":null,"statusLog":[{"status":"Menunggu","at":"2026-12-05T03:00:00.000Z","by":"Sistem"},{"status":"Disetujui","at":"2026-12-05T06:30:00.000Z","by":"Budi Santoso"},{"status":"Disetujui","at":"2026-12-09T02:10:00.000Z","by":"Budi Santoso","reason":"Pelunasan sebagian dicatat"}],"customer":{"clientId":"klien-081234567803","name":"Nadia Puspita & Fajar Nugroho","jenisPengantin":"Langsung","phone":"0812-3456-7803","email":"nadia.fajar@example.com","instagram":"@nadiapuspita","namaAcara":"Pernikahan Nadia & Fajar","jenisAcara":"Wedding","tanggalAcara":"2027-07-03","city":"Jakarta","address":"Balai Kartini, Jl. Gatot Subroto Kav. 37","alamatRumah":"Jl. Kemang Selatan VIII No. 5, Jakarta"}}'::jsonb
  ),
  (
    'W2412020005', '2026-12-02', 'Selesai', 2500000, 2500000, '', 0,
    1250000, '2026-12-07', '0812-3456-7804', 'Sinta Maharani & Yoga Pratama', 'Langsung',
    'sinta.yoga@example.com', '@sintamaharani', 'Lamaran Sinta & Yoga', 'Engagement', '2026-12-06',
    'Semarang', 'Restoran Kampoeng Semarang, Jl. Pemuda No. 89', 'Jl. Diponegoro No. 120, Semarang',
    '{"id":"W2412020005","date":"2026-12-02","status":"Selesai","subtotal":2500000,"total":2500000,"promo":{"code":"","discount":0},"settlement":{"amount":1250000,"date":"2026-12-07","proof":null},"settlementChat":[{"at":"2026-12-07T05:25:00.000Z","channel":"WhatsApp","by":"Budi Santoso","amount":1250000,"text":"Pelunasan lunas, file hasil dikirim lewat Google Drive."}],"items":["ENGAGEMENT PLATINUM"],"note":"Acara selesai, seluruh pembayaran lunas.","proof":null,"statusLog":[{"status":"Menunggu","at":"2026-12-02T02:40:00.000Z","by":"Sistem"},{"status":"Disetujui","at":"2026-12-02T06:00:00.000Z","by":"Budi Santoso"},{"status":"Selesai","at":"2026-12-07T05:25:00.000Z","by":"Budi Santoso","reason":"Pelunasan dan bukti transfer dicatat"}],"customer":{"clientId":"klien-081234567804","name":"Sinta Maharani & Yoga Pratama","jenisPengantin":"Langsung","phone":"0812-3456-7804","email":"sinta.yoga@example.com","instagram":"@sintamaharani","namaAcara":"Lamaran Sinta & Yoga","jenisAcara":"Engagement","tanggalAcara":"2026-12-06","city":"Semarang","address":"Restoran Kampoeng Semarang, Jl. Pemuda No. 89","alamatRumah":"Jl. Diponegoro No. 120, Semarang"}}'::jsonb
  )
on conflict (id) do nothing;

insert into public.clients (
  id, name, phone, phone_key, email, instagram, bride_type,
  event_name, event_type, event_date, event_city, event_address, home_address, data
) values
  (
    'klien-081234567801', 'Ayu Lestari & Bagas Prasetyo', '0812-3456-7801', '081234567801',
    'ayu.bagas@example.com', '@ayulestari', 'Langsung',
    'Pernikahan Ayu & Bagas', 'Wedding', '2027-06-12', 'Yogyakarta',
    'Graha Sabha Pramana, Jl. Bulaksumur', 'Jl. Kaliurang KM 8 No. 21, Sleman',
    '{"id":"klien-081234567801","name":"Ayu Lestari & Bagas Prasetyo","phone":"0812-3456-7801","email":"ayu.bagas@example.com","address":"Graha Sabha Pramana, Jl. Bulaksumur","city":"Yogyakarta","instagram":"@ayulestari","jenisPengantin":"Langsung","namaAcara":"Pernikahan Ayu & Bagas","jenisAcara":"Wedding","tanggalAcara":"2027-06-12","alamatRumah":"Jl. Kaliurang KM 8 No. 21, Sleman","notes":"Preferensi konsep outdoor pagi hari."}'::jsonb
  ),
  (
    'klien-081234567802', 'Rina Marlina & Dwi Handoko', '0812-3456-7802', '081234567802',
    'rina.dwi@example.com', '@rinamarlina', 'Langsung',
    'Resepsi Rina & Dwi', 'Wedding', '2027-05-16', 'Bandung',
    'Gedung Merdeka, Jl. Asia Afrika No. 65', 'Jl. Setiabudi No. 88, Bandung',
    '{"id":"klien-081234567802","name":"Rina Marlina & Dwi Handoko","phone":"0812-3456-7802","email":"rina.dwi@example.com","address":"Gedung Merdeka, Jl. Asia Afrika No. 65","city":"Bandung","instagram":"@rinamarlina","jenisPengantin":"Langsung","namaAcara":"Resepsi Rina & Dwi","jenisAcara":"Wedding","tanggalAcara":"2027-05-16","alamatRumah":"Jl. Setiabudi No. 88, Bandung","notes":"Minta tambahan video dokumentasi akad."}'::jsonb
  ),
  (
    'klien-081234567803', 'Nadia Puspita & Fajar Nugroho', '0812-3456-7803', '081234567803',
    'nadia.fajar@example.com', '@nadiapuspita', 'Langsung',
    'Pernikahan Nadia & Fajar', 'Wedding', '2027-07-03', 'Jakarta',
    'Balai Kartini, Jl. Gatot Subroto Kav. 37', 'Jl. Kemang Selatan VIII No. 5, Jakarta',
    '{"id":"klien-081234567803","name":"Nadia Puspita & Fajar Nugroho","phone":"0812-3456-7803","email":"nadia.fajar@example.com","address":"Balai Kartini, Jl. Gatot Subroto Kav. 37","city":"Jakarta","instagram":"@nadiapuspita","jenisPengantin":"Langsung","namaAcara":"Pernikahan Nadia & Fajar","jenisAcara":"Wedding","tanggalAcara":"2027-07-03","alamatRumah":"Jl. Kemang Selatan VIII No. 5, Jakarta","notes":"Pelunasan dibayar bertahap."}'::jsonb
  ),
  (
    'klien-081234567804', 'Sinta Maharani & Yoga Pratama', '0812-3456-7804', '081234567804',
    'sinta.yoga@example.com', '@sintamaharani', 'Langsung',
    'Lamaran Sinta & Yoga', 'Engagement', '2026-12-06', 'Semarang',
    'Restoran Kampoeng Semarang, Jl. Pemuda No. 89', 'Jl. Diponegoro No. 120, Semarang',
    '{"id":"klien-081234567804","name":"Sinta Maharani & Yoga Pratama","phone":"0812-3456-7804","email":"sinta.yoga@example.com","address":"Restoran Kampoeng Semarang, Jl. Pemuda No. 89","city":"Semarang","instagram":"@sintamaharani","jenisPengantin":"Langsung","namaAcara":"Lamaran Sinta & Yoga","jenisAcara":"Engagement","tanggalAcara":"2026-12-06","alamatRumah":"Jl. Diponegoro No. 120, Semarang","notes":"Klien lama, sudah dua kali memakai layanan."}'::jsonb
  ),
  (
    'klien-081234567805', 'Kevin Wijaya & Clara Halim', '0812-3456-7805', '081234567805',
    'kevin.clara@example.com', '@clarahalim', 'Langsung',
    'Intimate Wedding Kevin & Clara', 'Intimate Wedding', '2027-04-24', 'Surabaya',
    'Hotel Majapahit, Jl. Tunjungan No. 65', 'Jl. Manyar Jaya VII No. 12, Surabaya',
    '{"id":"klien-081234567805","name":"Kevin Wijaya & Clara Halim","phone":"0812-3456-7805","email":"kevin.clara@example.com","address":"Hotel Majapahit, Jl. Tunjungan No. 65","city":"Surabaya","instagram":"@clarahalim","jenisPengantin":"Langsung","namaAcara":"Intimate Wedding Kevin & Clara","jenisAcara":"Intimate Wedding","tanggalAcara":"2027-04-24","alamatRumah":"Jl. Manyar Jaya VII No. 12, Surabaya","notes":"Menunggu konfirmasi jadwal akad."}'::jsonb
  )
on conflict (id) do nothing;
