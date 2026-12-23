# 06 — Audit & Perbaikan E5: 403/CSRF Scraper SISKAPERBAPO

## Penyebab
- `app/services/siskaperbapo.py` sebelumnya mengirim POST langsung ke `/harga/tabel.nodesign` tanpa cookie sesi dan tanpa token CSRF yang disediakan form halaman `/harga/tabel`. Situs membalas **HTTP 403**; `urllib.error.HTTPError` tidak ditangani khusus sehingga pesan kegagalan kurang jelas.
- Endpoint juga menerima parameter `pasar` dan `X-Requested-With: XMLHttpRequest`, `Origin`, `Referer` yang belum lengkap.

## Perbaikan (aman, mengikuti mekanisme situs)
- `fetch_region_html` kini:
  1. GET halaman tabel dengan `HTTPCookieProcessor(CookieJar())` untuk memperoleh cookie sesi dan token `csrf_token` dari `<input name="csrf_token" value="...">` (HTML di-unescape).
  2. POST form ke endpoint yang sama dengan cookie sesi + `csrf_token`, `tanggal`, `kabkota`, `pasar=""`, `Referer` halaman, `Origin`, `X-Requested-With`, `User-Agent` aplikasi.
  3. Menangani `HTTPError`: 403/4xx/5xx menjadi `RuntimeError` berpesan jelas; token tidak ditemukan juga gagal jelas.
- Tidak ada retry agresif baru, tidak ada bypass autentikasi/kontrol akses, tidak ada perubahan jadwal scraper.
- Unit test: `_extract_csrf_token` (termasuk `&amp;`) di `tests/test_5b324_cost_transparency.py`.

## Bukti live (read-only, satu permintaan)
- Lihat `logs/e5_scraper_live_check.txt`: GET+CSRF lalu POST untuk `kabkota=madiunkab`, `tanggal=2026-12-21` → **HTTP 200**, respons tabel 41.753 karakter, header "Harga Rata-Rata Kabupaten Madiun ... 21 ...".
- Kegagalan di masa depan tetap tercatat di `ScraperRun` dan ditampilkan sebagai toast/status gagal di `/admin/harga` (perilaku existing dipertahankan).
