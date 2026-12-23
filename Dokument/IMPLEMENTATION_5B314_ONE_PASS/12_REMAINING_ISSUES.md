# 12 — Remaining Issues

| ID | Prioritas | Isu | Dampak | Tindak lanjut |
|---|---|---|---|---|
| ISS-01 | P1 | Frontend belum menampilkan status kualitas/eligibility/proxy/karantina final | Pengguna dapat melihat data tanpa label kualitas | Perluas API schema + UI badges |
| ISS-02 | P1 | Full pytest/httpx suite tidak tersedia/tidak dijalankan | Regression belum komprehensif | Instal dependensi test di environment terkontrol; jalankan seluruh suite |
| ISS-03 | P1 | Importer admin/API lama belum memakai importer final; baru CLI | Admin upload final belum tersedia via API | Hubungkan route admin ke importer baru setelah review |
| ISS-04 | P1 | Live uvicorn port 8000 masih proses lama (tidak di-restart) | Kode baru belum aktif pada layanan live | Restart terkendali dengan izin operator |
| ISS-05 | P1 | Hanya 3 menu DEVELOPMENT eligible ranking; 109 menu karantina | Rekomendasi terbatas/peringatan | Lengkapi data/bukti resep atau tetap tampilkan katalog terbatas |
| ISS-06 | P2 | 04c_katalog_hidangan_final.csv disebut README 5B.3.11 tetapi tidak ada | Dokumentasi tidak sinkron | Perbaiki README/daftar file |
| ISS-07 | P2 | Test API/recommender HTTP penuh dan frontend E2E belum dijalankan | Risiko integrasi UI belum terukur | Smoke E2E setelah restart |
| ISS-08 | P2 | Migration baru diuji di SQLite; belum di MySQL/TiDB | Kompatibilitas DB produksi belum terbukti | Uji migration pada salinan MySQL/TiDB |
| ISS-09 | P2 | 9 observasi lokal tanpa FK; 51 harga DISPLAY_ONLY; cross-contact 73 UNKNOWN; BP0032 UNKNOWN | Keterbatasan data final | Pertahankan gate/label; survei/verifikasi lanjutan |