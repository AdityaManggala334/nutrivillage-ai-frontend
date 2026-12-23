# 10 — Kebijakan Verifikasi & Status Harga

Status: **VERIFIED (kebijakan desain)** | Masa berlaku & kewenangan: **NEEDS_USER_APPROVAL** | Tabel transisi: `artifacts/verification_state_transitions.csv`

## 1. Definisi status
| Status | Arti | Tampil ke publik? | Syarat |
|---|---|---|---|
| VERIFIED | Harga terverifikasi | Ya, label VERIFIED | Bukti primer/dokumentasi resmi diperiksa; identitas penyedia & menu jelas; porsi dijelaskan; tanggal masih berlaku; disetujui verifikator |
| REVIEWED | Ditinjau, belum verifikasi independen | Ya, label REVIEWED (bukan harga terverifikasi) | Sumber & bukti ada, kelengkapan diperiksa peninjau |
| UNVERIFIED | Baru dicatat, belum ditinjau | Tidak sebagai harga terkini (hanya antrean internal) | Data dasar lengkap + bukti terunggah |
| REJECTED | Ditolak | Tidak | Alasan jelas; tetap tersimpan audit |
| EXPIRED | Kedaluwarsa/tidak berlaku lagi | Hanya riwayat berlabel EXPIRED | Masa berlaku habis / penjual tutup / menu berubah |
| NOT_AVAILABLE | Tidak ada observasi memenuhi syarat | Ya, teks "Belum tersedia" | **Bukan status baris**; status tampilan turunan |

## 2. Transisi status (ringkas)
- (baru) → UNVERIFIED.
- UNVERIFIED → REVIEWED (tinjauan kelengkapan/kewajaran) atau REJECTED.
- REVIEWED → VERIFIED (verifikasi independen) atau REJECTED atau EXPIRED.
- VERIFIED → REJECTED (pembatalan dengan bukti) atau EXPIRED.
- EXPIRED → REJECTED (koreksi); tidak di-UNVERIFY/re-verify pada baris lama — data baru = observasi baru.
- REJECTED terminal.
Setiap transisi wajib alasan; VERIFIED/REJECTED/EXPIRED wajib `evidence_reference`; semuanya dicatat di `market_price_status_history` (aktor, waktu, dari→ke, alasan).

## 3. Invarian status
- `verification_status` tidak pernah `EXPIRED`; `price_status` = `verification_status` atau `EXPIRED`.
- `NOT_AVAILABLE` tidak disimpan di DB.
- Status tidak boleh diubah langsung via UPDATE bebas; hanya lewat aksi transisi tervalidasi (aplikasi).

## 4. Kebijakan masa berlaku (usulan — DEC-01, NEEDS_USER_APPROVAL)
- Usulan awal: observasi VERIFIED/REVIEWED dianggap "harga terkini" hingga **90 hari kalender** sejak `observed_at`; setelah itu otomatis `EXPIRED` (tampil sebagai riwayat berlabel, bukan harga terkini).
- Alasan: harga warung dapat berubah karena bahan bakar, bahan pokok, dan musim; 90 hari kira-kira satu kuartal siklus survei ulang. Ini **kebijakan**, bukan fakta empiris.
- Alternatif yang perlu dipilih pengguna: 30 hari (lebih ketat, beban survei tinggi), 90 hari (usulan), 180 hari (lebih longgar, risiko usang).
- Sampai disetujui: jangan mengaktifkan auto-expire; tampilkan tanggal observasi dan label "belum diverifikasi ulang" bila > batas sementara.
- Penutupan penyedia/perubahan menu dilaporkan → EXPIRED segera tanpa menunggu batas waktu.

## 5. Kewenangan & pemisahan tugas (DEC-02, NEEDS_USER_APPROVAL)
- Usulan: pencatat tidak boleh memberi VERIFIED atas observasinya sendiri; verifikator berbeda peran/orang.
- Semua aksi melalui RBAC; perubahan status oleh peran terotorisasi; server mengisi aktor dari token.
- Bila belum disetujui: hanya status REVIEWED yang boleh diberikan, VERIFIED tidak dipakai.

## 6. Duplikasi & koreksi
- Duplikasi eksak (menu, tanggal, harga, metode, sumber sama) ditandai saat review; tidak otomatis dihapus.
- Variasi harga antarpenjual **bukan** duplikat dan tidak boleh dihapus/digabung paksa.
- Koreksi = observasi baru dengan `correction_of_observation_id`; baris lama tetap ada (dapat ditandai REJECTED bila salah).

## 7. Bukti & privasi
- Bukti wajib untuk setiap observasi. Jenis: foto papan menu, catatan survei, struk, daftar harga resmi, tangkapan layar publik.
- Simpan `sha256`, lokasi privat, waktu, status redaksi; jangan menyimpan wajah/plat/telepon/NIK. Retensi: usulan 24 bulan (DEC-03).

## 8. Audit trail
- `market_price_status_history` append-only; observasi append-only; tidak ada hard delete. Audit mencatat aktor, waktu, status, alasan, bukti.
