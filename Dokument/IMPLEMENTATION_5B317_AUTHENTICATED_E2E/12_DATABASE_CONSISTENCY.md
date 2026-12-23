# 12 — Database Consistency

- Sebelum E2E: users 7, profiles 5, family_members 9, recommendations 30, history_entries 30, shopping_lists 5, shopping_list_items 73; final ingredients 73, final recipes 120; legacy ingredients 73, legacy recipes 57.
- Sesudah E2E: users 8 (+1 akun uji sementara), profiles 6 (+1), family_members 10 (+1 anggota uji), recommendations 31 (+1), history_entries 31 (+1); shopping_lists 5, items 73 tidak berubah; final/legacy counts tetap.
- Tidak ada duplikasi/penghapusan data legacy; akun uji baru tidak mengubah user existing. DB hash `30b8fd0fe7ccf90a8d31d81e4ae3ae79fb9d5064d9a0768626b027ad3f7e0427`; backup pre-stage `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`; restore test identik.
- Dataset final aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`, UJI `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22` tidak berubah.
- Data uji sementara (akun E2E Stage 5317, profil, 1 rekomendasi, 1 history) tetap ada dan terdokumentasi; penghapusan belum dilakukan karena memerlukan tindakan admin yang aman.