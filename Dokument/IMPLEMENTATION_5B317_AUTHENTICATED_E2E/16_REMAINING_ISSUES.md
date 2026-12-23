# 16 — Remaining Issues

| ID | Prioritas | Isu | Tindak lanjut |
|---|---|---|---|
| E2E-01 | P1 | AI explanation E2E belum diuji | Uji `/ai/explain*` dengan LLM off/on; cek fallback |
| E2E-02 | P1 | CRUD meal plan dan shopping list via UI belum diuji | Uji create/edit/delete + budget/sesi di browser |
| E2E-03 | P1 | Alur SPPG lengkap (dashboard/sekolah/meal planner/shopping list SPPG) belum diuji browser | Jalankan E2E role SPPG; cek authorization halaman |
| E2E-04 | P1 | UI status kualitas domain harga/nutrisi/alergen/lokal-musim belum lengkap | Perluas komponen UI + API response publik |
| E2E-05 | P1 | 109 menu QUARANTINED; hanya 3 menu DEVELOPMENT eligible ranking | Perbaiki bukti gizi/yield/identitas tanpa mengarang data |
| E2E-06 | P2 | Akun/data uji sementara tertinggal di DB | Bersihkan via prosedur admin aman setelah review |
| E2E-07 | P2 | Importer final admin/API belum diekspos | Endpoint berotorisasi + dry-run/apply/audit |
| E2E-08 | P2 | MySQL/TiDB belum diuji | Uji migration pada salinan terpisah |
| E2E-09 | P2 | Production build belum dijalankan ulang di Stage 5B.3.17 (tidak ada perubahan frontend) | Build ulang bila ada perubahan UI |