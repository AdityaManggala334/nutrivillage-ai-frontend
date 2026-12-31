"use client";

import { AlertTriangle, Check, Info, RefreshCw, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SppgContextSelector } from "@/components/sppg/sppg-context-selector";
import { Badge, Button, ButtonLink, GlassCard } from "@/components/ui";
import { useSppgMealPlan } from "@/hooks/use-sppg-meal-plan";
import {
  useRegenerateSppgShoppingListMutation,
  useShoppingList,
  useToggleShoppingItemMutation,
} from "@/hooks/use-shopping-list";
import { useBudgetPolicies, useSchools } from "@/hooks/use-schools";
import { DEFAULT_WEEK_ID } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import { totalPorsi, useSppgStore } from "@/stores/sppg-store";

/** Daftar Belanja Petugas SPPG — dihitung backend dari paket MBG di Meal Planner. */
export function SppgShoppingList() {
  const budgetQuery = useBudgetPolicies();
  const schoolsQuery = useSchools();
  const rows = useSppgStore((state) => state.rows);
  const label = useSppgStore((state) => state.label);
  const schoolId = useSppgStore((state) => state.schoolId);
  const groupId = useSppgStore((state) => state.groupId);
  const contextBudget = useSppgStore((state) => state.budgetPerPortion);
  const planQuery = useSppgMealPlan(DEFAULT_WEEK_ID, schoolId, groupId);
  const listQuery = useShoppingList();
  const generate = useRegenerateSppgShoppingListMutation(DEFAULT_WEEK_ID, schoolId, groupId);
  const toggle = useToggleShoppingItemMutation();
  const [actionError, setActionError] = useState<string | null>(null);
  const lastKeyRef = useRef("");

  const studentCount = totalPorsi(rows);
  const schedule = planQuery.data?.entries ?? [];
  const mealCount = schedule.length;
  const dayCount = new Set(schedule.map((entry) => entry.day)).size;

  // Susun ulang daftar belanja setiap paket/kelompok berubah agar harga &
  // sisa belanja berasal dari backend (bukan estimasi 0 dari klien).
  const scheduleKey = schedule.map((entry) => entry.id).join(",");
  useEffect(() => {
    if (!schoolId || !groupId || mealCount === 0) return;
    const key = `${schoolId}:${groupId}:${scheduleKey}`;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;
    setActionError(null);
    generate.mutate(undefined, {
      onError: (error) => setActionError(error.message),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, groupId, mealCount, scheduleKey]);

  const list = listQuery.data;
  const items = list?.items ?? [];
  const total = list?.totalEstimatedCost ?? 0;
  const perPortionAvg = dayCount > 0 ? total / (studentCount * dayCount) : 0;
  const globalPolicy = (budgetQuery.data ?? []).find((policy) => policy.scope === "global");
  const limit = contextBudget ?? (globalPolicy?.verified ? globalPolicy.amountPerPortion : null);
  const exceeds = limit !== null && limit !== undefined && perPortionAvg > limit;
  const busy = generate.isPending || toggle.isPending;

  const regenerate = () => {
    setActionError(null);
    generate.mutate(undefined, {
      onError: (error) => setActionError(error.message),
    });
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-5">
        <h2 className="mb-4 text-sm font-bold text-stone-800">Konteks Belanja</h2>
        <SppgContextSelector />
      </GlassCard>

      {schoolsQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          <p role="status" className="sr-only">
            Memuat konteks sekolah…
          </p>
          <GlassCard className="h-28 w-full animate-pulse p-5" />
          <GlassCard className="h-64 w-full animate-pulse p-5" />
        </div>
      ) : rows.length === 0 || !schoolId || !groupId ? (
        <EmptyState
          title="Belum ada konteks rencana"
          description="Pilih sekolah & kelompok di atas atau susun porsi lewat Jelajahi SPPG, lalu tambahkan menu di Perencana Makan."
        />
      ) : planQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          <p role="status" className="sr-only">
            Memuat rencana menu…
          </p>
          <GlassCard className="h-28 w-full animate-pulse p-5" />
          <GlassCard className="h-64 w-full animate-pulse p-5" />
        </div>
      ) : planQuery.isError ? (
        <ErrorState
          title="Gagal memuat rencana menu"
          message={planQuery.error instanceof Error ? planQuery.error.message : "Terjadi kesalahan."}
          action={
            <Button intent="danger" onClick={() => void planQuery.refetch()}>
              Coba Lagi
            </Button>
          }
        />
      ) : mealCount === 0 ? (
        <EmptyState
          title="Belum ada rencana menu"
          description="Susun menu terlebih dahulu di Perencana Makan. Daftar belanja dihitung dari rencana yang Anda buat."
          action={<ButtonLink href="/sppg/meal-planner">Buka Perencana Makan</ButtonLink>}
        />
      ) : listQuery.isError ? (
        <ErrorState
          title="Gagal memuat daftar belanja"
          message={listQuery.error instanceof Error ? listQuery.error.message : "Terjadi kesalahan."}
          action={
            <Button intent="danger" onClick={() => void listQuery.refetch()}>
              Coba Lagi
            </Button>
          }
        />
      ) : listQuery.isPending || generate.isPending ? (
        <div className="space-y-3" aria-busy="true">
          <p role="status" className="sr-only">
            Menghitung daftar belanja dari rencana menu…
          </p>
          <GlassCard className="h-28 w-full animate-pulse p-5" />
          <GlassCard className="h-64 w-full animate-pulse p-5" />
        </div>
      ) : (
        <>
          {actionError ? (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {actionError}
            </p>
          ) : null}

          <GlassCard className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs text-stone-400">Konteks</p>
                <p className="mt-0.5 font-semibold text-stone-900 dark:text-stone-50">{label}</p>
                <p className="mt-1 text-xs text-stone-500">
                  {studentCount} siswa ({rows.length} jenjang) • {mealCount} komponen pada{" "}
                  {dayCount} hari
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 text-right">
                <div>
                  <p className="text-xs text-stone-400">Total estimasi bahan pangan</p>
                  <p className="text-2xl font-black text-stone-900 tabular-nums dark:text-stone-50">
                    {formatRupiah(Math.round(total))}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    ≈ {formatRupiah(Math.round(perPortionAvg))} /porsi
                  </p>
                </div>
                <Button
                  intent="outline"
                  size="sm"
                  loading={generate.isPending}
                  disabled={busy}
                  onClick={regenerate}
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" /> Hitung Ulang
                </Button>
              </div>
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-xl bg-white/50 px-3 py-2.5 text-xs text-stone-600 dark:bg-stone-900/40 dark:text-stone-300">
              <Info className="mt-0.5 size-3.5 shrink-0 text-brand-600" aria-hidden="true" />
              Perhitungan memakai harga bahan yang sudah disetujui dari backend dan memperhitungkan
              porsi penerima. Hanya biaya bahan pangan — bukan biaya operasional SPPG.
            </p>
          </GlassCard>

          {exceeds ? (
            <div className="rounded-2xl border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
              <p className="flex items-center gap-2 text-sm font-semibold text-red-800 dark:text-red-200">
                <AlertTriangle className="size-4" aria-hidden="true" />
                Estimasi biaya per porsi melebihi batas
              </p>
              <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                Rata-rata {formatRupiah(Math.round(perPortionAvg))}/porsi &gt; batas{" "}
                {formatRupiah(limit ?? 0)}/porsi. Tinjau kembali menu atau jumlah porsi. Sistem tidak
                mengubah harga, bahan, atau menu secara otomatis.
              </p>
              <div className="mt-3">
                <ButtonLink intent="danger" size="sm" href="/sppg/meal-planner">
                  Tinjau Menu
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <Badge tone={limit ? "brand" : "neutral"}>
                {limit ? `Batas ${formatRupiah(limit)}/porsi` : "Batas anggaran belum dikonfigurasi"}
              </Badge>
              {!limit ? (
                <span>Peringatan anggaran aktif setelah batas per porsi diisi.</span>
              ) : null}
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl glass">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Kebutuhan bahan pangan</caption>
              <thead className="bg-white/50 text-[11px] tracking-wider text-stone-500 uppercase dark:bg-stone-900/40">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Bahan</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Kebutuhan</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                    Harga satuan (±)
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Estimasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 dark:divide-white/10">
                {items.map((item) => (
                  <tr key={item.id} className={cn(item.checked && "opacity-60")}>
                    <td className="px-4 py-3 font-medium text-stone-800 dark:text-stone-100">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.checked}
                        aria-label={
                          item.checked ? `Batal tandai ${item.name}` : `Tandai ${item.name}`
                        }
                        onClick={() => {
                          setActionError(null);
                          toggle.mutate(
                            { itemId: item.id, checked: !item.checked },
                            { onError: (error) => setActionError(error.message) },
                          );
                        }}
                        disabled={busy}
                        className="flex items-center gap-2 text-left hover:text-brand-700 disabled:opacity-50"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-md border",
                            item.checked
                              ? "border-brand-700 bg-brand-700 text-white"
                              : "border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800",
                          )}
                        >
                          {item.checked ? <Check className="size-3.5" /> : null}
                        </span>
                        <span className={cn(item.checked && "line-through")}>{item.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-stone-700 dark:text-stone-300">
                      {item.quantity.toLocaleString("id-ID", { maximumFractionDigits: 1 })}{" "}
                      {item.unit}
                    </td>
                    <td className="hidden px-4 py-3 tabular-nums text-stone-500 sm:table-cell">
                      {item.priceAvailable && item.quantity > 0
                        ? `${formatRupiah(Math.round(item.estimatedPrice / item.quantity))}/${item.unit}`
                        : "Harga belum tersedia"}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-stone-800 dark:text-stone-100">
                      {item.priceAvailable
                        ? formatRupiah(Math.round(item.estimatedPrice))
                        : "Belum tersedia"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/50 dark:border-white/10">
                  <td colSpan={4} className="px-4 py-3">
                    <dl className="ml-auto w-full max-w-xs space-y-1 text-sm">
                      <div className="flex justify-between gap-4 text-stone-600 dark:text-stone-300">
                        <dt>Total estimasi</dt>
                        <dd className="tabular-nums">
                          {formatRupiah(Math.round(list?.totalEstimatedCost ?? 0))}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 text-stone-600 dark:text-stone-300">
                        <dt>Sudah dibeli</dt>
                        <dd className="tabular-nums">
                          {formatRupiah(Math.round(list?.totalCheckedCost ?? 0))}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 text-base font-semibold text-stone-900 dark:text-stone-50">
                        <dt>Sisa belanja</dt>
                        <dd className="tabular-nums">
                          {formatRupiah(Math.round(list?.totalRemainingCost ?? 0))}
                        </dd>
                      </div>
                    </dl>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {(list?.unpricedCount ?? 0) > 0 ? (
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Belum termasuk {list?.unpricedCount} bahan yang harganya belum tersedia di data harga
              resmi. Harga yang tampil adalah estimasi, bukan harga pasar final.
            </p>
          ) : null}

          <p className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
            <ShoppingCart className="size-3.5" aria-hidden="true" />
            Centang bahan yang sudah dibeli untuk memperbarui sisa belanja.{" "}
            <Link href="/sppg/explore" className="font-semibold text-brand-700">
              Cari menu lain
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
