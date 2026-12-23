# 12 — Remaining Issues

| ID | Prioritas | Isu | Tindak lanjut |
|---|---|---|---|
| R-01 | P1 | `npm run build` production belum dijalankan; E2E browser penuh belum | Jalankan build/E2E pada environment terkontrol |
| R-02 | P1 | Endpoint admin importer final belum diekspos | Implementasi endpoint berotorisasi + dry-run/apply/audit |
| R-03 | P1 | Hanya 3 menu DEVELOPMENT eligible ranking; 109 menu karantina | Perbaiki bukti/data resep tanpa mengubah status karantina secara paksa |
| R-04 | P2 | MySQL/TiDB compatibility belum diuji | Uji migration pada salinan DB terpisah |
| R-05 | P2 | DB berubah karena runtime (history/recommendations +1) | Monitor/backup rutin; baseline resmi sebelum deploy |
| R-06 | P2 | 04c_katalog_hidangan_final.csv disebut README tetapi tidak ada | Perbaiki dokumentasi; status menu ada di 01_master_hidangan |
| R-07 | P2 | Data lokal 9 tanpa FK, 51 harga DISPLAY_ONLY, cross-contact 73 UNKNOWN, BP0032 UNKNOWN | Pertahankan label/gate; verifikasi lanjutan |
| R-08 | P2 | Frontend baru menampilkan status resep; label harga/gizi/alergen/lokal detail belum menyeluruh | Perluas komponen kartu harga/nutrisi/alergen |