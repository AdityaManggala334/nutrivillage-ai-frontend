"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, RefreshCw, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminPagination } from "@/components/admin-pagination";
import {
  AdminActionCell,
  AdminCell,
  AdminStatusBadge,
  AdminTable,
} from "@/components/admin-table";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useToast } from "@/components/toast";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Input, Label, Select } from "@/components/ui";
import { csrfHeader } from "@/lib/api-client";
import { formatDateId, formatRupiah, formatTimeId } from "@/lib/utils";

interface ScrapedPriceRow {
  readonly id: number;
  readonly tanggal: string;
  readonly wilayah: string;
  readonly komoditas: string;
  readonly satuan: string;
  readonly harga: number;
  readonly status: "pending" | "approved" | "rejected";
  readonly ingredient_id: number | null;
  readonly ingredient_name: string | null;
  readonly price_id: number | null;
  readonly engine_unit: string | null;
  readonly used_for_engine: boolean;
  readonly normalized_price: number | null;
  readonly normalized_unit: string | null;
  readonly verification_status: string | null;
  readonly normalization_note: string | null;
}

interface EngineIngredient {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly unit: string;
}

interface ScrapedPriceResponse {
  readonly items: ScrapedPriceRow[];
  readonly last_updated: string | null;
  readonly schedule_time: string;
  readonly schedule_timezone: string;
  readonly regions: string[];
  readonly ingredients: EngineIngredient[];
}

interface VerifyResponse {
  readonly item: ScrapedPriceRow;
  readonly used_for_engine: boolean;
  readonly price_id: number | null;
  readonly menus_recalculated: number;
  readonly message: string;
}

interface RefreshResponse {
  readonly status: "success" | "partial" | "failed";
  readonly items_count: number;
  readonly inserted: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly per_region: Record<string, number>;
  readonly errors: string[];
  readonly last_updated: string | null;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...csrfHeader() },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String((body as { message: unknown }).message)
        : `Permintaan gagal (HTTP ${response.status})`;
    throw new Error(message);
  }
  return body as T;
}

function formatWaktu(iso: string | null): string {
  if (!iso) return "belum ada";
  return `${formatDateId(iso)}, ${formatTimeId(iso)} WIB`;
}

const TABLE_HEADERS = [
  "Tanggal", "Wilayah", "Komoditas", "Satuan", "Harga", "Bahan Menu", "Status", "Aksi",
] as const;
const TABLE_ALIGNS = [
  "left", "left", "left", "left", "right", "left", "left", "right",
] as const;

