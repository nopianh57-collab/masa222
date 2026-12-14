# Pesanan & data klien — alur kerja

Dokumen ini mendeskripsikan alur kerja halaman Pesanan (`/dashboard/orders`),
halaman detail, form pesanan, dan invoice. **Halaman Klien sudah dihapus**;
data klien kini dikelola langsung dari pesanan.

## 1. Ringkasan

- **Satu halaman pengelolaan:** `/dashboard/orders` adalah satu-satunya tempat
  membuat, mencari, memfilter, memeriksa bukti transfer, menyetujui/menolak,
  membuka detail, chat pelunasan, dan menghapus pesanan.
- **Data klien menyatu dengan pesanan.** Klien tidak lagi punya halaman
  sendiri. Saat pesanan disetujui, data pengantin (nama, WhatsApp, email,
  Instagram, acara, alamat) disimpan sebagai data klien dan dipakai untuk
  mengisi otomatis form pesanan berikutnya.
- **Halaman detail** menampilkan seluruh seksi sekaligus dari atas ke bawah,
  **tanpa tab**.
- **`/dashboard/klien` dan semua sub-URL-nya dialihkan** (redirect) ke
  `/dashboard/orders`, jadi tautan lama tidak menghasilkan 404.

## 2. Halaman Pesanan — `/dashboard/orders`

### Fitur

- **Head actions:** `Ekspor CSV`, `Tambah pesanan manual`, `Buat pesanan dari
  paket`.
- **Ringkasan (MiniStats):** total pesanan, menunggu, disetujui, selesai, DP
  diterima, pelunasan H-3.
- **Filter:** pencarian (ID booking, nama pemesan, paket/item), rentang
  tanggal (Dari/Sampai, 7 hari terakhir, 30 hari terakhir, bulan ini), dan
  chip status (Semua, Menunggu, Disetujui, Selesai, Ditolak, Dibatalkan).
- **Tabel pesanan:** ID Booking, Pengantin & Kontak, Acara & Lokasi, Tgl
  Pesan, Paket / Item, Total, Promo, DP 50%, Status, Aksi.
- **Aksi per baris:**
  - `Detail` → `/dashboard/orders/:id`.
  - `Ubah pesanan` → `/dashboard/orders/:id/ubah`.
  - `Setujui pembayaran` dan `Tolak pesanan` — hanya muncul untuk pesanan
    berstatus **Menunggu** (`ORDER_PENDING`).
  - `Chat pelunasan` → modal chat pelunasan. Hanya muncul untuk pesanan
    **Disetujui** atau **Selesai** yang masih punya sisa pelunasan.
  - `Hapus pesanan` → konfirmasi, lalu hapus pesanan.
- **Notifikasi:** simpan, setujui, tolak, hapus, dan ekspor CSV menampilkan
  notifikasi sukses; jika ekspor tidak punya baris, muncul peringatan.
- **Pratinjau bukti transfer:** thumbnail bukti muncul di kolom ID Booking
  untuk pesanan yang memiliki bukti (`order.proof`); modal pratinjau
  menampilkan bukti dan tombol `Setujui pembayaran` (tombol setuju di modal
  hanya muncul jika status masih **Menunggu**).
- **Empty state:** tombol `Buat pesanan dari paket` untuk mulai membuat
  pesanan.

### Tambah pesanan manual

`Tambah pesanan manual` membuka form pesanan baru
(`/dashboard/orders/baru`). Form berisi data pesanan (ID otomatis, tanggal,
status, subtotal, item, bukti transfer), data pengantin & acara, promo,
pelunasan, dan template pesan WhatsApp.

- **Pilih klien (opsional):** memilih klien yang sudah ada akan mengisi
  otomatis nama, WhatsApp, email, Instagram, jenis pengantin, nama/jenis/
  tanggal acara, kota, alamat gedung, dan alamat rumah.
- **Isi manual:** semua kolom tetap bisa diisi/diubah tanpa memilih klien.
- Tanggal pesanan baru otomatis memakai tanggal hari ini saat form dibuka.
- Tombol `Batal` kembali ke `/dashboard/orders`. Setelah disimpan, muncul
  notifikasi sukses lalu kembali ke daftar pesanan.

### Buat pesanan dari paket

