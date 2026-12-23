# 13 — Laporan Regresi Penuh

Status: **VERIFIED** (semua suite lulus; caveat dicatat)

## Backend
- `pytest -q` penuh dengan gate isolasi: **628 passed, 0 failed** (2 warning deprecation) — `logs/pytest_full_5b321.log`.
- Termasuk: `tests/test_p5b321_isolation.py`, `tests/test_p5b321_quality_api.py`, `tests/test_p5_data_quality_propagation.py` (fixture diperluas dengan tabel final), dan seluruh suite lama.
- Dua run sebelumnya mencatat 1 kegagalan pada `test_lengkap_resep_publik_mempropagasi_metadata` karena fixture uji parsial belum membuat tabel `final_*`/`allergen_final_evidence`/`seasonal_evidence`/`local_production_records` yang kini dibaca endpoint detail; diperbaiki dengan menambahkan tabel tersebut ke `TABEL` fixture (tanpa mengubah logika aplikasi).

## Frontend
- `npm run typecheck` exit 0 — `logs/frontend_typecheck.log`.
- `npm run lint` exit 0, 14 warning pra-ada — `logs/frontend_lint.log`.
- `npm run build` exit 0 — `logs/frontend_build.log`.

## Runtime
- Live: `/health` 200, `/ready` 200, `/api/v1/recipes/60` 200 dengan `ingredient_quality`, `/api/v1/schools` tanpa token 401, frontend `/login` 200 (`logs/runtime_api_5b321.json`).
- Stack E2E isolasi: user & SPPG browser E2E selesai dengan status exit 0 untuk kedua skrip final.
