# 14 — Remediation Changelog

## Perubahan source (Stage 5B.3.19)
1. **`nutrivillage-ai-backend-main/app/main.py`** — menambah exception handler `RequestValidationError` yang menghapus `input` pada field sensitif (`password`, `current_password`, `new_password`, `confirm_password`, `refresh_token`, `token`, `api_key`, `secret`) tanpa mengubah struktur/status 422. Alasan: respons 422 live menggemakan password. Risiko: rendah; kontrak `detail` dipertahankan.
2. **`nutrivillage-ai-backend-main/app/db/session.py`** — menambah event listener SQLite `connect` yang menjalankan `PRAGMA foreign_keys=ON`. Alasan: FK SQLite tidak aktif secara default; data sudah 0 orphan. Risiko: rendah; tidak mengubah skema/data; hanya berlaku untuk koneksi baru.
3. **`nutrivillage-ai-backend-main/tests/test_auth_session.py`** — menambah 2 test: password 422 tidak menggemakan nilai, dan `PRAGMA foreign_keys=1`. Total test 606 → 608, semua lulus.
4. **`nutrivillage-ai-frontend-main/web-next/.env.example`** — mengosongkan field `IMAGEKIT_PRIVATE_KEY` dan `IMAGEKIT_PUBLIC_KEY` (sebelumnya berisi nilai/placeholder); JWT placeholder dipertahankan. Alasan: contoh env tidak boleh memuat kredensial. Tidak ada perubahan source frontend.

## Perubahan permission (bukan konten)
- `nutrivillage-ai-backend-main/.env` dan `nutrivillage-ai-frontend-main/web-next/.env.local` → mode 600.
- `backup_db_20261214-005406/.env` dan `.db` → mode 600 (sebelumnya 644).
- `Dokument/*/backups/*.db` (6 file termasuk backup 5B.3.19) → mode 600.
- Tidak ada isi file sensitif yang dicetak/diubah.

## Tidak diubah
- Tidak ada perubahan formula, dataset, skema/tabel, data pengguna, atau endpoint publik.
- Tidak ada commit/push/deploy/reset/seed/migrasi/rotasi secret otomatis.
- `.next` di-generate ulang oleh production build; bukan source.

## Status aplikasi pada live
- Proses backend PID 519607 masih memuat kode lama; remediasi source tervalidasi lewat pytest 608 + TestClient pada DB salinan. Restart terkontrol diperlukan saat deployment.
- Proses frontend PID 510573 tetap melayani; build production baru sukses dan halaman utama tetap 200.

## Bukti
`logs/pytest.log` (608 passed), `logs/frontend_build.log` (exit 0), `logs/authorization_iso.json`, `logs/api_contract_audit.json`, `logs/integrity_final.json`.
