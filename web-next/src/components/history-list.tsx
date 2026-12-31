"use client";

import Link from "next/link";
import { Search, Star, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { ConfirmButton } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import {
  Badge,
  Button,
  ButtonLink,
  Input,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import {
  useDeleteHistoryMutation,
  useHistory,
  useToggleFavoriteMutation,
} from "@/hooks/use-history";
import { formatDateId, formatRupiah, formatTimeId } from "@/lib/utils";
import type { HistoryEntry, HistoryFilter } from "@/schemas/domain";
import { useUIStore } from "@/stores/ui-store";

const FILTER_TABS: ReadonlyArray<{ value: HistoryFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "favorite", label: "Favorit" },
  { value: "month", label: "Bulan ini" },
];

/** Kunci hari lokal untuk mengelompokkan entri riwayat. */
const dayKeyOf = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

interface DayGroup {
  readonly key: string;
  readonly label: string;
  readonly entries: HistoryEntry[];
}

/** Entri sudah terurut terbaru-dulu, jadi hari yang sama selalu berurutan. */
function groupByDay(entries: readonly HistoryEntry[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const entry of entries) {
    const key = dayKeyOf(entry.savedAt);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.entries.push(entry);
    else groups.push({ key, label: formatDateId(entry.savedAt), entries: [entry] });
  }
  return groups;
}

/** Tandai simpanan kedua dan seterusnya untuk resep + jenis yang sama. */
function duplicateIdsOf(entries: readonly HistoryEntry[]): ReadonlySet<string> {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const entry of entries) {
    const key = `${entry.recipe.id}:${entry.kind}`;
    if (seen.has(key)) duplicates.add(entry.id);
    else seen.add(key);
  }
  return duplicates;
}

/**
 * FR-13 / FR-14: log riwayat per hari. Filter & pencarian adalah Client UI
 * State (Zustand), sedangkan data riwayat adalah Server State (TanStack Query).
 */
export interface HistoryListProps {
  /** Bila diisi, filter dikunci (dipakai halaman Favorit) dan tab disembunyikan. */
  readonly lockedFilter?: HistoryFilter;
}

