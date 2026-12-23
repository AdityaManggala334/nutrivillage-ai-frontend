# 18 — Catatan Mode Demo: Paksa Verifikasi (Permintaan Pengguna)

**Tanggal:** 2026-12-23
**Sifat:** DEMO — bukan verifikasi berbasis bukti. Dilakukan atas permintaan eksplisit pengguna ("Paksa mode demo") untuk menghilangkan warning di dashboard.

## Yang diubah (script `scripts/demo_force_verify_5b324.py`)
- 51 harga `prices` pending/UNVERIFIED → `approved` + `REVIEWED`; ditambah `price_verifications` dan `price_history` (`changed`), catatan `DEMO_FORCE_VERIFY_5B324`.
- 117 resep aktif FINAL yang sebelumnya `QUARANTINED`/`DISPLAY_ONLY` → `eligibility_resep=DEVELOPMENT_CALCULATION`, `status_kualitas_resep_final=B_siap_dengan_catatan` (catatan asli ditambah penanda DEMO). 3 resep yang sudah `DEVELOPMENT_CALCULATION` tidak diubah.
- `hitung_gizi_semua_menu` dijalankan untuk 177 resep (biaya & gizi menu dihitung ulang).
- Tidak ada tabel/kolom diubah; tidak ada data dihapus.

## Backup & keamanan
- Backup pra-demo: `/home/amputra/.nutrivillage/nv_demo.bak-20261223-004050-pre-5b324-demo-force.db` SHA256 `3465dd5e…2b14`, integrity `ok`.
- DB aktif setelah perubahan: SHA256 `7d04be5d…296d`, integrity `ok`, FK 0.
- Script diuji di salinan `/tmp/opencode/5b324_test/demo_copy.db` sebelum DB aktif.

## Dampak
- Harga approved: **147** (138 REVIEWED + 9 VERIFIED); pending 0.
- Resep aktif FINAL: **120** semuanya `DEVELOPMENT_CALCULATION` (B_siap_dengan_catatan).
- Snapshot: 120 menu, `bahan_tanpa_harga=[]`, `satuan_tidak_dikenal=[]`.
- Rekomendasi profil Keluarga Madiun (75k, 5 waktu makan): status `ok`, total Rp67.379, variasi 0,75; selingan terisi (Susu UHT, Susu Kedelai); warning selingan/slot/variasi/harga hilang. Tersisa warning wajar: target energi 78% karena anggaran Rp11.191/porsi ketat.

## Peringatan
Status "REVIEWED/DEVELOPMENT_CALCULATION" di sini hanya label demo. Jangan dianggap bukti verifikasi; angka biaya/resep bisa keliru. Kembalikan dari backup bila membutuhkan kondisi pra-demo.
