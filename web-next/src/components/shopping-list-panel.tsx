import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import type { ShoppingList } from "@/schemas/domain";

export interface ShoppingListPanelProps {
  readonly shoppingList: ShoppingList | null;
}

/** FR-29: panel hasil generate daftar belanja dari Meal Planner. */
export function ShoppingListPanel({ shoppingList }: ShoppingListPanelProps) {
  if (!shoppingList) return null;
  const unpriced = shoppingList.items.filter((item) => item.estimatedPrice === 0).length;

  return (
    <section
      aria-labelledby="belanja-heading"
      className="rounded-xl border border-stone-200 dark:border-stone-800"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 px-4 py-3 dark:border-stone-800">
        <h2 id="belanja-heading" className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          {shoppingList.title}
        </h2>
        <Link
          href="/shopping-list"
          className="text-xs font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
        >
          Buka daftar belanja
        </Link>
      </div>

      {shoppingList.items.length === 0 ? (
        <p className="px-4 py-6 text-sm text-stone-500 dark:text-stone-400">
          Belum ada menu terjadwal. Isi jadwal dulu, lalu buat daftar belanja.
        </p>
      ) : (
        <>
          <ul className="grid gap-x-6 px-4 py-2 sm:grid-cols-2">
            {shoppingList.items.map((item) => (
              <li
                key={item.id}
                className="flex items-baseline justify-between gap-3 border-b border-stone-100 py-1.5 text-sm last:border-0 dark:border-stone-800/70"
              >
                <span className="min-w-0 truncate text-stone-700 dark:text-stone-200">
                  {item.name}
                  <span className="ml-1.5 text-xs tabular-nums text-stone-500 dark:text-stone-400">
                    {item.quantity} {item.unit}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs font-medium tabular-nums text-stone-600 dark:text-stone-300">
                  {item.estimatedPrice > 0
                    ? formatRupiah(item.estimatedPrice)
                    : "Harga belum tersedia"}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-stone-200 px-4 py-3 dark:border-stone-800">
            <p className="flex items-baseline justify-between text-sm font-semibold text-stone-800 dark:text-stone-100">
              <span>Total estimasi</span>
              <span className="tabular-nums">{formatRupiah(shoppingList.totalEstimatedCost)}</span>
            </p>
            {unpriced > 0 ? (
              <p className="mt-0.5 text-right text-xs text-stone-500 dark:text-stone-400">
                Belum termasuk {unpriced} bahan tanpa harga.
              </p>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
