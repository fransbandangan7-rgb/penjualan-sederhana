-- Skema tabel Aplikasi Penjualan Sederhana
-- Jalankan di Supabase: SQL Editor > New query > Run

create table if not exists public.transaksi (
  id         bigint generated always as identity primary key,
  nama       text    not null,
  kategori   text    not null default 'Lainnya',
  harga      numeric not null check (harga > 0),
  jumlah     integer not null check (jumlah >= 1),
  diskon     integer not null default 0,
  total      numeric not null,
  created_at timestamptz not null default now()
);

alter table public.transaksi enable row level security;

-- Akses publik (anon) untuk keperluan tugas
create policy "anon select" on public.transaksi for select to anon using (true);
create policy "anon insert" on public.transaksi for insert to anon with check (true);
create policy "anon update" on public.transaksi for update to anon using (true) with check (true);
create policy "anon delete" on public.transaksi for delete to anon using (true);
