# 06 — Recommendation E2E

- Rekomendasi keluarga via API akun dev sementara: `POST /api/v1/recommendations/keluarga?mode=hidangan` dengan 1 anggota (30 th, 65 kg, 170 cm, aktivitas sedang), budget Rp50.000, region Kabupaten Madiun, goal seimbang, tanpa alergi.
- Hasil: **HTTP 200**, `keluarga.status = ok`; response memiliki kunci keluarga/sppg/belanja/sumber_data; tidak ada error API.
- Rekomendasi memakai engine final aktif; resep QUARANTINED disaring dan `_kandidat_ranking` hanya DEVELOPMENT_CALCULATION; saat ini hanya 3 menu DEVELOPMENT eligible sehingga hasil rekomendasi terbatas dan disertai peringatan kualitas/harga (tercatat di Stage 5B.3.14/5B.3.15).
- Tidak ada menu karantina yang masuk ranking; tidak ada perubahan formula SAW/ANDIL/GGL/biaya; batas anggaran/kelayakan mengikuti engine (bukan diubah untuk test).
- Skenario beberapa goal SAW, variasi budget/jumlah anggota, dan tampilan rekomendasi browser penuh belum dijalankan dalam E2E ini; backend 606 test mencakup recommender/SAW/ANDIL/GGL/biaya. Tidak diklaim semua skenario UI lulus.