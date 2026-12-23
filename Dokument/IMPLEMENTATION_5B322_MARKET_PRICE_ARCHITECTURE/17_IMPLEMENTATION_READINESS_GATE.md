# 17 — Gerbang Kesiapan Implementasi

Keputusan gerbang: **CONDITIONALLY_READY — siap untuk implementasi bertahap (schema/ingest/tampilan internal) setelah persetujuan; BELUM siap implementasi penuh/rilis publik.**

## Kriteria gerbang
| Kriteria | Status | Bukti/Catatan |
|---|---|---|
| Model data jelas | VERIFIED | `07`, `08`, `09`, `artifacts/data_dictionary.csv` |
| Identitas penyedia & menu dapat dibedakan | VERIFIED | `03`, `04`, model vendor/menu terpisah |
| Histori harga dapat dipertahankan | VERIFIED | Observasi append-only, koreksi via baris baru |
| Sumber & bukti dapat ditelusuri | VERIFIED | `source_reference`, `evidence_reference`, evidence sha256/redaksi |
| Aturan verifikasi jelas | VERIFIED (kebijakan) | `10`, tabel transisi |
| Aturan porsi jelas | VERIFIED | `11` |
| Kebijakan wilayah Madiun konsisten | VERIFIED | `12`, MADIUN_LOCAL vs proxy terpisah |
| Status data tidak ambigu | VERIFIED | Enum tunggal + invarian status; NOT_AVAILABLE hanya tampilan |
| Integrasi backend/frontend terdefinisi | VERIFIED | `13`, `14` |
| Tidak ada ketergantungan pada perubahan SAW | VERIFIED | `15`, DISPLAY_ONLY, tanpa aliran ke SAW |
| Tidak ada kebutuhan mengubah formula biaya resep | VERIFIED | `15` |
| Data harga siap santap primer tersedia | **NOT_AVAILABLE** | Tidak ada survei/bukti; sumber publik hanya bahan pokok/agregat |
| Masa berlaku harga disetujui | **NEEDS_USER_APPROVAL** | DEC-01 (usulan 90 hari) |
| Kewenangan verifikasi & pemisahan tugas | **NEEDS_USER_APPROVAL** | DEC-02 |
| Retensi bukti & kebijakan privasi | **NEEDS_USER_APPROVAL** | DEC-03 |
| Migration DB aditif | **NEEDS_USER_APPROVAL** | DEC-04 |
| Peran RBAC penulis/verifikator | **NEEDS_USER_APPROVAL** | DEC-05 |
| Mean/median | **NEEDS_USER_APPROVAL** | DEC-06 (usulan: tidak pada rilis awal) |
| Penempatan UI | **NEEDS_USER_APPROVAL** | DEC-07 |
| Metode survei primer | **NEEDS_USER_APPROVAL** | DEC-08 |

## Interpretasi
- Desain telah lengkap dan konsisten untuk dijadikan dasar implementasi teknis.
- Namun **tidak boleh menyatakan siap implementasi penuh** karena: (a) data riil belum tersedia (NOT_AVAILABLE), dan (b) keputusan kebijakan penting (DEC-01 s.d. DEC-08) masih terbuka.
- Gerbang untuk memulai implementasi bertahap: setujui minimal DEC-01, DEC-02, DEC-03, DEC-04, DEC-05; jalankan pilot survei (DEC-08) sebelum tampilan publik.
- Tanpa persetujuan tersebut, implementasi tetap ditunda dan sistem tetap menampilkan "Belum tersedia" untuk harga siap santap.

## Daftar keputusan
Lihat `artifacts/user_approval_decisions.csv`.
