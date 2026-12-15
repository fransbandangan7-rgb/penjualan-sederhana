# Penjualan Sederhana

Final Project Pemrograman Web — aplikasi pencatatan penjualan dinamis yang terhubung ke database dan dapat diakses online.

**Mata kuliah:** Pemrograman Web — Statistika, Universitas Sulawesi Barat

**Anggota kelompok:**

| Nama | NIM |
|------|-----|
| Frans Bandangan | E0225307 |
| Nurmaulinda | E0225010 |
| Salman | E0225308 |

**Link web:** https://penjualan-sederhana.vercel.app

## Struktur File

- `index.html` : struktur halaman
- `style.css` : desain & responsif
- `app.js` : logika aplikasi (diskon, CRUD, rekap, ekspor CSV, koneksi Supabase)
- `config.js` : URL & anon key Supabase
- `supabase.sql` : skema tabel database

## Fitur

- Tambah, lihat, ubah (edit), dan hapus transaksi (CRUD) yang tersimpan di database
- Diskon otomatis: beli ≥5 mendapat 5%, beli ≥10 mendapat 10%
- Ringkasan: total pendapatan, jumlah transaksi, barang terjual, rata-rata, dan transaksi terbesar
- Rekap penjualan per barang dan per kategori
- Pencarian, filter kategori, dan pengurutan kolom tabel
- Ekspor data ke CSV
- Mode terang/gelap dan tampilan responsif

## Teknologi

| Teknologi | Fungsi |
|-----------|--------|
| HTML | Struktur halaman website |
| CSS | Desain antarmuka dan responsivitas |
| JavaScript | Interaksi dan logika aplikasi |
| Supabase | Database dan penyimpanan data |
| GitHub | Repository source code |
| Vercel | Deployment dan publikasi website |

## Struktur Database

Tabel `transaksi`: `id`, `nama`, `kategori`, `harga`, `jumlah`, `diskon`, `total`, `created_at`. Skema lengkap ada di `supabase.sql`.

## Menjalankan Secara Lokal

1. Clone repository ini.
2. Isi `SUPABASE_URL` dan `SUPABASE_KEY` (anon public key) di dalam `config.js`.
3. Buka `index.html` di browser.

## Deploy

1. Unggah semua file ke repository GitHub.
2. Hubungkan repository ke Vercel (**Add New → Project → Deploy**).
3. Setiap commit baru ke branch `main` otomatis dipublikasikan ulang.
