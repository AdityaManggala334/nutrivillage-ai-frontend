# 15 — Remaining Issues

| ID | Prioritas | Isu | Tindak lanjut |
|---|---|---|---|
| R-01 | P1 | E2E login terautentikasi + dashboard/profil/rekomendasi/meal plan/history/shopping/SPPG belum | Jalankan E2E penuh dengan akun dev |
| R-02 | P1 | Label frontend untuk harga/nutrisi per atribut/alergen/lokal-musiman belum lengkap | Tambah komponen UI + endpoint publik/response |
| R-03 | P1 | 109 menu QUARANTINED; hanya 3 DEVELOPMENT eligible ranking | Perbaiki bukti gizi TKPI/yield/identitas tanpa mengarang data |
| R-04 | P1 | Importer final admin/API belum diekspos | Buat endpoint berotorisasi + dry-run/apply/audit pada tahap terpisah |
| R-05 | P2 | MySQL/TiDB belum diuji | Uji migration pada salinan DB terpisah |
| R-06 | P2 | Field status agregat bahan belum di-join ke endpoint admin IngredientOut; endpoint admin belum diuji manual | Perluas router master + test API terautentikasi |
| R-07 | P2 | Sebagian field final nullable pada output admin | Dokumentasikan UI untuk menampilkan “tidak tersedia” |
| R-08 | P2 | DB aktif dapat berubah karena runtime | Backup rutin; baseline saat freeze |