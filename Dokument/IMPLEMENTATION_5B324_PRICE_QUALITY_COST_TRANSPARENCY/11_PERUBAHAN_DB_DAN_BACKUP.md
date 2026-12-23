# 11 — Perubahan DB, Backup, dan Keamanan

## Backup & restore check
| File | SHA256 | Ukuran | Integrity | FK check |
|---|---|---:|---|---:|
| `nv_demo.bak-20261222-174855-pre-5b324.db` (pra-stage) | `a13eed9fb329f5de6b5a0cd20471ab52c8f81ddfaeca519942ce344a3301d438` | 1.826.816 | ok | 0 |
| `nv_demo.bak-20261223-001852-pre-5b324-remediate.db` (pra-remediasi data) | `a222441608aa704361e7a40f4bd29892a4f3750a16d342bc9a688ea7c80e0e63` | 1.826.816 | ok | 0 |
| `nv_demo.db` (aktif setelah stage) | `ae25a5c38c232e6c4b9933a8584b28a6963757f7a03b56db6c263ac1a36c7d17` | 1.826.816 | ok | 0 |

## Perubahan skema
- **Tidak ada perubahan skema** pada stage ini (tidak ada DROP/TRUNCATE/ALTER destruktif; tidak ada kolom/tabel baru). Seluruh fitur memakai tabel 5B.3.23 yang sudah ada.

## Perubahan data (minimal, lewat script)
- Script `scripts/remediate_5b324_price_quality.py`:
  - Dry-run → uji salinan (`/tmp/opencode/5b324_test/copy.db`) apply dua kali: apply pertama 1 baris, apply kedua 0 baris (idempoten) → baru diterapkan ke DB aktif setelah backup pra-remediasi.
  - 1 baris `prices` (id 84, Ikan teri) diperbarui dari placeholder ke SISKAPERBAPO 2026-12-21 (Rp80.000/kg, Kabupaten Madiun), status tetap pending/UNVERIFIED; 1 baris `price_history` ditambahkan (`changed`). Harga lama tetap ada di histori.
  - Tidak ada baris dihapus; tidak ada harga yang diubah menjadi approved/VERIFIED.

## Jumlah akhir
- prices 147 (approved 96: REVIEWED 87 + VERIFIED 9; pending UNVERIFIED 51), price_history 3, price_verifications 2.
- scraped_prices 105 (approved 2, pending 102, rejected 1), market_vendors 7, market_menus 138, market_price_observations 138 (UNVERIFIED 138), market_price_status_history 138.
- resep 177, recipe_ingredients 894, ingredients 146, users 7, recipes/other tables tidak berubah.