Membuka modal pemilihan paket dari katalog. Modal bisa ditutup tanpa
mengubah data. Setiap kali dibuka ulang, pilihan paket, data pengantin,
promo, dan bukti transfer direset sehingga tidak ada sisa isian lama.

### Siklus data klien

- Pesanan berstatus **Menunggu** belum membuat data klien.
- Saat pesanan **disetujui**, sistem membuat/memperbarui data klien dari data
  pengantin pesanan tersebut.
- Data klien dipakai ulang oleh pemilih klien di form pesanan dan form invoice
  agar data pengantin tidak perlu diketik dua kali.
- Karena halaman Klien sudah dihapus, data klien tidak bisa lagi diubah dari
  halaman terpisah; perubahan dilakukan lewat pesanan terkait.

## 3. Halaman detail — tanpa tab

Semua halaman detail memakai komponen `DetailPage` yang menampilkan setiap
seksi secara berurutan (judul seksi + tabel/daftar isi). Tidak ada tombol tab
dan tidak ada perpindahan tab; pembaca menggulir halaman dari atas ke bawah.

Detail pesanan menampilkan: Data Booking, Pengantin & Acara; Item &
pembayaran; Riwayat chat pelunasan; Riwayat status; Detail chat WhatsApp.
Aksi yang tersedia: `Kembali ke pesanan`, salin/kirim pesan WhatsApp,
`Buka invoice`, dan `Ubah pesanan`.

## 4. Form pesanan & invoice

- Form pesanan: `/dashboard/orders/baru` dan `/dashboard/orders/:id/ubah`.
- Form invoice: `/dashboard/orders/:id/invoice/ubah`.
- Tampilan invoice A4: `/dashboard/orders/:id/invoice`.
- Tombol `Batal` pada form dan tombol `Tutup` pada modal kembali ke
  `/dashboard/orders`.
- **Pratinjau invoice** (di modal chat pelunasan maupun form invoice)
  menampilkan dokumen A4 yang diskalakan mengikuti lebar modal, sehingga
  seluruh isi invoice terlihat utuh tanpa terpotong atau perlu digeser
  mendatar. Saat dicetak, dokumen dikirim dalam ukuran A4 penuh.

## 5. Alur navigasi

```
/dashboard/orders (satu-satunya halaman pengelolaan pesanan & data klien)
   │  Ekspor CSV
   │  Tambah pesanan manual ─► /dashboard/orders/baru ─► Batal ─► /dashboard/orders
   │  Buat pesanan dari paket ─► modal katalog (buka/tutup tanpa ubah data)
   │  Detail (baris) ─► /dashboard/orders/:id ─► Kembali ke pesanan
   │      Buka invoice ─► /dashboard/orders/:id/invoice
   │      Ubah pesanan ─► /dashboard/orders/:id/ubah ─► Batal ─► /dashboard/orders
   │  Ubah pesanan (baris) ─► /dashboard/orders/:id/ubah
   │  Chat pelunasan ─► modal chat pelunasan (Disetujui/Selesai, sisa > 0)
   │  Hapus pesanan ─► konfirmasi hapus

/dashboard/klien* (URL lama, dipertahankan) ─► redirect ─► /dashboard/orders
```

## 6. Batasan akses

1. **Setujui / tolak** hanya tersedia untuk pesanan berstatus **Menunggu**
   (`ORDER_PENDING`). Untuk status lain (Disetujui, Selesai, Ditolak,
   Dibatalkan) tombol setuju/tolak tidak dirender, termasuk tombol
   `Setujui pembayaran` di modal bukti transfer.
2. **Pratinjau bukti transfer** hanya muncul untuk pesanan yang memiliki
   `order.proof` (file bukti transfer).
3. **Alur bukti transfer**: unggah bukti → tinjau pratinjau → setujui/tolak.
   Setelah status berubah dari Menunggu, tombol setujui/tolak hilang.
4. Halaman detail bersifat baca-saja untuk data; aksi yang tersedia di detail
   pesanan adalah salin/kirim pesan WhatsApp, `Buka invoice`, dan
   `Ubah pesanan`.
5. Tidak ada lagi pengelolaan klien terpisah: pembuatan/penghapusan klien
   mengikuti siklus pesanan.
