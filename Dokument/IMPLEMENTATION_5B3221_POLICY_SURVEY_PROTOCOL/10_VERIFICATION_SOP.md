# 10 — SOP Verifikasi Data

Status: **DRAF SOP — BELUM DILAKSANAKAN** | Artefak: `artifacts/verification_checklist.csv` | Terkait: DEC-02, `11_DATA_QUALITY_GATE.md`

## 1. Prinsip
- Data awal selalu `UNVERIFIED`; formulir lengkap **tidak otomatis** berarti terverifikasi.
- Verifikator idealnya berbeda dari pencatat (DEC-02); pengecualian wajib dicatat dan diaudit, dan data tidak boleh diklaim `VERIFIED` bila ditinjau orang yang sama.
- Verifikator memeriksa, bukan mengedit isi observasi; koreksi dilakukan pencatat melalui observasi baru (referensi `correction_of_observation_id`).
- Setiap keputusan dan alasan tercatat untuk audit.

## 2. Enam status dan maknanya
| Status | Jenis | Arti | Tampil publik? |
|---|---|---|---|
| `UNVERIFIED` | Baris (disimpan) | Baru dicatat atau dikembalikan untuk perbaikan; belum diperiksa | Tidak |
| `REVIEWED` | Baris (disimpan) | Sudah diperiksa verifikator dan lolos pemeriksaan dasar, belum memenuhi kriteria VERIFIED | Dapat dipertimbangkan tampil dengan label jujur (status `REVIEWED`) |
| `VERIFIED` | Baris (disimpan) | Memenuhi kriteria verifikasi independen | Dapat dipertimbangkan tampil sebagai terverifikasi |
| `REJECTED` | Baris (disimpan) | Ditolak dengan `rejection_reason`; disimpan untuk audit | Tidak |
| `EXPIRED` | Efektif (turunan) | Masa berlaku DEC-01 habis atau warung tutup/menu berubah | Hanya sebagai riwayat berlabel tanggal |
| `NOT_AVAILABLE` | Tampilan | Tidak ada observasi layak untuk ditampilkan | Ditampilkan sebagai "Belum tersedia" |

Catatan: `UNVERIFIED` tidak boleh tampil seolah terverifikasi. `EXPIRED` dan `NOT_AVAILABLE` tidak disimpan sebagai nilai `verification_status`.

## 3. Transisi status yang diizinkan
| Dari | Ke | Pemicu | Aktor | Syarat |
|---|---|---|---|---|
| (baru) | `UNVERIFIED` | Enumerator menyerahkan observasi | Enumerator | Formulir terisi; bukti dirujuk |
| `UNVERIFIED` | `REVIEWED` | Lolos pemeriksaan dasar (V-01 s.d. V-17) | Verifikator | Verifikator berbeda dari enumerator (kecuali pengecualian tercatat); privasi CLEAR/REDACTED |
| `UNVERIFIED` | `REJECTED` | Gagal syarat wajib | Verifikator | `rejection_reason` terisi |
| `UNVERIFIED` | `UNVERIFIED` (dikembalikan) | Perlu perbaikan | Verifikator | Catatan perbaikan tercatat; bukan status baru |
| `REVIEWED` | `VERIFIED` | Kriteria verifikasi independen terpenuhi | Verifikator | Kriteria bagian 6 terpenuhi |
| `REVIEWED` | `REJECTED` | Ditemukan cacat setelah pemeriksaan | Verifikator | Alasan wajib |
| `REVIEWED`/`VERIFIED` | `EXPIRED` (efektif) | Lewat masa berlaku DEC-01 atau warung tutup/menu berubah | Sistem/verifikator | Dihitung/ditandai; `verification_status` tidak diubah |
| `REJECTED` | (koreksi) | Pencatat membuat observasi baru | Pencatat | Baris lama tetap `REJECTED` |

Perubahan status tidak menghapus baris lama; riwayat tercatat di `market_price_status_history` (rancangan).

