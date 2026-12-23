# 03 — ImageKit Credential Security

## Inventaris (tanpa nilai secret)
| File | Mode | Private key | Public key | Catatan |
|---|---|---|---|---|
| `nutrivillage-ai-backend-main/.env` | 600 | ada (panjang 36) | ada (identifier panjang 35) | dipakai backend upload surat tugas |
| `backup_db_20261214-005406/.env` | 600 | ada; **sama dengan key aktif** | ada | backup lama; sebelumnya 644 pada Stage 5B.3.19, sudah 600 |
| `nutrivillage-ai-frontend-main/web-next/.env.local` | 600 | tidak ada (len 0) | tidak ada | frontend hanya butuh URL endpoint |
| `.env.example` backend & frontend | 644 | kosong | kosong | aman, tidak ada credential |
| `backup_db_20261214-005406/nv_demo.db` | 600 | - | - | backup DB lama |
| `backups/nv_demo_pre_5b320.db`, `nv_demo_pre_restart_5b320.db` | 600 | - | - | backup stage ini |

## Pemeriksaan
- File yang memuat private key persis: hanya `nutrivillage-ai-backend-main/.env` dan `backup_db_20261214-005406/.env` (bukti path-only di `logs/imagekit_audit.json`).
- Frontend source/build: 0 hit private key di `.next/static`, `.next/server`, `.next/standalone`, `src`, `public`; frontend `.env.local` tidak memuat private key.
- `.env.example` kedua proyek tidak memuat key.
- Tidak ada repositori Git, sehingga file tidak dapat dilacak Git; `.gitignore` backend dan frontend sudah mengecualikan `.env`, `.env.*` (kecuali `.env.example`), `*.db`, `*.sqlite3`, `.next`, `.venv`, `node_modules`.
- Permission semua file sensitif sudah 600; backup stage ini dibuat 600.
- Private key adalah credential server-side ImageKit (basic auth upload / signed URL); public key adalah identifier, bukan secret.

## Status: **ROTATION_RECOMMENDED / NEEDS_USER_APPROVAL**
- Alasan: private key aktif juga tersimpan di backup lama dan pernah berizin 644; bila workspace/backup pernah tersalin atau dibagikan, key harus dianggap berpotensi terekspos.
- Dampak rotasi: key lama dicabut → upload surat tugas dan signed URL lama dapat gagal sampai backend memakai key baru; tidak memengaruhi login, rekomendasi, atau database.
- Prosedur (manual, belum dijalankan): buat key pair baru di dashboard ImageKit → simpan di secret manager/`.env` backend produksi (mode 600, jangan commit) → restart backend → uji GET assignment-letter dan upload PDF kecil → verifikasi signed URL → revoke key lama → audit backup lama (hapus/rotasi sesuai kebijakan; jangan cetak nilai). Rollback: simpan key baru sampai verifikasi lulus, jangan revoke key lama sebelum smoke test sukses.
- Tidak ada rotasi otomatis dilakukan.
