import type { Metadata } from "next";
import { AdminMarketManager } from "@/components/admin-market-manager";

export const metadata: Metadata = {
  title: "Harga Siap Santap",
  robots: { index: false, follow: false },
};

/**
 * Harga makanan siap santap (DISPLAY_ONLY) — domain terpisah dari harga bahan
 * dan tidak memengaruhi biaya resep, SAW, maupun GGL.
 */
export default function AdminReadyToEatPricesPage() {
  return <AdminMarketManager />;
}
