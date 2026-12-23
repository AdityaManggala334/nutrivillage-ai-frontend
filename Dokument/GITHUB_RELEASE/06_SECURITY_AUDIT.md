# 06 — Audit Keamanan Repository

## File rahasia & konfigurasi

- Tidak ada `.env`, `.env.local`, `.env.production` yang disalin ke repository.
- File contoh yang tersedia hanya `.env.example` (backend & `web-next`) dengan nilai placeholder/default.
- `.gitignore` root diperbarui untuk mengecualikan:
  - `.env`, `.env.*` (kecuali `.env.example`)
  - `.venv/`, `venv/`, `node_modules/`, `.next/`, `dist/`
  - `__pycache__/`, `*.py[cod]`, `.pytest_cache/`, `*.tsbuildinfo`, `*.log`
  - `*.db`, `*.sqlite`, `*.sqlite3` kecuali `Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_*.db`
- `.gitignore` juga tersedia di `backend/` dan `web-next/`.

## Database & data pribadi

- Database aktif mengandung PII dan token sesi; karena itu **tidak** diunggah mentah.
- Backup mentah hanya disimpan lokal (`nv_demo_raw_20261223.db`) dan tidak masuk staging/commit.
- Salinan sanitized yang diunggah sudah menghapus refresh token dan menetralkan PII; scan ulang 0 temuan.
- Folder `logs/` dan `backups/` di dokumentasi tidak disalin ke repository.

## Riwayat Git & secret

- Riwayat repository target (`git log --all --name-only`) tidak memuat file `.env`, `.pem`, atau database; hanya `web-next/.env.example`.
- Scan isi file rilis terhadap nilai aktual secret `.env` backend/frontend: tidak ditemukan kebocoran `IMAGEKIT_PRIVATE_KEY`, `LLM_API_KEY`, atau nilai rahasia lain. Kemunculan `DATABASE_URL` di beberapa laporan lama hanya berisi URL development default MySQL lokal, bukan credential aktif.
- Scan email pribadi/telepon pengguna uji di repo: tidak ditemukan (`tensting@gmail.com`, `lamiran123@gmail.com`, `jamil@gmail.com`, `miaw123@gmail.com`, `081252824675` tidak ada).
- Tidak perlu rewrite history karena tidak ditemukan secret yang pernah ter-commit.

## Catatan rotasi

Jika suatu saat file `.env` lokal terbagikan di luar mesin ini, rotasi `JWT_SECRET`, `IMAGEKIT_PRIVATE_KEY`, dan `LLM_API_KEY` tetap disarankan sebagai praktik keamanan. Tidak ada rewrite history yang dilakukan dalam rilis ini.
