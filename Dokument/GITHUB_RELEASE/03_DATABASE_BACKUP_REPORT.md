# 03 — Laporan Backup Database

## Prosedur

Backup dibuat sebelum perubahan Git menggunakan **SQLite online backup API** (`sqlite3.Connection.backup`) dari koneksi read-only ke database aktif, sehingga snapshot konsisten meskipun backend berjalan. Setelah backup dibuat, file backup dibuka ulang, diperiksa integritas dan foreign key, lalu dihitung SHA256.

## Backup mentah (lokal, tidak diunggah)

- Lokasi lokal: `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/GITHUB_RELEASE/database_backup/nv_demo_raw_20261223.db`
- Waktu backup: 2026-12-23 08:02:28 +0700
- Ukuran: 1.871.872 byte
- SHA256: `b0dec9bdc237d3f3aaa7c060b946d9f96791247da6d6ca63098061391f5ffdc0`
- Integritas: `ok`
- Foreign key check: 0 pelanggaran
- Jumlah tabel: 51, jumlah record per tabel sama dengan database aktif saat audit
- Alasan tidak diunggah: memuat data pribadi pengguna uji (email/telepon), hash password, dan 83 refresh token.

## Salinan sanitized untuk repository

- Lokasi di repository: `Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db`
- Ukuran: 1.835.008 byte
- SHA256: `d505d48779b4702e131cbd91efb648a385c7802c9f14168f188f7fe6da932038`
- Integritas: `ok`
- Foreign key check: 0 pelanggaran
- Jumlah tabel: 51
- Perbedaan jumlah record terhadap backup mentah hanya `refresh_tokens` (83 → 0); seluruh tabel lain identik jumlahnya.

## Metadata pendukung

- `Dokument/GITHUB_RELEASE/database_backup/metadata_20261223.json`
- `Dokument/GITHUB_RELEASE/database_backup/tables_20261223.md`
- `Dokument/GITHUB_RELEASE/database_backup/SHA256SUMS_20261223.txt`

Verifikasi checksum dapat dijalankan dengan:

```bash
sha256sum Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db
```