function ScrapedPriceTableRow({
  row,
  ingredients,
}: {
  readonly row: ScrapedPriceRow;
  readonly ingredients: readonly EngineIngredient[];
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [selected, setSelected] = useState(row.ingredient_id ? String(row.ingredient_id) : "");
  const [confirmReject, setConfirmReject] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editHarga, setEditHarga] = useState(String(row.harga));
  const [editSatuan, setEditSatuan] = useState(row.satuan);
  const [editNote, setEditNote] = useState("");

  useEffect(() => {
    setSelected(row.ingredient_id ? String(row.ingredient_id) : "");
  }, [row.ingredient_id]);

  const editMutation = useMutation({
    mutationFn: () =>
      requestJson<ScrapedPriceRow>(`/api/admin/scraped-prices/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          harga: Number(editHarga),
          satuan: editSatuan,
          ...(editNote.trim() ? { note: editNote.trim() } : {}),
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-scraped-prices"] });
      setEditOpen(false);
      setEditNote("");
      toast.notify("success", "Harga pasar diperbarui; tinjau ulang sebelum disetujui.");
    },
    onError: (error) => {
      toast.notify("danger", error instanceof Error ? error.message : "Gagal memperbaiki harga.");
    },
  });

  const gagalNormalisasi = row.normalized_price == null || row.normalized_unit == null;
  const editValid = Number(editHarga) > 0 && editSatuan.trim().length > 0;

  const verifyMutation = useMutation({
    mutationFn: (status: "approved" | "rejected") =>
      requestJson<VerifyResponse>(`/api/admin/scraped-prices/${row.id}/verify`, {
        method: "POST",
        body: JSON.stringify({
          status,
          ingredient_id: selected ? Number(selected) : null,
        }),
      }),
    onSuccess: async (result, status) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-scraped-prices"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-master", "prices"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-stats"] }),
      ]);
      toast.notify(
        status === "approved" && !result.used_for_engine ? "danger" : "success",
        result.message,
      );
    },
    onError: (error) => {
      toast.notify("danger", error instanceof Error ? error.message : "Gagal memverifikasi harga.");
    },
  });

  const busyStatus = verifyMutation.isPending ? verifyMutation.variables : null;

  return (
    <tr className="transition hover:bg-stone-50 dark:hover:bg-stone-800/40">
      <AdminCell className="whitespace-nowrap">{formatDateId(row.tanggal)}</AdminCell>
      <AdminCell className="whitespace-nowrap">{row.wilayah}</AdminCell>
      <AdminCell className="font-medium">{row.komoditas}</AdminCell>
      <AdminCell>
        {row.satuan}
        {row.normalization_note ? (
          <span className="mt-0.5 block max-w-52 text-[11px] text-stone-500 dark:text-stone-400">
            {row.normalization_note}
          </span>
        ) : null}
      </AdminCell>
      <AdminCell align="right" className="tabular-nums whitespace-nowrap">
        {formatRupiah(Number(row.harga))}
        {gagalNormalisasi ? (
          <span className="mt-0.5 block text-[11px] font-normal text-amber-700 dark:text-amber-400">
            Belum terkonversi
          </span>
        ) : (
          <span className="mt-0.5 block text-[11px] font-normal text-stone-500 dark:text-stone-400">
            {formatRupiah(Number(row.normalized_price))} / {row.normalized_unit}
          </span>
        )}
      </AdminCell>
      <AdminCell>
        {row.status === "pending" ? (
          <Select
            className="min-w-44"
            value={selected}
            aria-label={`Bahan menu untuk ${row.komoditas}`}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="">Belum dipetakan</option>
            {ingredients.map((ingredient) => (
              <option key={ingredient.id} value={ingredient.id}>
                {ingredient.code ? `${ingredient.code} — ${ingredient.name}` : ingredient.name}
              </option>
            ))}
          </Select>
        ) : (
          <span className="text-sm">
            {row.ingredient_name ?? <span className="text-stone-400">Belum dipetakan</span>}
          </span>
        )}
      </AdminCell>
      <AdminCell>
        <AdminStatusBadge status={row.status} />
        {row.status === "approved" ? (
          <span className="mt-1 block text-xs text-stone-500 dark:text-stone-400">
            {row.used_for_engine ? "Dipakai rekomendasi" : "Belum masuk mesin"}
          </span>
        ) : null}
      </AdminCell>
      <AdminActionCell>
        {row.status !== "approved" ? (
          <Button
            intent="primary"
            size="sm"
            loading={busyStatus === "approved"}
            disabled={gagalNormalisasi}
            title={
              gagalNormalisasi
                ? "Perbaiki satuan agar terkonversi ke kg/liter sebelum disetujui."
                : "Setujui harga pasar ini"
            }
            onClick={() => verifyMutation.mutate("approved")}
          >
            <Check className="size-3.5" aria-hidden="true" /> Setujui
          </Button>
        ) : null}
        {row.status !== "approved" ? (
          <Button
            intent="ghost"
            size="sm"
            onClick={() => {
              setEditHarga(String(row.harga));
              setEditSatuan(row.satuan);
              setEditNote("");
              setEditOpen(true);
            }}
          >
            <Pencil className="size-3.5" aria-hidden="true" /> Perbaiki
          </Button>
        ) : null}
        {row.status !== "rejected" ? (
          <Button
            intent="outline"
            size="sm"
            loading={busyStatus === "rejected"}
            onClick={() => setConfirmReject(true)}
          >
            <X className="size-3.5" aria-hidden="true" /> Tolak
          </Button>
        ) : null}
        {verifyMutation.isError ? (
          <span role="alert" className="w-full text-right text-xs text-red-600 dark:text-red-400">
            {verifyMutation.error instanceof Error ? verifyMutation.error.message : "Gagal"}
          </span>
        ) : null}
        <ConfirmDialog
          open={confirmReject}
          onOpenChange={setConfirmReject}
          title="Tolak data harga pasar ini?"
          description="Data yang ditolak tidak dipakai mesin rekomendasi. Jika harga ini sebelumnya sudah disetujui, harga tersebut dicabut dari perhitungan menu."
          confirmLabel="Ya, Tolak"
          loading={busyStatus === "rejected"}
          onConfirm={() => {
            setConfirmReject(false);
            verifyMutation.mutate("rejected");
          }}
        />
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Perbaiki Harga Pasar</DialogTitle>
            </DialogHeader>
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (editValid) editMutation.mutate();
              }}
            >
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {row.komoditas} · {row.wilayah} · {formatDateId(row.tanggal)}
              </p>
              <div className="space-y-1">
                <Label htmlFor={`scraped-harga-${row.id}`}>Harga (Rp)</Label>
                <Input
                  id={`scraped-harga-${row.id}`}
                  type="number"
                  min="1"
                  step="any"
                  value={editHarga}
                  onChange={(event) => setEditHarga(event.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`scraped-satuan-${row.id}`}>Satuan asli</Label>
                <Input
                  id={`scraped-satuan-${row.id}`}
                  value={editSatuan}
                  placeholder="kg / liter / 400 gr/dos"
                  onChange={(event) => setEditSatuan(event.target.value)}
                />
                <p className="text-[11px] text-stone-500">
                  Konversi hanya berhasil bila satuan memuat berat/isi yang jelas. Jika tidak
                  terbukti, harga asli tetap disimpan tanpa normalisasi.
                </p>
              </div>
              <div className="space-y-1">
                <Label htmlFor={`scraped-note-${row.id}`}>Catatan (opsional)</Label>
                <Input
                  id={`scraped-note-${row.id}`}
                  value={editNote}
                  placeholder="Alasan koreksi"
                  onChange={(event) => setEditNote(event.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" intent="ghost" onClick={() => setEditOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" intent="primary" loading={editMutation.isPending} disabled={!editValid}>
                  Simpan
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </AdminActionCell>
    </tr>
  );
}

/**
 * Harga pasar hasil scraping SISKAPERBAPO Jatim (harian 13.00 WIB).
 * Menampilkan tabel, filter wilayah, pencarian, waktu update terakhir, dan
 * tombol "Ambil Sekarang" (route & backend tetap membatasi khusus admin).
 */
export function AdminScrapedPrices() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: ["admin-scraped-prices"],
    queryFn: ({ signal }) => requestJson<ScrapedPriceResponse>("/api/admin/scraped-prices", { signal }),
    staleTime: 1000 * 60,
  });

  const refreshMutation = useMutation({
    mutationFn: () =>
      requestJson<RefreshResponse>("/api/admin/scraped-prices/refresh", { method: "POST" }),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["admin-scraped-prices"] });
      if (result.status === "failed") {
        toast.notify(
          "danger",
          result.errors.join(" ") || "Pengambilan harga gagal. Lihat Pemantauan Pengambil Harga untuk detail.",
        );
        return;
      }
      const detail = Object.entries(result.per_region)
        .map(([nama, jumlah]) => `${nama}: ${jumlah}`)
        .join(", ");
      const prefix = result.status === "partial" ? "Sebagian berhasil" : "Harga diperbarui";
      toast.notify(
        result.status === "partial" ? "danger" : "success",
        `${prefix} — ${result.items_count} item (${detail}). Baru ${result.inserted}, berubah ${result.updated}.`,
      );
    },
    onError: (error) => {
      toast.notify("danger", error instanceof Error ? error.message : "Gagal mengambil harga.");
    },
  });

  const data = listQuery.data;
  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const ingredients = useMemo(() => data?.ingredients ?? [], [data?.ingredients]);
  const wilayahOptions = useMemo(
    () => (data?.regions?.length ? data.regions : Array.from(new Set(items.map((i) => i.wilayah)))),
    [data?.regions, items],
  );
  const countsPerWilayah = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.wilayah, (counts.get(item.wilayah) ?? 0) + 1);
    return counts;
  }, [items]);

  const q = search.trim().toLowerCase();
  const terfilter = useMemo(
    () =>
      items.filter((item) => {
        if (wilayah && item.wilayah !== wilayah) return false;
        if (!q) return true;
        return `${item.komoditas} ${item.satuan} ${item.wilayah}`.toLowerCase().includes(q);
      }),
    [items, q, wilayah],
  );
  const PAGE_SIZE = 20;
  const pageCount = Math.max(1, Math.ceil(terfilter.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = terfilter.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="mb-10" aria-labelledby="harga-pasar-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="harga-pasar-heading" className="text-lg font-bold text-stone-900 dark:text-stone-50">
            Harga Pasar SISKAPERBAPO
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Sumber resmi Disperindag Jawa Timur. Jadwal otomatis setiap hari pukul{" "}
            <span className="font-medium">{data?.schedule_time ?? "13:00"}</span>{" "}
            {data?.schedule_timezone === "Asia/Jakarta" ? "WIB" : (data?.schedule_timezone ?? "WIB")}.
            {" "}Terakhir diperbarui: <span className="font-medium">{formatWaktu(data?.last_updated ?? null)}</span>.
          </p>
          {items.length > 0 ? (
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Total {items.length} baris
              {Array.from(countsPerWilayah.entries()).map(([nama, jumlah]) => ` · ${nama}: ${jumlah}`).join("")}
            </p>
          ) : null}
        </div>
        <Button
          intent="primary"
          size="sm"
          loading={refreshMutation.isPending}
          onClick={() => refreshMutation.mutate()}
        >
          <RefreshCw className="size-4" aria-hidden="true" /> Ambil Sekarang
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Select
          className="w-full sm:w-56"
          value={wilayah}
          aria-label="Filter wilayah"
          onChange={(event) => { setWilayah(event.target.value); setPage(1); }}
        >
          <option value="">Semua Wilayah</option>
          {wilayahOptions.map((nama) => (
            <option key={nama} value={nama}>{nama}</option>
          ))}
        </Select>
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            className="pl-9"
            value={search}
            placeholder="Cari komoditas…"
            aria-label="Cari komoditas harga pasar"
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          />
        </div>
      </div>

      {listQuery.isLoading ? (
        <AdminTable headers={TABLE_HEADERS} aligns={TABLE_ALIGNS} minWidth="1040px" loading>
          <tr aria-hidden="true" />
        </AdminTable>
      ) : listQuery.isError ? (
        <p role="alert" className="rounded-2xl px-4 py-6 text-center text-sm text-red-600">
          {listQuery.error instanceof Error ? listQuery.error.message : "Gagal memuat harga pasar."}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500 dark:border-stone-700">
          Belum ada data harga pasar. Klik <b>Ambil Sekarang</b> untuk mengambil data hari ini.
        </p>
      ) : terfilter.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500 dark:border-stone-700">
          Tidak ada data yang cocok dengan filter/pencarian.
        </p>
      ) : (
        <>
          <AdminTable
            headers={TABLE_HEADERS}
            aligns={TABLE_ALIGNS}
            minWidth="1040px"
          >
            {paged.map((row) => (
              <ScrapedPriceTableRow key={row.id} row={row} ingredients={ingredients} />
            ))}
          </AdminTable>
          <div className="overflow-hidden rounded-xl border border-stone-200 border-t-0 bg-white dark:border-stone-800 dark:bg-stone-900">
            <AdminPagination
              page={safePage}
              pageCount={pageCount}
              onPageChange={setPage}
              total={terfilter.length}
              shownFrom={(safePage - 1) * PAGE_SIZE + 1}
              shownTo={Math.min(safePage * PAGE_SIZE, terfilter.length)}
            />
          </div>
        </>
      )}
    </section>
  );
}
