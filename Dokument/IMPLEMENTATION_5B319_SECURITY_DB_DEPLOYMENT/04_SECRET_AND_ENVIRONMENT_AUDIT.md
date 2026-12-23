# 04 — Secret and Environment Audit

## Inventaris file environment
| File | Mode | Catatan |
|---|---|---|
| `nutrivillage-ai-backend-main/.env` | 600 | DATABASE_URL SQLite aktif; JWT placeholder dev; ImageKit private/public key terisi; LLM_API_KEY kosong |
| `nutrivillage-ai-frontend-main/web-next/.env.local` | 600 | JWT placeholder dev; API_BASE_URL `http://127.0.0.1:8000` |
| `backup_db_20261214-005406/.env` | 600 (diperbaiki dari 644) | Salinan env lama dengan ImageKit key terisi; tidak ada nilai yang dicetak |
| `backup_db_20261214-005406/nv_demo.db` | 600 (diperbaiki dari 644) | Backup DB lama |
| `Dokument/*/backups/*.db` | 600 (diperbaiki dari 644) | Backup DB stage sebelumnya |
| `.env.example` backend/frontend | 644 | Placeholder; field ImageKit di `.env.example` frontend dikosongkan |

## Temuan
1. **JWT_SECRET default dev** dipakai backend & frontend (nilai placeholder 33 karakter, sama dengan fallback hardcoded). Backend `validate_production()` gagal cepat bila production masih default; frontend belum punya guard serupa. **P1 deployment blocker** — set nilai acak kuat yang identik di kedua sisi sebelum produksi. Tidak dirotasi otomatis.
2. **Kredensial ImageKit** ada di `.env` aktif dan backup lama; backup lama sebelumnya 644. Permission sekarang 600. Bila workspace pernah tersalin/dibagikan, lakukan rotasi key di ImageKit. Nilai tidak dicantumkan di laporan.
3. **LLM tidak dikonfigurasi** (`LLM_BASE_URL` kosong, `LLM_API_KEY` kosong) — fallback aktif; bukan kebocoran.
4. **Tidak ada repositori Git**, sehingga tidak bisa memverifikasi `.gitignore`/file `.env` terlacak. Rekomendasi: inisialisasi repo dengan `.gitignore` yang mengecualikan `.env*` (kecuali `.env.example`), `*.db`, `.next`, `.venv`, `node_modules`, backup.
5. **Secret di frontend build**: `.next/static` 0 kecocokan; secret hanya di server chunks/standalone (wajar untuk verifikasi JWT server-side). Pastikan artefak server tidak dipublikasikan sebagai static.

## Bukti
`logs/frontend_build.log`, scan bundle (hasil 0 match static), `logs/pytest.log`. Tidak ada nilai secret yang ditulis ke laporan/log.
