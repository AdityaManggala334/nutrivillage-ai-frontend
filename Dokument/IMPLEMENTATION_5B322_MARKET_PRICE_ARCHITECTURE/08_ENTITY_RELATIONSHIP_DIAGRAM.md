# 08 — Diagram Relasi Konseptual (ERD)

Status: **VERIFIED (diagram konseptual)** | Sumber Mermaid: `artifacts/erd_market_price.mmd`

```mermaid
erDiagram
    MARKET_VENDORS ||--o{ MARKET_MENUS : "menjual"
    MARKET_MENUS ||--o{ MARKET_PRICE_OBSERVATIONS : "memiliki harga"
    MARKET_MENUS ||--o{ MARKET_MENU_COMPONENTS : "paket berisi"
    MARKET_PRICE_OBSERVATIONS ||--|| MARKET_PRICE_EVIDENCE : "didukung bukti"
    MARKET_PRICE_OBSERVATIONS ||--o{ MARKET_PRICE_STATUS_HISTORY : "riwayat status"
    MARKET_PRICE_OBSERVATIONS ||--o| MARKET_PRICE_OBSERVATIONS : "koreksi (baru -> lama)"
    RECIPES ||--o{ MARKET_MENUS : "dipetakan opsional (VERIFIED_MATCH)"
    USERS ||--o{ MARKET_PRICE_OBSERVATIONS : "mencatat"
    USERS ||--o{ MARKET_PRICE_STATUS_HISTORY : "mengubah status"

    MARKET_VENDORS {
        uuid vendor_id PK
        string vendor_name
        string vendor_type
        string kabupaten_kota
        string kode_wilayah
        string kecamatan
        string desa_kelurahan
        string address
        string wilayah_operasional
        string source_reference
        string verification_status
        string vendor_status
        timestamp created_at
        timestamp updated_at
    }
    MARKET_MENUS {
        uuid market_menu_id PK
        uuid vendor_id FK
        string vendor_menu_name
        string standardized_menu_name
        string menu_category
        string menu_form
        string serving_description
        json package_components
        numeric portion_weight_g
        string portion_weight_basis
        uuid recipe_mapping_id FK
        string mapping_status
        string mapping_evidence
        string verification_status
        date first_observed_at
        date last_observed_at
        timestamp created_at
        timestamp updated_at
    }
    MARKET_MENU_COMPONENTS {
        uuid component_id PK
        uuid market_menu_id FK
        string component_role
        string component_name_raw
        string quantity_description
    }
    MARKET_PRICE_OBSERVATIONS {
        uuid observation_id PK
        uuid market_menu_id FK
        int observed_price_idr
        date observed_at
        string observation_method
        string source_type
        string source_reference
        string portion_description
        numeric portion_weight_g
        string price_status
        string verification_status
        uuid evidence_reference FK
        text notes
        uuid correction_of_observation_id FK
        uuid recorded_by FK
        timestamp created_at
        timestamp updated_at
    }
    MARKET_PRICE_EVIDENCE {
        uuid evidence_id PK
        string evidence_type
        string file_reference
        string sha256
        date captured_at
        uuid captured_by FK
        boolean contains_personal_data
        string redaction_status
    }
    MARKET_PRICE_STATUS_HISTORY {
        bigint history_id PK
        uuid observation_id FK
        string from_status
        string to_status
        string reason
        string evidence_reference
        uuid changed_by FK
        timestamp changed_at
    }
    RECIPES {
        int id PK
        string name
    }
    USERS {
        int id PK
        string role
    }
```

## Penjelasan relasi
- `MARKET_VENDORS ||--o{ MARKET_MENUS`: satu penyedia menjual banyak menu; satu menu dimiliki satu penyedia.
- `MARKET_MENUS ||--o{ MARKET_PRICE_OBSERVATIONS`: satu menu memiliki banyak observasi harga sepanjang waktu (append-only).
- `MARKET_MENUS ||--o{ MARKET_MENU_COMPONENTS`: paket dapat dirinci komponennya; opsional.
- `MARKET_PRICE_OBSERVATIONS ||--|| MARKET_PRICE_EVIDENCE`: setiap observasi merujuk satu bukti utama; bukti dapat melayani beberapa observasi bila identik (catatan implementasi: relasi dapat 1–N dengan tabel penghubung bila diperlukan).
- `MARKET_PRICE_OBSERVATIONS ||--o{ MARKET_PRICE_STATUS_HISTORY`: seluruh transisi status tercatat append-only.
- `MARKET_PRICE_OBSERVATIONS ||--o| MARKET_PRICE_OBSERVATIONS`: koreksi menunjuk observasi lama (baris lama tidak diubah).
- `RECIPES ||--o{ MARKET_MENUS`: mapping opsional hanya bila `VERIFIED_MATCH`; tidak mengubah resep.
- `USERS` mencatat observasi dan perubahan status (audit aktor).

## Catatan desain
- Semua relasi ke `recipes` bersifat referensi tampilan; tidak ada relasi ke `recipe_ingredients`, `prices`, `nutrition_*`, atau `system_config` yang mengubah perhitungan.
- Diagram ini konseptual; nama kolom final dapat disesuaikan saat implementasi tanpa mengubah makna.
