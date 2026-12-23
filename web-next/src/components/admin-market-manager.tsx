"use client";

import { useState } from "react";
import { AdminMasterManager } from "@/components/admin-master-manager";
import type { MasterResource } from "@/hooks/use-master";
import { cn } from "@/lib/utils";

const TABS: readonly { resource: MasterResource; label: string }[] = [
  { resource: "market-observations", label: "Observasi Harga" },
  { resource: "market-menus", label: "Menu Warung" },
  { resource: "market-vendors", label: "Warung Makan" },
];

/** Panel admin harga siap santap: tiga tab, semuanya DISPLAY_ONLY. */
export function AdminMarketManager() {
  const [tab, setTab] = useState<MasterResource>("market-observations");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Kelola harga makanan siap santap"
        className="mb-4 flex gap-2 overflow-x-auto rounded-xl border border-stone-200 bg-white p-1 dark:border-stone-800 dark:bg-stone-900"
      >
        {TABS.map((item) => (
          <button
            key={item.resource}
            type="button"
            role="tab"
            aria-selected={tab === item.resource}
            onClick={() => setTab(item.resource)}
            className={cn(
              "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition",
              tab === item.resource
                ? "bg-brand-700 text-white"
                : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        DISPLAY_ONLY — harga pengamatan warung, dapat berubah. Tidak masuk biaya
        masak sendiri, rekomendasi, SAW, atau GGL. Data kedaluwarsa 90 hari tetap
        disimpan sebagai riwayat.
      </p>
      <AdminMasterManager resource={tab} />
    </div>
  );
}