export function HistoryList({ lockedFilter }: HistoryListProps) {
  const storeFilter = useUIStore((state) => state.activeHistoryFilter);
  const setActiveFilter = useUIStore((state) => state.setHistoryFilter);
  const searchQuery = useUIStore((state) => state.searchQuery);
  const setSearchQuery = useUIStore((state) => state.setSearchQuery);

  const activeFilter = lockedFilter ?? storeFilter;

  const { data, isPending, isError, error, refetch, isFetching } = useHistory(activeFilter);
  const deleteMutation = useDeleteHistoryMutation(activeFilter);
  const favoriteMutation = useToggleFavoriteMutation(activeFilter);

  // Pencarian lokal tidak dibawa ke halaman lain (mis. Favorit).
  useEffect(() => () => setSearchQuery(""), [setSearchQuery]);

  const query = searchQuery.trim().toLowerCase();
  const visibleEntries = (data ?? []).filter((entry) =>
    query.length === 0 ? true : entry.recipe.name.toLowerCase().includes(query),
  );
  const groups = groupByDay(visibleEntries);

  const emptyTitle = query
    ? "Menu tidak ditemukan"
    : activeFilter === "favorite"
      ? "Belum ada menu favorit"
      : activeFilter === "month"
        ? "Belum ada riwayat bulan ini"
        : "Riwayat masih kosong";

  const emptyDescription = query
    ? `Tidak ada riwayat yang cocok dengan "${searchQuery}".`
    : activeFilter === "favorite"
      ? "Tandai menu sebagai favorit dari halaman Riwayat agar muncul di sini."
      : activeFilter === "month"
        ? "Menu yang Anda simpan bulan ini akan muncul di sini."
        : "Simpan rekomendasi dari halaman Jelajahi atau jadwalkan menu di Perencana Makan agar muncul di sini.";

  const emptyAction =
    activeFilter === "favorite" ? (
      lockedFilter ? (
        <ButtonLink href="/history" intent="secondary">
          Lihat semua riwayat
        </ButtonLink>
      ) : (
        <Button intent="secondary" onClick={() => setActiveFilter("all")}>
          Lihat semua riwayat
        </Button>
      )
    ) : (
      <ButtonLink href="/explore">Jelajahi menu</ButtonLink>
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {lockedFilter ? (
          <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
            Menampilkan menu favorit
          </p>
        ) : (
          <Tabs
            value={activeFilter}
            onValueChange={(value) => setActiveFilter(value as HistoryFilter)}
          >
            <TabsList aria-label="Filter riwayat">
              {FILTER_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-500"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari menu di riwayat..."
            aria-label="Cari menu di riwayat"
            className="pl-9"
          />
        </div>
      </div>

      {isPending ? (
        <div aria-busy="true" className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          title="Gagal memuat riwayat"
          message={error instanceof Error ? error.message : "Terjadi kesalahan."}
          action={
            <Button intent="danger" onClick={() => void refetch()} loading={isFetching}>
              Coba lagi
            </Button>
          }
        />
      ) : null}

      {!isPending && !isError && visibleEntries.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : null}

      {groups.map((group) => {
        const duplicates = duplicateIdsOf(group.entries);
        const total = group.entries.reduce((sum, entry) => sum + entry.recipe.estimatedCost, 0);
        const headingId = `riwayat-${group.key}`;

        return (
          <section key={group.key} aria-labelledby={headingId} className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3
                id={headingId}
                className="text-sm font-semibold text-stone-800 dark:text-stone-100"
              >
                {group.label}
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                {group.entries.length} menu · estimasi {formatRupiah(total)}
              </p>
            </div>

            <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
              {group.entries.map((entry) => {
                const [slot, ...slotDetail] = entry.note
                  .split("·")
                  .map((part) => part.trim())
                  .filter(Boolean);
                const sourceLabel = entry.kind === "meal-plan" ? "Perencana Makan" : "Jelajahi";
                const isSaving =
                  favoriteMutation.isPending && favoriteMutation.variables?.id === entry.id;
                const isDeleting =
                  deleteMutation.isPending && deleteMutation.variables === entry.id;

                return (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3"
                  >
                    <div className="w-12 shrink-0">
                      <p className="text-sm font-semibold text-stone-800 tabular-nums dark:text-stone-100">
                        {formatTimeId(entry.savedAt)}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {slot ? <Badge tone="brand">{slot}</Badge> : null}
                        {slotDetail.length > 0 ? (
                          <span className="text-xs text-stone-600 dark:text-stone-300">
                            {slotDetail.join(" · ")}
                          </span>
                        ) : null}
                        <span className="text-xs text-stone-600 dark:text-stone-300">
                          dari {sourceLabel}
                        </span>
                        {duplicates.has(entry.id) ? (
                          <Badge tone="neutral">Disimpan ulang</Badge>
                        ) : null}
                      </div>
                      <Link
                        href={`/recipes/${entry.recipe.id}`}
                        className="mt-0.5 block truncate text-sm font-semibold text-stone-900 hover:text-brand-700 dark:text-stone-50 dark:hover:text-brand-300"
                      >
                        {entry.recipe.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-300">
                        {entry.recipe.nutrition.calories === null
                          ? "Kalori belum tersedia"
                          : `${entry.recipe.nutrition.calories} kkal`}{" "}
                        ·{" "}
                        {entry.recipe.nutrition.protein === null
                          ? "protein belum tersedia"
                          : `${entry.recipe.nutrition.protein} g protein`}{" "}
                        · {formatRupiah(entry.recipe.estimatedCost)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        intent={entry.favorite ? "harvest" : "ghost"}
                        size="icon"
                        className="size-11"
                        aria-pressed={entry.favorite}
                        aria-label={
                          entry.favorite
                            ? `Hapus ${entry.recipe.name} dari favorit`
                            : `Tandai ${entry.recipe.name} sebagai favorit`
                        }
                        loading={isSaving}
                        onClick={() =>
                          favoriteMutation.mutate({ id: entry.id, favorite: !entry.favorite })
                        }
                      >
                        <Star
                          className="size-4"
                          aria-hidden="true"
                          fill={entry.favorite ? "currentColor" : "none"}
                        />
                      </Button>
                      <ConfirmButton
                        intent="ghost"
                        size="icon"
                        className="size-11 text-stone-600 hover:text-red-600 dark:text-stone-300 dark:hover:text-red-400"
                        title="Hapus dari riwayat?"
                        description={`${entry.recipe.name} akan dihapus dari riwayat dan tidak bisa dikembalikan.`}
                        aria-label={`Hapus ${entry.recipe.name} dari riwayat`}
                        loading={isDeleting}
                        onConfirm={() => deleteMutation.mutate(entry.id)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </ConfirmButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
