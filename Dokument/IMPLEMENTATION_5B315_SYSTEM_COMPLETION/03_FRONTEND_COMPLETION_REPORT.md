# 03 — Frontend Completion Report

- File berubah: `src/server/backend-api.ts` (BackendRecipe fields), `src/schemas/domain.ts` (Recipe fields optional), `src/server/recipes.ts` (mapping), `src/components/recipe-detail.tsx` (badge status + alasan), `src/components/recipe-card.tsx` (badge Karantina/Hanya katalog/Saji langsung).
- UI detail resep menampilkan: “Karantina — tidak untuk rekomendasi”/“Hanya tampilan katalog”/“Kelayakan pengembangan”, badge direct serving, alasan eligibility, metadata kualitas gizi/alergen/ketersediaan yang sudah ada. Tidak menampilkan klaim bebas alergen.
- Smoke live: `/recipes/154` 200 dan memuat label Karantina/alasan; `/explore` 307 redirect ke auth (normal).
- `npm run typecheck`: exit 0; `npm run lint`: exit 0 (0 error, 14 warning pre-existing `<img>`).
- Belum: production `npm run build` dan E2E browser belum dijalankan; lihat remaining issues.