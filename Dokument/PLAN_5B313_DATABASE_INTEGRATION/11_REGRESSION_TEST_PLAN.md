# 11 — Regression Test Plan

Tanggal: 2026-12-21T00:16:42

## Prinsip
Perubahan hanya pada pembacaan/penyimpanan dataset; **tidak boleh mengubah** formula SAW, bobot, ANDIL, GGL, biaya, target protein, batas lemak 30%, aturan sesi, ranking, atau aturan rekomendasi.

## Test konstitusi formula (harus tetap)
- Bobot SAW: Gizi Seimbang 40/30/15/15; Hemat Anggaran 30/40/15/15; Tinggi Protein 50/20/15/15; Rendah Lemak 45/25/15/15; Pangan Lokal Maksimal 30/20/35/15.
- Alokasi sesi: Sarapan 0.20; Selingan pagi 0.10; Makan siang 0.35; Selingan sore 0.10; Makan malam 0.25.
- Formula GGL, biaya, nutrisi, ANDIL, ranking: uji unit/golden output sebelum vs sesudah implementasi tidak berubah untuk input data identik.
- Kode `nutrition_core.py`/`recommender.py` **tidak diubah** kecuali gate input yang disetujui; perubahan formula adalah pelanggaran.

## Regression dataset/engine
1. Golden test data legacy sebelum integrasi: simpan output rekomendasi/estimasi sebagai baseline; setelah implementasi, output harus sama untuk data legacy.
2. Gate test: QUARANTINED/DISPLAY_ONLY/NOT_AVAILABLE tidak masuk kalkulasi produksi; ESTIMATED tidak jadi VERIFIED; harga proxy tidak jadi lokal; alergen UNKNOWN/cross UNKNOWN tidak dianggap aman.
3. Data final: hitung ulang uji pada sandbox; verifikasi tidak ada menu D masuk rekomendasi; direct serving dikenali; resep B hanya development.
4. Histori: `history_entries`, `meal_plans`, `recommendation_items`, `shopping_list_items` lama tetap menunjuk row legacy yang sama; row count/ID hash tidak berubah setelah import final.
5. API/frontend smoke: endpoint mengembalikan status/eligibility/peringatan; UI menampilkan label; tidak ada field status hilang.
6. Database regression: FK orphan 0, unique constraint, NULL count, multi-alergen BP0030/BP0044, 119→? tidak ada perubahan data legacy.
7. Backup/restore smoke: restore backup ke salinan, aplikasi dapat start pada salinan (tanpa menulis DB production).
