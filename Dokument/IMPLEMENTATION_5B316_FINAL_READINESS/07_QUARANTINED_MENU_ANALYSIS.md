# 07 — Quarantined Menu Analysis

109 menu QUARANTINED dianalisis dari `01_master_hidangan.csv` final:

| Dimensi | Distribusi |
|---|---|
| Status gizi bahan | 109/109 `KARANTINA_GIZI_5B33_SEBAGIAN` |
| Yield/berat porsi | 109/109 `UNKNOWN_TIDAK_ADA_BUKTI_YIELD_MEMASAK_BERAT_HASIL/BERAT_PER_PORSI` |
| Identitas | 80 `IDENTITAS_MASTER_JELAS; KONDISI_BAHAN_SEBAGIAN_BELUM_TERVERIFIKASI`; 29 `AMBIGU_DAN/ATAU_DUPLIKASI_NANAS_BELUM_DIPUTUSKAN` |
| Sumber resep | 68 `SUMBER_HALAMAN_LENGKAP_TERVERIFIKASI`; 19 `SUMBER_TERVERIFIKASI_TIDAK_MENDUKUNG_PENUH`; 11 `SUMBER_HALAMAN_TIDAK_LENGKAP`; 10 `SUMBER_TIDAK_DAPAT_DIAKSES`; 1 `SUMBER_DOKUMEN_RESMI_TERVERIFIKASI` |
| Kuantitas | 65 `SUMBER_PUNYA_TAKARAN_TETAPI_TIDAK_DIREMEDIASI`; 21 `TIDAK_TERVERIFIKASI_KARENA_BUKTI_TERBATAS`; 19 `TIDAK_ADA_DASAR_KUANTITAS_MEMADAI`; 4 `NEEDS_HUMAN_REVIEW_BASIS_SATU_PORSI` |

**Alasan utama:** semua 109 terkait bahan dengan karantina gizi S33 dan tidak ada yield/berat porsi tervalidasi; 29 terkait identitas ambigu/duplikat Nanas; sebagian sumber/kuantitas belum memadai. Masalah tidak diperlakukan sama: sumber lengkap 68 menu tetap belum eligible karena gizi/yield, bukan karena sumber tidak ada.