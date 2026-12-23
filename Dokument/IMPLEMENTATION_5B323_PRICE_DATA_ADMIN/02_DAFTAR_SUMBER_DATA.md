# 02 — Daftar Sumber Data

Artefak: `artifacts/sumber_data_5b323.csv` (9 baris sumber).

| ID | Sumber | Jenis | Tanggal data | Baris | Status penggunaan |
|---|---|---|---|---|---|
| SRC-5B323-01 | SISKAPERBAPO Jatim (Disperindag Jatim) — `siskaperbapo.jatimprov.go.id/harga/tabel?kabkota=madiunkab&tanggal=2026-12-21` | Portal resmi pemerintah provinsi (scraper existing) | 2026-12-21 | 105 (Kab. Madiun 42, Kota Madiun 63) | Sumber resmi primer harga bahan; termasuk komoditas non-pangan yang tidak dipaksakan ke resep |
| SRC-5B323-02 | MenuKuliner.net — Nasi Pecel & Soto Bu Siti, Buluh, Madiun | Agregator publik (harga delivery) | 2026-12-15 | 11 | Sekunder; belum diverifikasi admin |
| SRC-5B323-03 | MenuKuliner.net — Warung Nasi Pecel Mbk Sri, Wungu, Kab. Madiun | Agregator publik | 2026-12-15 | 15 | Sekunder; belum diverifikasi |
| SRC-5B323-04 | MenuKuliner.net — Warung Dama, Mangu Harjo, Madiun | Agregator publik | 2026-12-15 | 23 | Sekunder; belum diverifikasi |
| SRC-5B323-05 | MenuKuliner.net — Depot Nasi Pecel Bu Sul, Madiun | Agregator publik | 2026-12-15 | 29 | Sekunder; belum diverifikasi |
| SRC-5B323-06 | MenuKuliner.net — Warung SORASEM, Madiun | Agregator publik | 2026-12-15 | 14 | Sekunder; belum diverifikasi |
| SRC-5B323-07 | MenuKuliner.net — Warung Bento, Alun-Alun, Madiun | Agregator publik | 2026-12-15 | 31 | Sekunder; belum diverifikasi |
| SRC-5B323-08 | MenuKuliner.net — Warung 46 Soto Ayam dan Gado-Gado, Kota Madiun | Agregator publik | 2026-12-15 | 15 | Sekunder; belum diverifikasi |
| SRC-5B323-EXISTING | DatasetV2 FINAL + Perbup Madiun (data existing DB) | Baseline dataset | 2023-01-01 s.d. 2026-12-19 | 73 | Tidak diubah pada stage ini |

## Catatan akses & batasan
- Akses halaman sumber dilakukan 2026-12-22 secara wajar (tanpa login, user-agent browser); halaman MenuKuliner menyatakan "Diperbarui pada 15 Desember 2026" sehingga `source_date=2026-12-15`, sedangkan `collected_at=2026-12-22T17:00:00`.
- Harga MenuKuliner adalah harga **delivery/aplikasi** yang diagregasi dari halaman publik; bisa berbeda dari harga dine-in. Karena itu semua baris berstatus `UNVERIFIED` dan diberi catatan.
- Endpoint tabel SISKAPERBAPO memerlukan sesi/CSRF token; verifikasi manual dengan sesi+cookie berhasil mengambil tabel 21 Desember 2026 dan cocok dengan data tersimpan (contoh Beras Medium Rp13.175/kg, Telur Ayam Ras Rp27.250/kg, Gula Rp17.000/kg). Scraper otomatis existing yang tidak mengirim CSRF menghasilkan HTTP 403 (dicatat sebagai kendala 16).
- Tidak ada harga, sumber, atau tanggal yang dikarang. Bila tanggal sumber tidak tersedia, `source_date` dibiarkan `NULL` (tidak memakai tanggal pengambilan).
