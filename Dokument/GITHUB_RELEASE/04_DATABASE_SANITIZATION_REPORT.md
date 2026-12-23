# 04 — Laporan Sanitasi Database

## Alasan

Database aktif `/home/amputra/.nutrivillage/nv_demo.db` mengandung data yang tidak boleh dibagikan:

- Email & nomor telepon pengguna uji (user 4–7)
- Hash password pengguna
- 83 baris `refresh_tokens` (hash token sesi)
- NIP petugas SPPG contoh

Sanitasi dilakukan pada **salinan** hasil backup, bukan pada database aktif.

## Tindakan sanitasi pada salinan

1. User non-demo (ID 4–7): `name` dinetralkan menjadi `Pengguna Demo 4..7`, `email` menjadi `user4@demo.invalid` s.d. `user7@demo.invalid`, `phone=NULL`.
2. Hash password user 4–7 diset ke hash akun demo terdokumentasi (user 1) agar salinan tetap dapat dipakai untuk development.
3. Nama anggota keluarga milik user 4–7 (`family_members.name`) dinetralkan menjadi `Anggota Demo 4..7`.
4. Seluruh nomor telepon pada tabel `users` dikosongkan.
5. `sppg_officers.nip` diganti placeholder `000000000000000000`.
6. Seluruh 83 baris `refresh_tokens` dihapus (semua sesi lama tidak valid).
7. `VACUUM` dijalankan pada salinan sanitized untuk membangun ulang file dan membuang sisa halaman terhapus.

## Data yang dipertahankan

- Struktur 51 tabel, foreign key, dan seluruh relasi.
- Data resep, bahan, gizi, harga, pasar, rekomendasi, rencana makan, riwayat, dan dataset import Stage 5B.3.23/5B.3.24.
- Akun demo yang memang terdokumentasi (`keluarga@nutrivillage.id`, `admin@nutrivillage.id`, `sppg@nutrivillage.id`, serta `keluarga2@nutrivillage.id`) agar reproduksi alur demo tetap mungkin.
- Nama warung/alamat vendor publik dari dataset harga pasar (data publik, bukan data pribadi pengguna).

## Hasil verifikasi

- `PRAGMA integrity_check`: `ok`
- `PRAGMA foreign_key_check`: 0 pelanggaran
- `refresh_tokens`: 0 baris
- `users.phone` non-null: 0
- Scan pola email/telepon pada seluruh tabel: 0 temuan
- Perbedaan jumlah record hanya pada `refresh_tokens` (83 → 0)
- Koneksi SQLAlchemy ke salinan sanitized berhasil; query data mengembalikan 177 resep, 120 `DEVELOPMENT_CALCULATION`, 147 harga `approved`, dan bobot SAW `system_config` tetap 0.40/0.30/0.15/0.15.

## Status database aktif

Database aktif tidak diubah, tidak dihapus, dan tidak diinisialisasi ulang.
