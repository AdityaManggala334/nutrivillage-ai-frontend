import type { Metadata } from "next";
import { AdminMasterManager } from "@/components/admin-master-manager";
import { AdminScrapedPrices } from "@/components/admin-scraped-prices";

export const metadata: Metadata = {
  title: "Verifikasi Harga",
  robots: { index: false, follow: false },
};

/**
 * FR-23: verifikasi data harga.
 * Data disimpan di tabel `prices` (TiDB) — admin dapat menambah, mengubah,
 * menghapus, dan memverifikasi sebelum harga dipakai Recommendation Engine.
 */
export default function AdminPricesPage() {
  return (
    <div>
      <AdminScrapedPrices />
      <AdminMasterManager resource="prices" />
    </div>
  );
}
