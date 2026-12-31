"use client";

import { Check, ListChecks, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmButton } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Button, Input, Label, Skeleton, Textarea } from "@/components/ui";
import { usePlanTargets } from "@/hooks/use-profile";
import {
  useAddManualShoppingItemMutation,
  useDeleteShoppingItemMutation,
  useRegenerateShoppingListMutation,
  useShoppingList,
  useToggleShoppingItemMutation,
  useUpdateShoppingNoteMutation,
} from "@/hooks/use-shopping-list";
import { useToast } from "@/components/toast";
import { DEFAULT_WEEK_ID } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";

/** FR-16 & FR-17: checklist belanja, hapus bahan, dan catatan. */
export function ShoppingListClient() {
  const listQuery = useShoppingList();
  const toggleMutation = useToggleShoppingItemMutation();
  const deleteMutation = useDeleteShoppingItemMutation();
  const noteMutation = useUpdateShoppingNoteMutation();
  const regenerateMutation = useRegenerateShoppingListMutation(DEFAULT_WEEK_ID);
  const tambahMutation = useAddManualShoppingItemMutation();
  const planTargets = usePlanTargets();

  const [note, setNote] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);
  // B5 (FR-06 manual): form tambah bahan di luar jadwal/resep.
  const [formTerbuka, setFormTerbuka] = useState(false);
  const [namaBaru, setNamaBaru] = useState("");
  const [jumlahBaru, setJumlahBaru] = useState("1");
  const [satuanBaru, setSatuanBaru] = useState("kg");
  const [hargaBaru, setHargaBaru] = useState("");
  const toast = useToast();
  useEffect(() => {
    if (listQuery.data) setNote(listQuery.data.note);
  }, [listQuery.data]);

  const tambahManual = (event: React.FormEvent) => {
    event.preventDefault();
    setActionError(null);
    const nama = namaBaru.trim();
    const harga = Number(hargaBaru || "0");
    if (nama.length < 2) {
      setActionError("Nama bahan minimal 2 karakter.");
      return;
    }
    const jumlah = Number(jumlahBaru);
    if (!Number.isFinite(jumlah) || jumlah <= 0) {
      setActionError("Jumlah harus angka lebih dari 0.");
      return;
    }
    if (!Number.isFinite(harga) || harga < 0) {
      setActionError("Harga tidak boleh negatif.");
      return;
    }
    tambahMutation.mutate(
      { name: nama, quantity: jumlah, unit: satuanBaru.trim() || "kg", estimatedPrice: harga },
      {
        onSuccess: () => {
          setNamaBaru("");
          setJumlahBaru("1");
          setHargaBaru("");
          setFormTerbuka(false);
          toast.notify("success", `${nama} ditambahkan ke daftar belanja.`);
        },
        onError: (error) => setActionError(error.message),
      },
    );
  };

  if (listQuery.isPending) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (listQuery.isError) {
    return (
      <ErrorState
        title="Gagal memuat daftar belanja"
        message={listQuery.error instanceof Error ? listQuery.error.message : "Terjadi kesalahan."}
        action={
          <Button intent="danger" onClick={() => void listQuery.refetch()}>
            Coba lagi
          </Button>
        }
      />
    );
  }

  const list = listQuery.data;
  const checkedCount = list.items.filter((item) => item.checked).length;
  const progress = list.items.length
    ? Math.round((checkedCount / list.items.length) * 100)
    : 0;
  const weeklyBudget = planTargets.data ? planTargets.data.dailyBudget * 7 : null;
  const unpricedCount =
    list.unpricedCount || list.items.filter((item) => !item.priceAvailable).length;
  const remaining = list.totalRemainingCost;
  const regenerate = () => {
    setActionError(null);
    regenerateMutation.mutate(undefined, {
      onSuccess: () => toast.notify("success", "Daftar belanja diperbarui dari jadwal."),
      onError: (error) => setActionError(error.message),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            intent="outline"
            onClick={() => {
              setActionError(null);
              setFormTerbuka((buka) => !buka);
            }}
            aria-expanded={formTerbuka}
          >
            <Plus className="size-4" aria-hidden="true" /> Tambah Manual
          </Button>
          <ConfirmButton
            intent="harvest"
            title="Perbarui daftar dari jadwal?"
            description="Daftar disusun ulang dari jadwal. Centang bahan yang masih ada dan catatan tetap disimpan. Bahan manual yang tidak ada di jadwal akan dihapus."
            confirmLabel="Perbarui"
            loading={regenerateMutation.isPending}
            onConfirm={regenerate}
          >
            <RefreshCw className="size-4" aria-hidden="true" /> Perbarui dari jadwal
          </ConfirmButton>
        </div>
      </div>

      {/* B5 (FR-06 manual): form tambah bahan di luar jadwal/resep. */}
      {formTerbuka ? (
        <form
          onSubmit={tambahManual}
          className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_90px_110px_140px_auto] dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="space-y-1">
            <Label htmlFor="manual-nama">Nama bahan</Label>
            <Input
              id="manual-nama"
              value={namaBaru}
              onChange={(event) => setNamaBaru(event.target.value)}
              placeholder="Contoh: Garam, minyak, tisu"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="manual-jumlah">Jumlah</Label>
            <Input
              id="manual-jumlah"
              type="number"
              min="0.1"
              step="any"
              value={jumlahBaru}
              onChange={(event) => setJumlahBaru(event.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="manual-satuan">Satuan</Label>
            <Input
              id="manual-satuan"
              value={satuanBaru}
              onChange={(event) => setSatuanBaru(event.target.value)}
              placeholder="kg / ikat"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="manual-harga">Estimasi (Rp)</Label>
            <Input
              id="manual-harga"
              type="number"
              min="0"
              value={hargaBaru}
              onChange={(event) => setHargaBaru(event.target.value)}
              placeholder="0"
            />
          </div>
          <div className="flex items-end gap-2">
            <Button type="submit" intent="primary" loading={tambahMutation.isPending}>
              Tambah
            </Button>
            <Button
              type="button"
              intent="ghost"
              onClick={() => setFormTerbuka(false)}
              aria-label="Batal tambah bahan"
            >
              Batal
            </Button>
          </div>
        </form>
      ) : null}

      {/* E2/E3: umpan balik error aksi (mis. mode tamu atau sesi berakhir). */}
      {actionError ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
        >
          {actionError}
        </p>
      ) : null}

      {list.items.length === 0 ? (
        <EmptyState
          title="Daftar belanja masih kosong"
          description="Jadwalkan menu di Perencana Makan, lalu tekan Perbarui dari jadwal untuk mengisi daftar belanja."
        />
      ) : (
        <div className="space-y-3">
          <div className="sticky top-16 z-20 rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-card lg:top-[72px] dark:border-stone-800 dark:bg-stone-900">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-stone-800 dark:text-stone-100">
                {checkedCount} dari {list.items.length} bahan dibeli
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-stone-800 dark:text-stone-100">
                Sisa belanja {formatRupiah(remaining)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres belanja"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
            >
              <div
                className="h-full rounded-full bg-brand-600 transition-[width] dark:bg-brand-400"
                style={{ width: `${progress}%` }}
              />
            </div>
            {weeklyBudget !== null ? (
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                Anggaran pekan {formatRupiah(weeklyBudget)}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white shadow-card dark:border-stone-800 dark:bg-stone-900">
            <ul className="divide-y divide-stone-100 dark:divide-stone-800">
              {list.items.map((item) => (
                <li key={item.id} className="group flex items-center gap-1 py-1 pr-2 pl-1">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.checked}
                    aria-label={
                      item.checked ? `Batal tandai ${item.name}` : `Tandai ${item.name}`
                    }
                    onClick={() => {
                      setActionError(null);
                      toggleMutation.mutate(
                        { itemId: item.id, checked: !item.checked },
                        { onError: (error) => setActionError(error.message) },
                      );
                    }}
                    className="flex min-h-11 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-stone-50 dark:hover:bg-stone-800/50"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-md border transition",
                        item.checked
                          ? "border-brand-700 bg-brand-700 text-white"
                          : "border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800",
                      )}
                    >
                      {item.checked ? <Check className="size-4" aria-hidden="true" /> : null}
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-sm font-medium",
                        item.checked
                          ? "text-stone-500 line-through dark:text-stone-400"
                          : "text-stone-800 dark:text-stone-100",
                      )}
                    >
                      {item.name}{" "}
                      <span className="ml-0.5 whitespace-nowrap font-normal text-stone-500 dark:text-stone-400">
                        {item.quantity} {item.unit}
                      </span>
                    </span>
                  </button>
                  <span className="shrink-0 text-right text-xs tabular-nums text-stone-600 sm:text-sm dark:text-stone-300">
                    {item.priceAvailable
                      ? formatRupiah(item.estimatedPrice)
                      : "Harga belum tersedia"}
                  </span>
                  <ConfirmButton
                    intent="ghost"
                    size="icon"
                    className="size-8 shrink-0 text-stone-400 hover:text-red-600 focus-visible:text-red-600 dark:text-stone-500 dark:hover:text-red-400"
                    title="Hapus bahan ini?"
                    description={`${item.name} akan dihapus dari daftar belanja.`}
                    confirmLabel="Hapus"
                    aria-label={`Hapus ${item.name}`}
                    loading={deleteMutation.isPending && deleteMutation.variables === item.id}
                    onConfirm={() => {
                      setActionError(null);
                      deleteMutation.mutate(item.id, {
                        onSuccess: () => toast.notify("success", `${item.name} dihapus.`),
                        onError: (error) => setActionError(error.message),
                      });
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </ConfirmButton>
                </li>
              ))}
            </ul>
            <div className="border-t border-stone-200 px-4 py-3 dark:border-stone-800">
              <dl className="space-y-1 text-sm">
                <div className="flex items-center justify-between text-stone-600 dark:text-stone-300">
                  <dt>Total estimasi</dt>
                  <dd className="tabular-nums">{formatRupiah(list.totalEstimatedCost)}</dd>
                </div>
                <div className="flex items-center justify-between text-stone-600 dark:text-stone-300">
                  <dt>Sudah dibeli</dt>
                  <dd className="tabular-nums">{formatRupiah(list.totalCheckedCost)}</dd>
                </div>
                <div className="flex items-center justify-between font-semibold text-stone-900 dark:text-stone-50">
                  <dt>Sisa belanja</dt>
                  <dd className="tabular-nums">{formatRupiah(list.totalRemainingCost)}</dd>
                </div>
              </dl>
              {unpricedCount > 0 ? (
                <p className="mt-1 text-right text-xs text-stone-500 dark:text-stone-400">
                  Belum termasuk {unpricedCount} bahan tanpa harga.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-card dark:border-stone-800 dark:bg-stone-900">
        <label
          htmlFor="catatan-belanja"
          className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200"
        >
          <ListChecks className="size-4 text-brand-600" aria-hidden="true" /> Catatan Belanja
        </label>
        <Textarea
          id="catatan-belanja"
          value={note}
          placeholder="Contoh: beli di Pasar Sleko, tawar dulu harganya."
          onChange={(event) => {
            setNote(event.target.value);
            setNoteSaved(false);
          }}
        />
        <div className="mt-3 flex items-center justify-end gap-3">
          {noteSaved ? (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300"
            >
              <Check className="size-3.5" aria-hidden="true" /> Tersimpan
            </span>
          ) : null}
          <Button
            intent="secondary"
            size="sm"
            loading={noteMutation.isPending}
            onClick={() => {
              setActionError(null);
              noteMutation.mutate(note, {
                onSuccess: () => setNoteSaved(true),
                onError: (error) => {
                  setNoteSaved(false);
                  setActionError(error.message);
                },
              });
            }}
          >
            <Save className="size-4" aria-hidden="true" /> Simpan Catatan
          </Button>
        </div>
      </div>
    </div>
  );
}
