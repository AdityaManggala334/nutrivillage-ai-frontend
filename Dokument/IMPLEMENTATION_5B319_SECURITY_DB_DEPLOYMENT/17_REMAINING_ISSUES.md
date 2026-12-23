# 17 — Remaining Issues

| ID | Prioritas | Status | Isu | Tindak lanjut |
|---|---|---|---|---|
| R19-01 | P1 | OPEN | JWT_SECRET default dev di backend/frontend; frontend tanpa fail-fast produksi | Set secret acak kuat sama sebelum deploy; tambah guard frontend |
| R19-02 | P1 | OPEN (operasional) | Proses live PID 519607 belum restart → redaksi validasi & FK SQLite belum aktif di live | Restart terkontrol saat deployment; verifikasi ulang |
| R19-03 | P1 | NOT_TESTED | MySQL 8/TiDB belum diuji; migrasi P5 SQLite-only | Siapkan DB test terisolasi, port migrasi, jalankan 608 test + smoke |
| R19-04 | P1 | OPEN | Kredensial ImageKit ada di backup lama dan env aktif; permission sudah 600 | Rotasi key bila workspace pernah dibagikan; simpan secret di secret manager |
| R19-05 | P2 | OPEN | Rate limit in-memory per instance | Pindah Redis untuk multi-instance |
| R19-06 | P2 | OPEN | Tidak ada `/ready`, request ID, structured log, rotasi log, audit log auth | Tambah observability dan monitoring |
| R19-07 | P2 | OPEN | Frontend tanpa CSP; `X-Powered-By` terekspos; HSTS di HTTP lokal | Tambah CSP teruji, matikan poweredBy, HSTS hanya di HTTPS/proxy |
| R19-08 | P2 | OPEN | List API tidak berpaginasi | Tambah pagination sebelum data besar |
| R19-09 | P2 | OPEN | Error 500/DB-down tidak diuji fault injection | Uji di lingkungan terisolasi |
| R19-10 | P3 | OPEN | CORS methods/headers wildcard; path CA TLS tetap di /tmp; upload import size fallback | Persempit CORS; perbaiki penanganan CA; perkuat batas upload |
| R19-11 | P3 | OPEN | `next start` dipakai walau output standalone | Deploy dengan standalone server/Dockerfile |
| R19-12 | P2 | OPEN | Tidak ada repositori Git; rollback source bergantung arsip manual | Inisialisasi repo + .gitignore sebelum rilis |
| R19-13 | P2 | OPEN (warisan) | UI kualitas domain bahan/gizi/harga/alergen/lokal belum lengkap; 109 QUARANTINED; 3 DEVELOPMENT eligible; importer admin belum diekspos | Tahap fitur/data berikutnya; jangan promosikan tanpa bukti |