## 4. Alasan penolakan (wajib saat `REJECTED`)
`HARGA_TIDAK_JELAS`, `MENU_TIDAK_DAPAT_DIIDENTIFIKASI`, `LOKASI_TIDAK_JELAS`, `PORSI_TIDAK_JELAS`, `SUMBER_TIDAK_DAPAT_DIVERIFIKASI`, `BUKTI_TIDAK_SESUAI`, `DUPLIKASI`, `TANGGAL_TIDAK_VALID`, `INFORMASI_KONTRADIKTIF`, `MASALAH_PRIVASI`.

Alasan dipilih sesuai temuan utama; detail tambahan di `notes`.

## 5. Langkah pemeriksaan verifikator
1. **Kelengkapan**: field wajib A–G terisi; kode/tanggal valid (V-01 s.d. V-06).
2. **Kualitas harga**: harga bulat > 0, satuan dan kondisi konsisten, sesuai bukti/konfirmasi (V-07).
3. **Porsi**: deskripsi jelas; NULL pada berat/item_count tidak diubah 0; metode ukur konsisten (V-08).
4. **Metode dan bukti**: `observation_method` sesuai `evidence_type`; bukti ada dan sesuai (V-09, V-10).
5. **Privasi**: tidak ada wajah/data pribadi; status privasi CLEAR/REDACTED; jika PENDING/REJECTED, kembalikan atau tolak dengan `MASALAH_PRIVASI` (V-11).
6. **Duplikasi**: bandingkan vendor/menu/tanggal/harga/porsi/metode; duplikat eksak ditolak; variasi berbeda bukan duplikat (V-12).
7. **Wilayah**: hanya `MADIUN_LOCAL` (Kabupaten/Kota Madiun); data luar/proxy ditolak atau dikeluarkan (V-13).
8. **Konsistensi**: tidak ada informasi kontradiktif antarbagian (V-14).
9. **Pemisahan tugas**: verifikator ≠ enumerator; periksa log pengecualian (V-15).
10. **Keputusan**: tetapkan `REVIEWED`, `VERIFIED`, `REJECTED`, atau kembalikan `UNVERIFIED`; isi `verifier_code`, `verification_date`, `rejection_reason` bila perlu (V-16, V-17).
11. **Kontrol akhir**: checklist lengkap ditandatangani/dicatat (V-18).

Checklist rinci: `artifacts/verification_checklist.csv`.

## 6. Kriteria `VERIFIED`
`VERIFIED` hanya diberikan bila **semua** terpenuhi:
- Verifikator berbeda dari pencatat (atau pengecualian tercatat dan diaudit, namun dalam hal pengecualian data tidak boleh `VERIFIED`).
- Bukti dapat ditelusuri dan sesuai dengan harga/porsi/menu.
- Tidak ada kontradiksi; tidak ada duplikat; privasi CLEAR/REDACTED.
- Data berada di wilayah cakupan.
- Ada konfirmasi independen yang memadai (mis. kedua verifikator menyetujui atau konfirmasi ulang ke warung) sesuai protokol yang disetujui.

Bila kriteria ini belum terpenuhi tetapi pemeriksaan dasar lolos, status tetap `REVIEWED` dan ditampilkan dengan label apa adanya.

## 7. Mengembalikan data untuk perbaikan
- Status tetap `UNVERIFIED`; catatan perbaikan ditulis di `notes`/log.
- Pencatat memperbaiki; bila sudah terlanjur diajukan, perbaikan dilakukan lewat observasi baru atau pengajuan ulang sesuai kebijakan audit yang disetujui.
- Data yang dikembalikan tidak tampil publik.

## 8. Audit
- Catat siapa (kode) memeriksa, kapan, keputusan, alasan, dan perubahan status.
- Sampel audit berkala atas keputusan verifikasi dilakukan koordinator/administrator.
- Pelanggaran (mengarang data, memotret tanpa izin, mengubah isi sebagai verifikator) dilaporkan dan dapat membatalkan observasi terkait.
