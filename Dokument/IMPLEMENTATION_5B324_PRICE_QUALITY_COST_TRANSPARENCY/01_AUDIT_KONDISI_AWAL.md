# 01 — Audit Kondisi Awal

## Baseline resmi (sebelum perubahan 5B.3.24)
- DB aktif: `/home/amputra/.nutrivillage/nv_demo.db`, SHA256 `a222441608aa704361e7a40f4bd29892a4f3750a16d342bc9a688ea7c80e0e63`, 1.826.816 byte, 51 tabel, integrity `ok`, FK check 0.
- Backup pra-stage: `nv_demo.bak-20261222-174855-pre-5b324.db`, SHA256 `a13eed9fb329f5de6b5a0cd20471ab52c8f81ddfaeca519942ce344a3301d438`, restore check integrity `ok`.
- Repo bukan Git (`not a git repository`); bukti perubahan memakai hash file (`logs/final_hashes_5b324.json`).
- Baseline lengkap: `logs/baseline_5b324.json` (hash DB/dataset/file kunci, counts, status harga, snapshot biaya 177 resep, 11 menu, bobot SAW, rekomendasi `KELUARGA_5` 100k Kabupaten Madiun `status=ok`, `total_biaya_harian=13647`).

## Jumlah data awal
| Tabel | Jumlah |
|---|---:|
| users | 7 |
| ingredients | 146 |
| recipes | 177 (120 aktif `FINAL_5B311`) |
| recipe_ingredients | 894 |
| prices | 147 (approved 96 = 87 REVIEWED + 9 VERIFIED; pending 51 UNVERIFIED) |
| price_history | 2 |
| price_verifications | 2 |
| scraped_prices | 105 (approved 2, pending 102, rejected 1) |
| market_vendors | 7 |
| market_menus | 138 |
| market_price_observations | 138 (semua UNVERIFIED) |
| market_price_status_history | 138 |
| meal_plans / shopping_lists / recommendations / schools / regions | 94 / 5 / 38 / 2 / 1 |

## Temuan awal
- Unit `recipe_ingredients`: 854 `g`, 40 `ml` (hanya Air 34 baris dan Santan dengan air 6 baris). Tidak ada `density_g_per_ml` terisi (0 bahan) → semua konversi volume↔massa tanpa densitas wajib ditolak.
- 1 harga approved kedaluwarsa: Air (id 145, Rp3,2/liter, `expires_at=2023-04-01`).
- Formula `engine_data._peta_harga` memakai harga `approved` terbaru tanpa cek `expires_at`; `hitung_gizi_semua_menu` menghitung ulang `recipes.estimated_cost` berdasarkan BDD.
- 120 resep aktif FINAL: hanya 11 lengkap komponen biayanya; 109 belum (88 tanpa harga approved, 34 memakai Air dengan harga EXPIRED).
- Match persis nama resep vs menu warung hanya `Nasi Putih` (2 menu) dan `Tahu Bacem` (1 menu) dari 138 menu.
- Soft-delete harga: `is_active=false`, `status=REJECTED`, tambah `price_history` — non-destruktif.
- Folder 5B.3.23 utuh: `app/models/market.py`, `price_normalization.py`, migrasi/impor 5B.3.23, `/admin/harga-siap-santap`, `admin-market-manager.tsx`.
