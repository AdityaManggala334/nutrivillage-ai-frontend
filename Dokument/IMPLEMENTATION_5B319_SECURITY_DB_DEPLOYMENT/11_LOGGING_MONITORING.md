# 11 — Logging, Monitoring, Observability

## Hasil scan log live (tanpa mencetak nilai sensitif)
| Log | Ukuran | Baris | Pola JWT | Bearer | kata password | email | Traceback |
|---|---:|---:|---:|---:|---:|---:|---:|
| `~/.nutrivillage/backend-8000.log` | 78.444 byte | 1.200 | 0 | 0 | 0 | 0 | 0 |
| `~/.nutrivillage/next-3000.log` | 5.423 byte | 165 | 0 | 0 | 0 | 0 | 0 |

- Log akses uvicorn mencatat method/path/status; tidak ada password/token/email pada scan.
- Log frontend menunjukkan warning `next start` dengan output standalone dan request backend (`/v1/models` 404 dari health check LLM, `/health` 200).
- AI provider gagal dibedakan lewat pesan warning fallback; kegagalan simpan penjelasan di-log warning dengan `exc_info`.

## Kekurangan
- Tidak ada request ID/korelasi; tidak ada structured log JSON; tidak ada konfigurasi rotasi log; log hanya file redirect stdout/stderr.
- Tidak ada endpoint readiness terpisah (`/ready` 404); hanya `/health` yang tidak memeriksa DB/LLM.
- Tidak ada audit log khusus login/logout/admin action; tidak ada metrik/monitoring proses, disk, backup.
- Disk saat audit: 17% terpakai (155 GB tersedia); `~/.nutrivillage` 295 MB; log tumbuh tanpa rotasi.

## Rekomendasi
Tambah structured logging + request ID, rotasi log (logrotate), audit log auth/admin, readiness check DB, monitoring proses/disk/backup, dan alert untuk error 5xx/rate limit.
