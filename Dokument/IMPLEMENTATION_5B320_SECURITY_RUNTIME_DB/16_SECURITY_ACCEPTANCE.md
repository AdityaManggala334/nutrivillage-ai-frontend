# 16 — Security Acceptance

| Area | Status | Bukti |
|---|---|---|
| JWT production guard backend | **SOURCE + UNIT VERIFIED** | `config.py` + 9 test; subprocess production reject empty/default/short/placeholder; valid accepted |
| JWT production guard frontend | **RUNTIME VERIFIED (uji server port 3001)** | `next start` default secret exit 1; valid secret 200; `logs/frontend_startup_guard.log` |
| Secret frontend bundle | **VERIFIED** | `.next/static` 0 hit JWT/ImageKit; secret hanya server chunks; tidak ada `NEXT_PUBLIC` secret |
| 422 redaction | **RUNTIME VERIFIED** | 3 endpoint live 422, sentinel tidak muncul di response maupun log |
| SQLite FK | **RUNTIME VERIFIED** | PRAGMA 1, orphan insert rejected, rollback count tetap, copy DB isolated |
| CORS/header | **RUNTIME VERIFIED** | CORS enumerasi, origin asing 400, security headers, `X-Powered-By` dihapus |
| Auth/RBAC/IDOR | **VERIFIED** | 617 pytest; live RBAC user/admin/SPPG; IDOR/cross-org isolated Stage 5B.3.19 |
| ImageKit credential | **ROTATION_RECOMMENDED / NEEDS_USER_APPROVAL** | key aktif = backup lama; permission 600; static frontend 0 |
| Production secret provisioning | **NEEDS_USER_APPROVAL** | belum ada secret production; tidak mengubah env aktif |
| Rate limiting | **STATIC REVIEW + CAVEAT** | in-memory; multi-instance butuh Redis |
| MySQL/TiDB security | **NOT_TESTED** | server tidak tersedia |
| Database integrity | **VERIFIED** | insiden dipulihkan; backup/restore checksum; integrity/FK ok |

## Kesimpulan keamanan
Remediasi keamanan yang menjadi lingkup source/runtime stage ini **berhasil dan aktif di backend PID 891083**. Dua item P1 memerlukan persetujuan pengguna (provisioning JWT production, rotasi ImageKit), dan MySQL/TiDB belum tersedia untuk diuji. Status: **PASS_WITH_CAVEATS** (bukan PASS penuh karena item eksternal tersebut).
