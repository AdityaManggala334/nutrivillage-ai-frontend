"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { useToast } from "@/components/toast";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { AdminActionCell, AdminCell, AdminPageHeader, AdminTable } from "@/components/admin-table";
import { AdminPagination } from "@/components/admin-pagination";
import { Badge, Button, Dialog, DialogContent, DialogHeader, DialogTitle, FieldError, Input, Label, Select, Textarea } from "@/components/ui";
import { useMasterCreate, useMasterDelete, useMasterList, useMasterUpdate, type MasterRow } from "@/hooks/use-master";
import { csrfHeader } from "@/lib/api-client";
import { formatRupiah } from "@/lib/utils";

const RECIPE_CATEGORIES = ["Makanan Utama", "Sayur", "Lauk", "Berkuah", "Camilan", "Minuman"];

/** Cerminan batas backend Next (api/admin/upload/route.ts). */
const MAKS_FOTO_MB = 5;

interface IngredientRow {
  ingredient_id: number | null;
  name: string;
  quantity: number;
  unit: string;
  estimated_price: number;
}

interface RecipeForm {
  name: string;
  category: string;
  description: string;
  servings: number;
  cooking_time_min: number;
  estimated_cost: number;
  is_local: boolean;
  in_season: boolean;
  is_vegetarian: boolean;
  tags: string;
  steps: string;
  image_url: string;
  image_file_id: string;
  image_alt: string;
  food_safety_ids: number[];
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  fiber: number;
  ingredients: IngredientRow[];
}

const EMPTY: RecipeForm = {
  name: "",
  category: "Makanan Utama",
  description: "",
  servings: 4,
  cooking_time_min: 30,
  estimated_cost: 0,
  is_local: true,
  in_season: true,
  is_vegetarian: false,
  tags: "",
  steps: "",
  image_url: "",
  image_file_id: "",
  image_alt: "",
  food_safety_ids: [],
  calories: 0,
  protein: 0,
  carbohydrates: 0,
  fat: 0,
  fiber: 0,
  ingredients: [],
};

function rowToForm(row: MasterRow): RecipeForm {
  const nutrition = (row.nutrition ?? {}) as Record<string, unknown>;
  const ingredients = (row.ingredients ?? []) as MasterRow[];
  return {
    name: String(row.name ?? ""),
    category: String(row.category ?? "Makanan Utama"),
    description: String(row.description ?? ""),
    servings: Number(row.servings ?? 4),
    cooking_time_min: Number(row.cooking_time_min ?? 30),
    estimated_cost: Number(row.estimated_cost ?? 0),
    is_local: Boolean(row.is_local),
    in_season: Boolean(row.in_season),
    is_vegetarian: Boolean(row.is_vegetarian),
    tags: Array.isArray(row.tags) ? (row.tags as string[]).join(", ") : "",
    steps: Array.isArray(row.steps) ? (row.steps as string[]).join("\n") : "",
    image_url: String(row.image_url ?? ""),
    image_file_id: String(row.image_file_id ?? ""),
    image_alt: String(row.image_alt ?? ""),
    food_safety_ids: Array.isArray(row.food_safety)
      ? (row.food_safety as Array<{ id: number }>).map((item) => Number(item.id))
      : [],
    calories: Number(nutrition.calories ?? 0),
    protein: Number(nutrition.protein ?? 0),
    carbohydrates: Number(nutrition.carbohydrates ?? 0),
    fat: Number(nutrition.fat ?? 0),
    fiber: Number(nutrition.fiber ?? 0),
    ingredients: ingredients.map((i) => ({
      ingredient_id: i.ingredient_id == null ? null : Number(i.ingredient_id),
      name: String(i.name ?? ""),
      quantity: Number(i.quantity ?? 0),
      unit: String(i.unit ?? "kg"),
      estimated_price: Number(i.estimated_price ?? 0),
    })),
  };
}

