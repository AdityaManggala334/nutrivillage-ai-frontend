# 02 — Kebutuhan Domain Harga Makanan Siap Santap

Status: **VERIFIED (desain)** | Data riil: **NOT_AVAILABLE**

## 1. Dua konsep harga yang wajib terpisah
| Aspek | Biaya masak sendiri | Harga beli siap santap |
|---|---|---|
| Definisi | Estimasi biaya bahan baku dari komposisi resep × harga bahan | Harga yang benar-benar dibayar konsumen untuk makanan siap santap dari penyedia |
| Sumber | Dataset bahan, `prices` bahan, komposisi resep | Observasi lapangan/daftar harga penjual + bukti |
| Satuan | Per porsi resep (hasil masak) | Per item/porsi/package yang dijual penjual |
| Pemilik data | Resep & kualitas bahan | Penyedia, menu penjual, observasi harga |
| Pemakaian | Rekomendasi SAW, gizi, anggaran, meal planner, shopping list | `DISPLAY_ONLY` — informasi referensi bagi pengguna |
| Status | Sudah ada di sistem | Baru; dirancang stage ini |

## 2. Aktor & kebutuhan fungsional
- **Masyarakat umum (pembaca)**: melihat harga siap santap yang terverifikasi/ditinjau beserta penyedia, wilayah, porsi, tanggal, status, sumber; melihat "Belum tersedia" bila tidak ada data; tidak melihat UNVERIFIED/REJECTED sebagai harga terkini.
- **Petugas survei / data steward**: mencatat penyedia, menu, observasi harga, bukti; mengajukan status; tidak menimpa observasi lama.
- **Peninjau/verifikator**: meninjau, memberi REVIEWED, memverifikasi VERIFIED, menolak REJECTED, menandai EXPIRED; wajib alasan & bukti.
- **Admin**: mengelola taksonomi, kebijakan masa berlaku, dan audit; tanpa hard delete.
- **Petugas SPPG**: pembaca (default); penulisan hanya bila diizinkan (DEC-05).
- **Sistem**: menandai EXPIRED berdasarkan kebijakan; menampilkan NOT_AVAILABLE; menghitung ringkasan kelompok sebanding.

## 3. Kebutuhan data minimum per observasi
- Harga rupiah valid > 0; tanggal pengamatan; penyedia; menu (nama asli penjual, bentuk, deskripsi porsi); metode & sumber; bukti; status kualitas; wilayah administratif asli; klasifikasi operasional; catatan.
- Nama menu asli penjual tidak boleh dihilangkan/diganti. Nama standar opsional. Berat porsi opsional (NULL bila tidak diukur). Mapping ke resep opsional & berbukti.

## 4. Kebutuhan non-fungsional
- **Integritas**: append-only untuk observasi/riwayat; koreksi = observasi baru; tidak ada hard delete.
- **Keterlacakan**: setiap angka dapat ditelusuri ke sumber, waktu, metode, porsi, bukti, status, dan aktor.
- **Kejujuran status**: status hanya salah satu dari {VERIFIED, REVIEWED, UNVERIFIED, REJECTED, EXPIRED} pada baris; {NOT_AVAILABLE} hanya status tampilan; NULL tidak pernah ditampilkan 0.
- **Privasi**: tidak menyimpan data pribadi berlebih (wajah, plat, telepon, NIK); bukti diredaksi.
- **Kinerja & API**: paginasi, filter, sort ber-allowlist, cache baca; validasi input ketat.
- **Isolasi dari rekomendasi**: tidak ada field/endpoint yang mengalirkan harga siap santap ke SAW, gizi, biaya resep, anggaran, meal planner, shopping list.

## 5. Batasan domain
- Harga di luar Madiun bukan harga lokal; hanya proxy berlabel.
- Satu observasi tidak boleh digeneralisasi ke seluruh Kabupaten/Kota Madiun.
- Harga paket ≠ harga komponen; menu mirip nama ≠ menu sama.
- Masa berlaku harga adalah kebijakan (DEC-01), bukan asumsi teknis.

## 6. Use case utama
1. Pencatatan observasi harga baru → UNVERIFIED → antrean tinjauan.
2. Tinjauan bukti & porsi → REVIEWED → verifikasi independen → VERIFIED.
3. Publik melihat menu: 1 observasi → harga + penyedia + tanggal; banyak observasi sebanding → rentang min–maks + daftar; tidak ada → "Belum tersedia".
4. Menu/penyedia berubah/tutup atau masa berlaku habis → EXPIRED; riwayat tetap ada.
5. Koreksi data → observasi baru `correction_of`; baris lama tidak diubah.
