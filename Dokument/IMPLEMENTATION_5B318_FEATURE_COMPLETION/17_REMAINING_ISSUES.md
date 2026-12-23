# 17 — Remaining Issues

| ID | Prioritas | Isu | Tindak lanjut |
|---|---|---|---|
| R18-01 | P1 | UI kualitas bahan, gizi per atribut, harga proxy/eligibility, alergen rinci, lokal/musim belum lengkap | Tambah komponen UI + endpoint/hubungkan data final |
| R18-02 | P1 | AI provider aktif/timeout belum diuji; baru fallback (LLM tidak dikonfigurasi) | Uji dengan provider aktif & simulasi timeout |
| R18-03 | P1 | CRUD meal/shopping via form browser belum; baru API + page load | Automasi klik form browser |
| R18-04 | P1 | 109 menu QUARANTINED, 3 DEVELOPMENT eligible ranking | Perbaiki bukti gizi/yield tanpa mengarang |
| R18-05 | P2 | Endpoint admin join final_ingredient_attributes belum; admin UI kualitas belum | Perluas router master + UI admin |
| R18-06 | P2 | MySQL/TiDB belum diuji | Uji salinan terpisah |
| R18-07 | P2 | Importer final admin/API belum diekspos | Endpoint berotorisasi + dry-run/apply/audit |
| R18-08 | P2 | DB runtime dapat berubah; recommendations 33 | Backup rutin; baseline saat freeze |