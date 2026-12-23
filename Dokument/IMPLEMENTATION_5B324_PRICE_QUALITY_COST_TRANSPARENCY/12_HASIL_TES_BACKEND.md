# 12 — Hasil Tes Backend

- Perintah: `.venv/bin/python -m pytest -q` (DB tes terisolasi via `tests/conftest.py` → `test.db`; tidak menyentuh DB aktif).
- Hasil penuh: **652 passed, 5 warnings in 37.95s** — exit 0. Log: `logs/backend_pytest_5b324.txt`.
- Sebelumnya 644 tes (5B.3.23) + **8 tes baru** `tests/test_5b324_cost_transparency.py`:

| Tes | Cakupan |
|---|---|
| `test_biaya_lengkap_bdd_dan_total_per_porsi` | BDD 80% → berat kotor, total per porsi, kecocokan komponen |
| `test_harga_unverified_expired_dan_hilang_bukan_nol_dan_total_parsial` | UNVERIFIED/EXPIRED/tanpa harga → NULL + alasan; total parsial |
| `test_konversi_volume_tanpa_asumsi_densitas_dan_dengan_densitas` | ml→kg tanpa densitas ditolak; dengan densitas dihitung; harga/liter aman |
| `test_minyak_dicatat_gunakan_bukan_terserap_dan_harga_liter` | catatan retensi minyak + biaya per liter |
| `test_harga_liter_untuk_satuan_gram_tidak_dikonversi_tanpa_densitas` | g vs liter butuh densitas |
| `test_harga_warung_hanya_cocok_persis_dan_tidak_masuk_biaya` | match persis, harga warung tidak mengubah biaya |
| `test_endpoint_publik_dan_admin_rbac` | `GET /recipes/{id}` (cost_transparency + warung_prices), `GET /market-prices`, RBAC admin/history & edit scraped, normalisasi `400 gr/dos` → 110.000/kg, 403 non-admin |
| `test_csrf_token_scraper_diambil_dari_form` | ekstraksi token CSRF + unescape |

- Regresi 5B.3.23 (`test_5b323_price_admin.py`, `test_siskaperbapo.py`) dan seluruh suite lama lulus.
- Perbaikan tambahan saat pengujian: `_price_candidate_map` tidak lagi gagal bila bahan sama sekali belum punya baris harga; layanan aman untuk skema legacy tanpa tabel `market_*` (`test_p5_data_quality_propagation.py`).
