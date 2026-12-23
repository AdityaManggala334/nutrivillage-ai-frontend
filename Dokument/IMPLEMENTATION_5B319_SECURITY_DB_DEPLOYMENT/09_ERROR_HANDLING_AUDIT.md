# 09 — Error Handling Audit

## Backend
- Handler validasi `RequestValidationError` (remediasi source): mempertahankan status 422 dan struktur `detail` daftar; menghapus `input` untuk loc field sensitif (`password`, `current_password`, `new_password`, `confirm_password`, `refresh_token`, `token`, `api_key`, `secret`).
- Uji source: password 422 tidak muncul di body; `register` short password juga tidak; malformed JSON 422; 404/401/405 konsisten.
- Error bisnis: 401 auth, 403 role/kepemilikan, 404 resource, 409 email duplikat, 413 upload besar, 415 format CSV, 429 rate limit + `Retry-After`.
- FastAPI default 500 mengembalikan error generik tanpa traceback ke klien; traceback hanya ke log. Tidak ada stack trace/path/secret yang ditemukan pada respons yang diuji.
- AI: kegagalan menyimpan penjelasan → rollback + warning, respons tetap sukses; kegagalan provider → fallback (diverifikasi Stage 5B.3.18); `logger.warning` untuk kegagalan LLM.
- Upload: validasi ekstensi, ukuran, signature; nama file dibersihkan (`PurePosixPath` basename + regex); error upload tidak membocorkan detail internal (502 generik).

## Frontend
- `server/http.ts`: error 5xx backend → 502 generik; error tak terduga → 500 generik; 4xx diteruskan pesan aman; `readJsonBody` menolak >1 MB (413), JSON invalid (400), non-object (422).
- Route login/register/logout memakai penanganan error; auth form menampilkan pesan; logout tetap menghapus cookie walau backend gagal.
- Tidak ada crash yang teramati pada smoke/API test.

## Keterbatasan
- Proses live PID 519607 masih menggunakan handler validasi lama sampai restart; pada endpoint live, 422 password masih menggemakan input (dikonfirmasi, bukan bug baru).
- Tidak ada uji fault injection 500/DB-down pada live; perilaku 500 disimpulkan dari review kode dan tidak ada klaim runtime.
- `impor` memakai `item.size or 0`; jika multipart tidak melaporkan size, pemeriksaan ukuran awal bisa terlewat dan bergantung pada batas layanan/proxy — P3.
