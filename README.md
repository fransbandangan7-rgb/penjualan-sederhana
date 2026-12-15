# Penjualan Sederhana

Final Project Pemrograman Web — aplikasi pencatatan penjualan dinamis yang terhubung ke database dan dapat diakses online.

**Pembuat:** **Anggota kelompok:**

- Frans Bandangan (NIM E0225307)
- Nurmaulinda (NIM E0225010)
- Salman (NIM E0225308)

Statistika, Universitas Sulawesi Barat

**Link web:** https://penjualan-sederhana.vercel.app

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

Tabel `transaksi`: `id`, `nama`, `kategori`, `harga`, `jumlah`, `diskon`, `total`, `created_at`.

## Menjalankan Secara Lokal

1. Clone repository ini.
2. Isi `SUPABASE_URL` dan `SUPABASE_KEY` (anon public key) di dalam `index.html`.
3. Buka `index.html` di browser.
