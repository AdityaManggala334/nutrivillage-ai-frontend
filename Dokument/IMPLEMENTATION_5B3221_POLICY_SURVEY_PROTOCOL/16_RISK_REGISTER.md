# 16 — Daftar Risiko

Status: **22 risiko terbuka** | Artefak: `artifacts/risk_register.csv` (rincian lengkap per risiko: kategori, penyebab, kemungkinan, dampak, mitigasi, indikator, keterkaitan)

## 1. Ringkasan risiko utama
| ID | Kategori | Risiko singkat | Dampak | Mitigasi kunci |
|---|---|---|---|---|
| R-01 | Sampling | Tidak representatif | Tinggi | Kuota wilayah/tipe lokasi; laporkan keterbatasan; tanpa klaim populasi |
| R-02 | Sampling | Bias pemilihan warung/menu | Sedang | Rute dan aturan seleksi menu tertulis; catat semua menu terlihat |
| R-03 | Integritas | Data dikarang/ditaksir | Tinggi | Bukti wajib; verifikator terpisah; checklist; larangan menebak |
| R-04 | Kemutakhiran | Harga kedaluwarsa tampil terkini | Sedang | Expiry 90 hari; tanggal selalu tampil; verifikasi ulang = observasi baru |
| R-05 | Harga | Promo/bersyarat bercampur NORMAL | Sedang | Isi `price_condition`; kelompok terpisah; pemeriksaan konsistensi |
| R-06 | Porsi | Porsi berbeda digabung | Tinggi | Deskripsi porsi wajib; sebandingkan hanya porsi setara; null-kan berat |
| R-07 | Identitas menu | Menu mirip/paket dianggap komponen | Tinggi | Nama asli; `package_components`; kategori paket lengkap; verifikasi |
| R-08 | Duplikasi | Observasi ganda | Sedang | Kode unik; cek duplikat; variasi bukan duplikat; koreksi lewat observasi baru |
| R-09 | Wilayah | Data luar/proxy tercampur | Tinggi | Hanya `MADIUN_LOCAL`; `wilayah_operasional`; tolak di luar cakupan |
| R-10 | Privasi | Data pribadi bocor lewat bukti | Tinggi | Izin; larangan data pribadi; privasi CLEAR/REDACTED; akses terbatas |
| R-11 | Etika | Foto tanpa izin/tekanan | Sedang | Pelatihan; izin lisan; catat penolakan; tidak wajib membeli |
| R-12 | Tata kelola | Verifikator = pencatat | Tinggi | Pemisahan peran; pengecualian diaudit; tanpa `VERIFIED` bila self-review |
| R-13 | Akses | Bukti mentah tidak terkontrol | Tinggi | Penyimpanan privat; RBAC; audit akses |
| R-14 | Retensi | Bukti disimpan terlalu lama/tak jelas | Sedang | Kebijakan DEC-03; prosedur hapus; catat jadwal |
| R-15 | Kualitas input | Salah ketik/format/kategori | Sedang | Validasi tipe/rentang; checklist; audit |
| R-16 | Beban survei | Formulir berat/kelelahan | Sedang | Formulir ringkas; batas kunjungan; mulai Opsi A; pelatihan |
| R-17 | Variasi waktu | Perubahan harga/menu | Sedang | `observed_at`; gelombang; observasi baru; histori tetap |
| R-18 | Integrasi | Harga warung masuk SAW/biaya resep | Tinggi | Domain terpisah; `DISPLAY_ONLY`; larangan ubah formula; audit implementasi |
| R-19 | Hukum/etika | Klaim kepatuhan tanpa dasar | Sedang | Hindari klaim; telaah pihak terkait sebelum pilot |
| R-20 | Statistik | Presisi semu mean/median | Sedang | Tanpa mean/median; rentang sebanding; tampilkan n |
| R-21 | Ruang lingkup | Kategori penjual meluas | Sedang | Tunggal `WARUNG_MAKAN`; kriteria eksklusi; eskalasi |
| R-22 | Kehilangan data | Bukti/data hilang | Sedang | Backup & referensi unik; cek keberadaan bukti |

## 2. Risiko yang paling menentukan tahap berikutnya
- **R-12, R-10, R-13, R-14** (tata kelola & privasi) — harus ditutup sebelum pilot.
- **R-03, R-06, R-07** (kualitas data) — dikendalikan lewat formulir, pelatihan, verifikator terpisah.
- **R-18** (integrasi) — dijaga dengan larangan perubahan dan label `DISPLAY_ONLY`.

## 3. Status dan peninjauan
- Semua risiko berstatus **TERBUKA**; belum ada mitigasi yang dieksekusi karena pilot belum berjalan.
- Peninjauan ulang setelah persetujuan keputusan dan setelah gelombang pilot pertama.
- Risiko baru dicatat di register dengan ID berikutnya (R-23 dst.); risiko yang tertutup diberi status dan bukti.
