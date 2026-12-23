# 10 — Test Results

## Berhasil dijalankan
- Preflight importer: **OK** (11 file, counts sesuai baseline, header valid, 04b/arsip diabaikan).
- Dry-run: **PASS**; hash DB sebelum = sesudah (`logs/dry_run.log`).
- Backup restore test: **PASS**; backup/restore checksum sama, 39 tabel, key counts sama.
- Importer apply + idempotensi: **PASS**; final counts tetap 73/73/1314/120/625/73/10/74/79; legacy 73/57 utuh.
- Integration assertions: **PASS** (`logs/test_integration.txt`): legacy preserved, mapping 73/120, NULL BDD, 412 NULL attr, eligibility counts, multi-alergen BP0030/BP0044, cross-contact 73/73, price region 23/50, engine 11 menus, gate 3 development, formula constants.
- Python compileall backend: **PASS** (`logs/compileall.txt`).
- API smoke instance uji: `/health` 200, `/api/v1/recipes` 200.

## Tidak dapat dijalankan / belum lengkap
- Full pytest suite: **TIDAK DIJALANKAN** — `pytest` tidak terpasang di `.venv`; `httpx` juga tidak tersedia untuk TestClient. Tidak boleh mengklaim regression suite lulus.
- Frontend test/build dan E2E browser: tidak dijalankan; tidak ada perubahan frontend.
- Autentikasi/endpoint API lain dan recommender HTTP penuh: belum diuji; smoke service snapshot/recommender terbatas.
- Rollback aktual DB: tidak dilakukan karena integrasi berhasil; restore test pada salinan sudah lolos.