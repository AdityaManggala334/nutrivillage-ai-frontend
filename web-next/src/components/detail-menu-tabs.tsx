"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type TabKey = "bahan" | "langkah" | "biaya";

export interface DetailMenuTabsProps {
  readonly bahan: ReactNode;
  readonly langkah: ReactNode;
  readonly biaya?: ReactNode;
  readonly jumlahBahan?: number;
}

/** Tab detail menu: Bahan & Takaran, Cara Memasak, Analisis Biaya. */
export function DetailMenuTabs({ bahan, langkah, biaya, jumlahBahan }: DetailMenuTabsProps) {
  const [tab, setTab] = useState<TabKey>("bahan");
  const tabs: ReadonlyArray<{ readonly key: TabKey; readonly label: string }> = [
    { key: "bahan", label: jumlahBahan ? `Bahan & Takaran (${jumlahBahan})` : "Bahan & Takaran" },
    { key: "langkah", label: "Cara Memasak" },
    ...(biaya ? [{ key: "biaya" as const, label: "Analisis Biaya" }] : []),
  ];

  return (
    <section aria-label="Detail menu" className="space-y-3">
      <div
        role="tablist"
        aria-label="Bagian detail menu"
        className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70"
      >
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${item.key}`}
              id={`tab-${item.key}`}
              onClick={() => setTab(item.key)}
              className={cn(
                "flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600",
                active
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-50"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className="space-y-3"
      >
        {tab === "bahan" ? bahan : null}
        {tab === "langkah" ? langkah : null}
        {tab === "biaya" && biaya ? biaya : null}
      </div>
    </section>
  );
}
