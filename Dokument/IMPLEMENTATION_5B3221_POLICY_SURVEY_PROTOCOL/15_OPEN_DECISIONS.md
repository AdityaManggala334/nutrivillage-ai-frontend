# 15 — Daftar Keputusan Terbuka

Status: semua butir di bawah **terbuka / NEEDS_USER_APPROVAL** kecuali dinyatakan lain | Artefak: `artifacts/open_decisions.csv`

## 1. Keputusan kebijakan (DEC-01 s.d. DEC-08)
| ID | Pokok | Rekomendasi | Status | Menunggu |
|---|---|---|---|---|
| DEC-01 | Masa berlaku harga | 90 hari; lewat → EXPIRED/riwayat | NEEDS_USER_APPROVAL | Keputusan produk & beban survei ulang |
| DEC-02 | Pencatat vs verifikator | Berbeda; REVIEWED vs VERIFIED; pengecualian diaudit | NEEDS_USER_APPROVAL | Penunjukan personel & aturan verifikasi |
| DEC-03 | Retensi bukti & privasi | Bukti privat, retensi 12 bulan, metadata tetap | NEEDS_USER_APPROVAL | Persetujuan retensi & prosedur |
| DEC-04 | Migration aditif | Tunda; backup/preflight/validasi/uji terisolasi | NEEDS_USER_APPROVAL | Persetujuan prinsip & stage implementasi |
| DEC-05 | RBAC | Least privilege; SPPG baca-saja; bukti terbatas | NEEDS_USER_APPROVAL | Penetapan peran/akun |
| DEC-06 | Statistik harga | Tanpa mean/median di pilot; rentang hanya sebanding | NEEDS_USER_APPROVAL | Protokol analisis & syarat sampel |
| DEC-07 | Penempatan UI | Halaman khusus, label DISPLAY_ONLY | NEEDS_USER_APPROVAL | Persetujuan desain UI (stage implementasi) |
| DEC-08 | Metode survei primer | KOMBINASI; transaksi opsional; daring bukan pengganti | NEEDS_USER_APPROVAL | Persetujuan protokol & pelatihan |

## 2. Keputusan pelaksanaan pilot
| ID | Pokok | Usulan | Status |
|---|---|---|---|
| PILOT-01 | Opsi desain & jumlah sampel | Opsi A (pilot kecil); jumlah final disetujui pengguna | NEEDS_USER_APPROVAL |
| PILOT-02 | Lokasi/kecamatan pilot | Min. 1 kecamatan per wilayah; daftar final disetujui | NEEDS_USER_APPROVAL |
| PILOT-03 | Personel & pelatihan | 1 enumerator + 1 verifikator berbeda; kode anonim; latihan singkat | NEEDS_USER_APPROVAL |
| PILOT-04 | Formulir, bukti, jadwal | Formulir final, penyimpanan bukti siap, jadwal tidak tumpang tindih | NEEDS_USER_APPROVAL |

## 3. Keputusan lain yang mungkin muncul
- Retensi metadata non-pribadi & prosedur hapus (terkait DEC-03).
- Kriteria konfirmasi independen untuk `VERIFIED` (terkait DEC-02).
- Ambang kecukupan sampel untuk statistik di masa depan (terkait DEC-06).
- Saluran pengaduan/koreksi pemilik warung (terkait privasi).

## 4. Cara menutup keputusan
- Pengguna memberikan persetujuan eksplisit per ID (boleh dengan perubahan).
- Stage ini tidak mengubah status menjadi `APPROVED` tanpa pernyataan pengguna.
- Setelah disetujui, dokumen terkait (formulir, SOP, checklist) diperbarui di stage lanjutan dan dicatat di log.
