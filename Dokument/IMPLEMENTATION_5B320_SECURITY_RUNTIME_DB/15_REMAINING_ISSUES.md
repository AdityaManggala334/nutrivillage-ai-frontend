# 15 — Remaining Issues

| ID | Prioritas | Status | Isu | Tindak lanjut |
|---|---|---|---|---|
| R20-01 | P1 | NEEDS_USER_APPROVAL | Production belum memiliki JWT secret acak kuat; `.env` aktif masih dev placeholder | Provisioning secret manager backend+frontend (nilai sama), set `ENVIRONMENT=production`; restart terencana; rotasi mencabut sesi lama |
| R20-02 | P1 | NEEDS_USER_APPROVAL | Private key ImageKit ada di `.env` aktif dan backup lama dengan nilai sama (permission 600) | Rotasi key manual + revoke old; jangan cetak/commit secret |
| R20-03 | P1 | NOT_TESTED | MySQL 8 tidak tersedia; seluruh uji runtime MySQL belum dijalankan | Siapkan MySQL 8 terisolasi; jalankan skema/migrasi + 617 test + smoke |
| R20-04 | P1 | NOT_TESTED | TiDB tidak tersedia; kompatibilitas runtime belum diuji | Uji TiDB Cloud dev/test terisolasi setelah MySQL |
| R20-05 | P1 | VERIFIED_STATIC_ONLY | Migrasi P5 SQLite-only; belum ada migrasi MySQL/TiDB | Port migrasi terpisah, uji dry-run/apply + rollback di DB test |
| R20-06 | P2 | OPEN | CSP belum ada; HSTS dikirim juga di HTTP lokal | Tambah CSP dengan nonce/hash setelah uji seluruh inline script; HSTS di edge HTTPS |
| R20-07 | P2 | OPEN | Rate limiter in-memory per instance | Redis/API gateway saat multi-instance |
| R20-08 | P2 | OPEN | Belum ada request ID, structured log, audit log auth, rotasi log | Tambah observability & rotasi log; monitoring disk/backup |
| R20-09 | P2 | OPEN | List API belum berpaginasi | Tambah pagination additive + regression test |
| R20-10 | P2 | OPEN | Aktivitas klien lain selama stage mengubah data runtime (recommendations/history/refresh token); file pengguna berubah | Koordinasi/freeze saat release; jangan hapus data; backup rutin |
| R20-11 | P2 | OPEN | Tidak ada repo Git; rollback source bergantung arsip manual | Inisialisasi repo + `.gitignore` sebelum rilis |
| R20-12 | P3 | OPEN | Tidak ada fault injection 500/DB-down; `next start` masih dipakai walau standalone | Uji fault injection; deploy standalone server/Dockerfile |

Catatan: R20-13 (fitur/data quality UI, 109 QUARANTINED, 3 DEVELOPMENT eligible, importer admin) tetap menjadi backlog tahap fitur/data, bukan blocker stage keamanan.
