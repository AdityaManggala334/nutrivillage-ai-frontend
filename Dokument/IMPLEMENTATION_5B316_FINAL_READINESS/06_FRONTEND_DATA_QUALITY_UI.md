# 06 — Frontend Data Quality UI

- Yang sudah tampil: badge status resep (Karantina / Hanya tampilan katalog / Kelayakan pengembangan), badge Saji langsung, alasan eligibility di detail resep; metadata kualitas gizi/alergen/ketersediaan yang sudah ada tetap ditampilkan; tidak ada klaim bebas alergen.
- Yang belum ditampilkan lengkap: ringkasan kualitas harga per bahan (MADIUN_LOCAL/PROXY_JAWA_TIMUR, VERIFIED/REVIEWED/UNVERIFIED), status nutrisi per atribut/estimasi/karantina, status alergen per bahan (CONTAINS/NO_KNOWN/UNKNOWN/cross-contact UNKNOWN), bukti produksi vs pasar vs musim. Perlu komponen UI tambahan di tahap berikutnya.
- Tidak ada NULL yang ditampilkan sebagai 0 pada halaman yang diuji; label status tidak menyesatkan. Desain existing dipertahankan.
- Mobile smoke 390px lulus untuk label karantina.