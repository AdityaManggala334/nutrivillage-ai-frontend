# 06 — UI Bukti Lokal & Musiman

Status: **VERIFIED**

## Yang dibangun
- Bagian "Bukti lokal & musiman" memisahkan status lokal (`local_status`, `local_meta`), ketersediaan lokal (`local_availability`), bukti produksi (`local_production_records`) dan bukti musiman (`seasonal_evidence`, `seasonal_meta`, bulan ketersediaan).
- Ada catatan bahwa bukti produksi tahunan tidak sama dengan ketersediaan pasar; observasi produksi yang tidak cocok identitas tidak diklaim sebagai ketersediaan.

## Data aktual (read-only)
- Produksi lokal: 10 record tahunan; mayoritas tidak cocok master (NO_MATCH_MASTER/IDENTITY_UNRESOLVED).
- Musiman: 1 SEASONAL_EVIDENCE_AVAILABLE (DISPLAY_ONLY), 1 NARRATIVE_PATTERN_ONLY, 72 NO_SEASONAL_EVIDENCE (NOT_AVAILABLE).

## Verifikasi
- API: blok `local_seasonal` per bahan hadir pada recipe 60/154.
- Browser: heading lokal & musiman + catatan bukti produksi vs pasar tampil di desktop/tablet/mobile.