function formToBody(form: RecipeForm) {
  return {
    name: form.name,
    category: form.category,
    description: form.description || null,
    servings: Number(form.servings),
    cooking_time_min: Number(form.cooking_time_min),
    estimated_cost: Number(form.estimated_cost),
    is_local: form.is_local,
    in_season: form.in_season,
    is_vegetarian: form.is_vegetarian,
    tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
    steps: form.steps.split("\n").map((s) => s.trim()).filter(Boolean),
    image_url: form.image_url.trim() || null,
    image_file_id: form.image_file_id.trim() || null,
    image_alt: form.image_alt.trim() || null,
    food_safety_ids: form.food_safety_ids,
    ingredients: form.ingredients
      .filter((i) => i.name.trim().length > 0)
      .map((i) => ({
        ingredient_id: i.ingredient_id,
        name: i.name,
        quantity: Number(i.quantity),
        unit: i.unit,
        estimated_price: Number(i.estimated_price),
        is_pantry: false,
      })),
    nutrition: {
      calories: Number(form.calories),
      protein: Number(form.protein),
      carbohydrates: Number(form.carbohydrates),
      fat: Number(form.fat),
      fiber: Number(form.fiber),
    },
  };
}

export function AdminRecipeManager() {
  const listQuery = useMasterList("recipes");
  const ingredientsQuery = useMasterList("ingredients");
  const safetyQuery = useMasterList("food-safety");
  const createMutation = useMasterCreate("recipes");
  const updateMutation = useMasterUpdate("recipes");
  const deleteMutation = useMasterDelete("recipes");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MasterRow | null>(null);
  const [form, setForm] = useState<RecipeForm>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  /** Baris yang sedang dibuka dialog preview fotonya. */
  const [confirmRow, setConfirmRow] = useState<MasterRow | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const toast = useToast();
  const [preview, setPreview] = useState<{ url: string; alt: string } | null>(null);
  const targetUpload = useRef<MasterRow | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const ingredients = ingredientsQuery.data ?? [];
  const safetyEntries = safetyQuery.data ?? [];

  /** Unggah ke ImageKit; dipakai form maupun aksi baris. */
  async function kirimFoto(file: File): Promise<{ url: string; fileId?: string }> {
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/admin/upload", { method: "POST", headers: csrfHeader(), body });
    const data = (await response.json().catch(() => null)) as {
      url?: string;
      fileId?: string;
      message?: string;
    } | null;
    if (!response.ok || !data?.url) throw new Error(data?.message ?? "Gagal mengunggah gambar.");
    return { url: data.url, fileId: data.fileId };
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError(null);
    try {
      const data = await kirimFoto(file);
      patch({ image_url: data.url, image_file_id: data.fileId ?? "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  /** Aksi "Foto" pada baris: unggah lalu simpan ke resep itu juga. */
  function pilihFotoBaris(row: MasterRow) {
    targetUpload.current = row;
    fileInput.current?.click();
  }

  async function padaFotoTerpilih(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const row = targetUpload.current;
    event.target.value = "";
    if (!file || !row) return;
    if (file.size > MAKS_FOTO_MB * 1024 * 1024) {
      setError(`Ukuran gambar maksimal ${MAKS_FOTO_MB} MB.`);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const data = await kirimFoto(file);
      await updateMutation.mutateAsync({
        id: Number(row.id),
        body: {
          image_url: data.url,
          image_file_id: data.fileId ?? null,
          image_alt: String(row.image_alt ?? row.name ?? ""),
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan foto menu.");
    } finally {
      setUploading(false);
      targetUpload.current = null;
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY, ingredients: [] });
    setError(null);
    setOpen(true);
  }

  function openEdit(row: MasterRow) {
    setEditing(row);
    setForm(rowToForm(row));
    setError(null);
    setOpen(true);
  }

  function patch(next: Partial<RecipeForm>) {
    setForm((prev) => ({ ...prev, ...next }));
  }

  function patchIngredient(index: number, next: Partial<IngredientRow>) {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((item, i) => (i === index ? { ...item, ...next } : item)),
    }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (form.name.trim().length < 1) {
      setError("Nama menu wajib diisi.");
      return;
    }
    try {
      const body = formToBody(form);
      if (editing) {
        await updateMutation.mutateAsync({ id: Number(editing.id), body });
      } else {
        await createMutation.mutateAsync(body);
      }
      setOpen(false);
      toast.notify("success", editing ? "Perubahan menu tersimpan." : "Menu baru tersimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan menu.");
    }
  }

  async function remove(row: MasterRow) {
    try {
      await deleteMutation.mutateAsync(Number(row.id));
      toast.notify("success", "Menu berhasil dihapus.");
    } catch (err) {
      toast.notify("danger", err instanceof Error ? err.message : "Gagal menghapus.");
    } finally {
      setConfirmRow(null);
    }
  }

  const busy = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  const semua = listQuery.data ?? [];
  const q = search.trim().toLowerCase();
  const terfilter = q
    ? semua.filter((row) => JSON.stringify(row).toLowerCase().includes(q))
    : semua;
  const PAGE_SIZE = 15;
  const pageCount = Math.max(1, Math.ceil(terfilter.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = terfilter.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <AdminPageHeader
        title="Menu & Resep"
        description="Kelola menu, komposisi bahan, langkah memasak, dan kandungan gizi."
        action={
          <Button intent="primary" size="sm" onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" /> Tambah
          </Button>
        }
      />

        <ConfirmDialog
          open={confirmRow !== null}
          onOpenChange={(b) => (b ? setConfirmRow(confirmRow) : setConfirmRow(null))}
          title="Hapus menu ini?"
          description={`Menu "${String(confirmRow?.name ?? "")}" akan dihapus permanen dan tidak dapat dibatalkan.`}
          loading={deleteMutation.isPending}
          onConfirm={() => confirmRow && void remove(confirmRow)}
        />

      <div className="mb-4 flex justify-end">
        <Input
          type="search"
          className="w-full sm:w-64"
          value={search}
          placeholder="Cari menu…"
          aria-label="Cari menu"
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
        />
      </div>

      {listQuery.isLoading ? (
        <AdminTable headers={["Foto", "Nama", "Kategori", "Porsi", "Komposisi", "Estimasi Biaya", "Aksi"]} loading>
          <tr aria-hidden="true" />
        </AdminTable>
      ) : listQuery.isError ? (
        <p role="alert" className="rounded-2xl px-4 py-6 text-center text-sm text-red-600">
          {listQuery.error instanceof Error ? listQuery.error.message : "Gagal memuat data."}
        </p>
      ) : (listQuery.data ?? []).length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500 dark:border-stone-700">
          {search.trim() ? `Tidak ada menu yang cocok dengan pencarian "${search}".` : <>Belum ada menu. Klik <b>Tambah</b> untuk membuat.</>}
        </p>
      ) : (
        <AdminTable
          headers={["Foto", "Nama", "Kategori", "Porsi", "Komposisi", "Estimasi Biaya", "Aksi"]}
          aligns={["center", "left", "left", "left", "left", "right", "right"]}
        >
          {paged.map((row) => (
            <tr key={String(row.id)} className="transition hover:bg-stone-50 dark:hover:bg-stone-800/40">
              <AdminCell align="center">
                {row.image_url ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({
                        url: String(row.image_url),
                        alt: String(row.image_alt ?? row.name ?? "Foto menu"),
                      })
                    }
                    aria-label={`Lihat foto ${String(row.name)}`}
                    className="mx-auto block overflow-hidden rounded-lg border border-stone-200 transition hover:ring-2 hover:ring-brand-400 dark:border-stone-700"
                  >
                    <img src={String(row.image_url)} alt="" loading="lazy" className="size-10 object-cover" />
                  </button>
                ) : (
                  <span className="text-xs text-stone-400">Tidak ada</span>
                )}
              </AdminCell>
              <AdminCell className="font-medium">{String(row.name)}</AdminCell>
              <AdminCell><Badge tone="neutral">{String(row.category)}</Badge></AdminCell>
              <AdminCell>{String(row.servings)} porsi</AdminCell>
              <AdminCell>{((row.ingredients ?? []) as unknown[]).length} bahan</AdminCell>
              <AdminCell align="right" className="tabular-nums">{formatRupiah(Number(row.estimated_cost ?? 0))}</AdminCell>
              <AdminActionCell>
                  <Button intent="ghost" size="sm" className="text-xs" onClick={() => pilihFotoBaris(row)} disabled={uploading}>
                    <ImagePlus className="size-3.5" aria-hidden="true" /> Foto
                  </Button>
                  <Button intent="ghost" size="sm" className="text-xs" onClick={() => openEdit(row)}>
                    <Pencil className="size-3.5" aria-hidden="true" /> Ubah
                  </Button>
                  <Button intent="ghost" size="icon" className="size-8 text-red-600" aria-label={`Hapus ${String(row.name)}`} onClick={() => setConfirmRow(row)} disabled={busy}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
              </AdminActionCell>
            </tr>
          ))}
        </AdminTable>
      )}
      {terfilter.length > PAGE_SIZE ? (
        <div className="overflow-hidden rounded-xl border border-t-0 border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <AdminPagination
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
            total={terfilter.length}
            shownFrom={(safePage - 1) * PAGE_SIZE + 1}
            shownTo={Math.min(safePage * PAGE_SIZE, terfilter.length)}
          />
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Ubah" : "Tambah"} Menu</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="r-name">Nama menu</Label>
                <Input id="r-name" value={form.name} onChange={(e) => patch({ name: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="r-cat">Kategori</Label>
                <Select id="r-cat" value={form.category} onChange={(e) => patch({ category: e.target.value })}>
                  {RECIPE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <p className="text-xs text-stone-500">
                  Camilan dan Minuman dipakai mesin untuk slot Selingan.
                </p>
              </div>
              <div className="space-y-1">
                <Label htmlFor="r-serv">Jumlah porsi</Label>
                <Input id="r-serv" type="number" min={1} value={form.servings} onChange={(e) => patch({ servings: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="r-time">Waktu masak (menit)</Label>
                <Input id="r-time" type="number" min={1} value={form.cooking_time_min} onChange={(e) => patch({ cooking_time_min: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="r-cost">Estimasi biaya (Rp)</Label>
                <Input id="r-cost" type="number" min={0} value={form.estimated_cost} onChange={(e) => patch({ estimated_cost: Number(e.target.value) })} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="r-desc">Deskripsi</Label>
                <Textarea id="r-desc" value={form.description} onChange={(e) => patch({ description: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="r-tags">Tag (pisahkan koma)</Label>
                <Input id="r-tags" value={form.tags} onChange={(e) => patch({ tags: e.target.value })} placeholder="sayur, hemat" />
              </div>
              <div className="flex items-end gap-4 pb-1">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_local} onChange={(e) => patch({ is_local: e.target.checked })} /> Lokal</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.in_season} onChange={(e) => patch({ in_season: e.target.checked })} /> Musim</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_vegetarian} onChange={(e) => patch({ is_vegetarian: e.target.checked })} /> Vegetarian</label>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="r-image">Gambar menu</Label>
                <Input
                  id="r-image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (file.size > MAKS_FOTO_MB * 1024 * 1024) {
                      setError(`Ukuran gambar maksimal ${MAKS_FOTO_MB} MB.`);
                      event.target.value = "";
                      return;
                    }
                    void uploadImage(file);
                  }}
                />
                <p className="text-xs text-stone-500">
                  JPG, PNG, atau WebP — maksimal {MAKS_FOTO_MB} MB. Isi berkas diperiksa di
                  server, jadi ganti ekstensi saja tidak cukup.
                </p>
                <div className="flex items-center gap-3 text-xs">
                  {uploading ? <span className="text-stone-500">Mengunggah…</span> : null}
                  {form.image_url ? (
                    <a href={form.image_url} target="_blank" rel="noreferrer" className="text-brand-700 underline">
                      Lihat gambar
                    </a>
                  ) : (
                    <span className="text-stone-400">Belum ada gambar.</span>
                  )}
                </div>
                {form.image_url ? (
                  <Input
                    value={form.image_alt}
                    placeholder="Teks alternatif gambar"
                    onChange={(event) => patch({ image_alt: event.target.value })}
                  />
                ) : null}
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Catatan keamanan pangan</Label>
                <div className="flex flex-wrap gap-3">
                  {safetyEntries.map((entry) => {
                    const id = Number(entry.id);
                    const active = form.food_safety_ids.includes(id);
                    return (
                      <label key={String(entry.id)} className="flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          className="size-4 accent-brand-600"
                          checked={active}
                          onChange={() =>
                            patch({
                              food_safety_ids: active
                                ? form.food_safety_ids.filter((value) => value !== id)
                                : [...form.food_safety_ids, id],
                            })
                          }
                        />
                        {String(entry.topic)}
                      </label>
                    );
                  })}
                  {safetyEntries.length === 0 ? <span className="text-xs text-stone-400">Belum ada catatan.</span> : null}
                </div>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="r-steps">Langkah memasak (satu per baris)</Label>
                <Textarea id="r-steps" value={form.steps} onChange={(e) => patch({ steps: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
              <div className="flex items-center justify-between">
                <Label>Komposisi bahan</Label>
                <Button type="button" intent="ghost" size="sm" onClick={() => patch({ ingredients: [...form.ingredients, { ingredient_id: null, name: "", quantity: 0.1, unit: "kg", estimated_price: 0 }] })}>
                  <Plus className="size-3.5" /> Bahan
                </Button>
              </div>
              {form.ingredients.length === 0 ? (
                <p className="text-xs text-stone-400">Belum ada bahan.</p>
              ) : (
                form.ingredients.map((item, index) => (
                  <div key={index} className="flex flex-wrap items-end gap-2">
                    <div className="min-w-[140px] flex-1 space-y-1">
                      <Select
                        value={item.ingredient_id == null ? "" : String(item.ingredient_id)}
                        onChange={(e) => {
                          const id = e.target.value === "" ? null : Number(e.target.value);
                          const found = ingredients.find((i) => Number(i.id) === id);
                          patchIngredient(index, { ingredient_id: id, name: found ? String(found.name) : item.name });
                        }}
                      >
                        <option value="">— pilih bahan —</option>
                        {ingredients.map((i) => <option key={String(i.id)} value={String(i.id)}>{String(i.name)}</option>)}
                      </Select>
                    </div>
                    <Input className="w-20" type="number" step="any" value={item.quantity} onChange={(e) => patchIngredient(index, { quantity: Number(e.target.value) })} aria-label="Jumlah" />
                    <Input className="w-16" value={item.unit} onChange={(e) => patchIngredient(index, { unit: e.target.value })} aria-label="Satuan" />
                    <Input className="w-24" type="number" value={item.estimated_price} onChange={(e) => patchIngredient(index, { estimated_price: Number(e.target.value) })} aria-label="Harga" />
                    <Button type="button" intent="ghost" size="icon" className="size-8 text-red-600" aria-label="Hapus bahan" onClick={() => patch({ ingredients: form.ingredients.filter((_, i) => i !== index) })}>
                      <X className="size-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
              <Label>Kandungan gizi (per resep)</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <div className="space-y-1"><Label htmlFor="n-cal" className="text-xs">Kalori</Label><Input id="n-cal" type="number" value={form.calories} onChange={(e) => patch({ calories: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label htmlFor="n-pro" className="text-xs">Protein</Label><Input id="n-pro" type="number" value={form.protein} onChange={(e) => patch({ protein: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label htmlFor="n-car" className="text-xs">Karbo</Label><Input id="n-car" type="number" value={form.carbohydrates} onChange={(e) => patch({ carbohydrates: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label htmlFor="n-fat" className="text-xs">Lemak</Label><Input id="n-fat" type="number" value={form.fat} onChange={(e) => patch({ fat: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label htmlFor="n-fib" className="text-xs">Serat</Label><Input id="n-fib" type="number" value={form.fiber} onChange={(e) => patch({ fiber: Number(e.target.value) })} /></div>
              </div>
            </div>

            <FieldError>{error}</FieldError>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" intent="ghost" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" intent="primary" loading={busy}>Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Input tersembunyi untuk aksi "Foto" pada baris tabel. */}
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => void padaFotoTerpilih(event)}
      />

      <Dialog open={preview !== null} onOpenChange={(buka) => (buka ? null : setPreview(null))}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{preview?.alt ?? "Foto menu"}</DialogTitle>
          </DialogHeader>
          <div className="relative">
            {preview ? (
              <img
                src={preview.url}
                alt={preview.alt}
                className="max-h-[60vh] w-full rounded-xl object-contain"
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
