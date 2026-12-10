"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { type FormEvent, type ReactNode, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { AdminFoodSafetyActions } from "@/components/admin-food-safety-actions";
import { AdminPagination } from "@/components/admin-pagination";
import { useToast } from "@/components/toast";
import { AdminPriceActions } from "@/components/admin-price-actions";
import {
  AdminActionCell,
  AdminCell,
  AdminPageHeader,
  AdminStatusBadge,
  AdminTable,
  type AdminAlign,
  type AdminStatus,
} from "@/components/admin-table";
import { Badge, Button, Dialog, DialogContent, DialogHeader, DialogTitle, FieldError, Input, Label, Select, Textarea } from "@/components/ui";
import {
  useMasterCreate,
  useMasterDelete,
  useMasterList,
  useMasterUpdate,
  type MasterResource,
  type MasterRow,
} from "@/hooks/use-master";
import { cn, formatDateId, formatRupiah } from "@/lib/utils";
import type { FoodSafetyVerification, PriceStatus } from "@/schemas/admin";

/* ------------------------------------------------------------------ */
/* Label bantu                                                         */
/* ------------------------------------------------------------------ */
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const INGREDIENT_CATEGORIES = ["Pokok", "Protein", "Sayur", "Buah", "Bumbu", "Susu", "Lainnya"];
const SEASONAL_STATUS: Record<string, string> = {
  in_season: "Musim",
  shoulder: "Peralihan",
  off_season: "Luar Musim",
};
const LOCAL_LEVEL: Record<string, string> = {
  abundant: "Melimpah",
  available: "Tersedia",
  limited: "Terbatas",
};
const ARTICLE_CATEGORIES = ["Gizi Dasar", "Pangan Lokal", "Tips Hemat", "Kesehatan"];
const FOOD_SAFETY_VERIFICATION: Record<string, string> = {
  pending: "Menunggu verifikasi",
  verified: "Terverifikasi",
  rejected: "Ditolak",
};

type Ctx = {
  readonly ingredientName: (id: unknown) => string;
  readonly regionName: (id: unknown) => string;
  readonly ingredients: MasterRow[];
  readonly regions: MasterRow[];
};

type Field = {
  readonly name: string;
  readonly label: string;
  readonly type: "text" | "number" | "textarea" | "select" | "checkbox" | "list" | "date";
  readonly options?: readonly { value: string; label: string }[];
  readonly required?: boolean;
  readonly placeholder?: string;
  readonly help?: string;
};

interface FlatConfig {
  readonly title: string;
  readonly description: string;
  readonly columns: readonly {
    readonly header: string;
    readonly render: (row: MasterRow, ctx: Ctx) => ReactNode;
    /** Perataan kolom ini; header ikut menyesuaikan supaya tidak bergeser. */
    readonly align?: AdminAlign;
  }[];
  readonly fields: readonly Field[];
  readonly empty: Record<string, unknown>;
  readonly idOf: (row: MasterRow) => number | string;
  /** true = create/update memakai PUT (upsert), mis. nutrisi. */
  readonly upsert?: boolean;
  /** Aksi tambahan di kolom Aksi (mis. tombol verifikasi harga). */
  readonly extraActions?: (row: MasterRow, ctx: Ctx) => ReactNode;
}

function checkboxCell(value: unknown): ReactNode {
  return value ? <Badge tone="brand">Ya</Badge> : <span className="text-stone-400">Tidak</span>;
}

/** Asal data harga: nilai enum + keterangan bebas dari pengisi. */
const SUMBER_LABEL: Record<string, { tone: "brand" | "harvest" | "info" | "neutral"; label: string }> = {
  manual: { tone: "info", label: "Manual" },
  scraper: { tone: "harvest", label: "Scraper" },
  lapangan: { tone: "brand", label: "Lapangan" },
};

function SumberBadge({ value, note }: { readonly value: string; readonly note?: string }) {
  const meta = SUMBER_LABEL[value] ?? { tone: "neutral" as const, label: value || "Tidak diketahui" };
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge tone={meta.tone}>{meta.label}</Badge>
      {note && note.trim() !== "" ? (
        <span className="text-xs text-stone-500 dark:text-stone-400">{note}</span>
      ) : null}
    </span>
  );
}

const FLAT_CONFIG: Partial<Record<MasterResource, FlatConfig>> = {
  ingredients: {
    title: "Bahan Pangan",
    description: "Kelola data bahan pangan (nama, kategori, satuan, penanda lokal & musim).",
    columns: [
      { header: "Nama", render: (r) => <span className="font-medium">{String(r.name)}</span> },
      { header: "Kategori", render: (r) => <Badge tone="neutral">{String(r.category)}</Badge> },
      { header: "Satuan", render: (r) => String(r.unit) },
      { header: "Lokal", render: (r) => checkboxCell(r.is_local) },
      { header: "Musim", render: (r) => checkboxCell(r.is_in_season) },
      { header: "Dipakai di Menu", render: (r) => `${Number(r.used_in_menus ?? 0)} menu` },
    ],
    fields: [
      { name: "name", label: "Nama bahan", type: "text", required: true },
      { name: "category", label: "Kategori", type: "select", required: true,
        options: INGREDIENT_CATEGORIES.map((c) => ({ value: c, label: c })) },
      { name: "unit", label: "Satuan dasar", type: "text", placeholder: "kg / ikat / liter" },
      { name: "description", label: "Deskripsi (opsional)", type: "textarea" },
      { name: "is_local", label: "Pangan lokal", type: "checkbox" },
      { name: "is_in_season", label: "Sedang musim", type: "checkbox" },
    ],
    empty: { name: "", category: "Pokok", unit: "kg", description: "", is_local: false, is_in_season: false },
    idOf: (r) => Number(r.id),
  },
  seasons: {
    title: "Data Musim",
    description: "Ketersediaan musiman bahan pangan per bulan.",
    columns: [
      { header: "Bahan", render: (r, c) => c.ingredientName(r.ingredient_id) },
      { header: "Bulan", render: (r) => MONTHS[Number(r.month) - 1] ?? String(r.month) },
      { header: "Status", render: (r) => <Badge tone="neutral">{SEASONAL_STATUS[String(r.status)] ?? String(r.status)}</Badge> },
    ],
    fields: [
      { name: "ingredient_id", label: "Bahan", type: "select", required: true, options: [] },
      { name: "month", label: "Bulan", type: "select", required: true,
        options: MONTHS.map((m, i) => ({ value: String(i + 1), label: m })) },
      { name: "status", label: "Status musim", type: "select", required: true,
        options: Object.entries(SEASONAL_STATUS).map(([value, label]) => ({ value, label })) },
    ],
    empty: { ingredient_id: "", month: "1", status: "in_season" },
    idOf: (r) => Number(r.id),
  },
  local: {
    title: "Komoditas Lokal",
    description: "Status ketersediaan lokal bahan pangan per wilayah.",
    columns: [
      { header: "Bahan", render: (r, c) => c.ingredientName(r.ingredient_id) },
      { header: "Wilayah", render: (r, c) => c.regionName(r.region_id) },
      { header: "Tingkat", render: (r) => <Badge tone="neutral">{LOCAL_LEVEL[String(r.level)] ?? String(r.level)}</Badge> },
      { header: "Sumber", render: (r) => (r.source ? String(r.source) : "—") },
    ],
    fields: [
      { name: "ingredient_id", label: "Bahan", type: "select", required: true, options: [] },
      { name: "region_id", label: "Wilayah", type: "select", required: true, options: [] },
      { name: "level", label: "Tingkat ketersediaan", type: "select", required: true,
        options: Object.entries(LOCAL_LEVEL).map(([value, label]) => ({ value, label })) },
      { name: "source", label: "Sumber (opsional)", type: "text" },
    ],
    empty: { ingredient_id: "", region_id: "", level: "available", source: "" },
    idOf: (r) => Number(r.id),
  },
  nutrition: {
    title: "Data Nutrisi",
    description: "Kandungan gizi per 100 g bahan (master TKPI Kemenkes RI).",
    upsert: true,
    columns: [
      { header: "Bahan", render: (r, c) => c.ingredientName(r.ingredient_id) },
      { header: "Kalori", align: "right", render: (r) => <span className="tabular-nums">{Number(r.calories ?? 0)} kkal</span> },
      { header: "Protein", align: "right", render: (r) => <span className="tabular-nums">{Number(r.protein ?? 0)} g</span> },
      { header: "Karbo", align: "right", render: (r) => <span className="tabular-nums">{Number(r.carbs ?? 0)} g</span> },
      { header: "Lemak", align: "right", render: (r) => <span className="tabular-nums">{Number(r.fat ?? 0)} g</span> },
      { header: "Serat", align: "right", render: (r) => <span className="tabular-nums">{Number(r.fiber ?? 0)} g</span> },
      {
        header: "BDD",
        align: "right",
        render: (r) => {
          const bdd = Number(r.bdd_percent ?? 100);
          return (
            <span className={cn("tabular-nums", bdd === 100 && "text-stone-400")}>{bdd}%</span>
          );
        },
      },
      { header: "Kalsium", align: "right", render: (r) => <span className="tabular-nums">{Number(r.calcium_mg ?? 0)} mg</span> },
      { header: "Besi", align: "right", render: (r) => <span className="tabular-nums">{Number(r.iron_mg ?? 0)} mg</span> },
      { header: "Vit A", align: "right", render: (r) => <span className="tabular-nums">{Number(r.vitamin_a_mcg ?? 0)} µg</span> },
      { header: "Vit C", align: "right", render: (r) => <span className="tabular-nums">{Number(r.vitamin_c_mg ?? 0)} mg</span> },
    ],
    fields: [
      { name: "ingredient_id", label: "Bahan", type: "select", required: true, options: [] },
      { name: "calories", label: "Kalori (kkal)", type: "number" },
      { name: "protein", label: "Protein (g)", type: "number" },
      { name: "carbs", label: "Karbohidrat (g)", type: "number" },
      { name: "fat", label: "Lemak (g)", type: "number" },
      { name: "fiber", label: "Serat (g)", type: "number" },
      { name: "bdd_percent", label: "BDD (%)", type: "number" },
      { name: "calcium_mg", label: "Kalsium (mg)", type: "number" },
      { name: "iron_mg", label: "Besi (mg)", type: "number" },
      { name: "vitamin_a_mcg", label: "Vitamin A (µg)", type: "number" },
      { name: "vitamin_c_mg", label: "Vitamin C (mg)", type: "number" },
      { name: "sugar_g", label: "Gula (g)", type: "number" },
      { name: "sodium_mg", label: "Natrium (mg)", type: "number" },
      { name: "source", label: "Sumber data", type: "text" },
    ],
    empty: { ingredient_id: "", calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, bdd_percent: 100, calcium_mg: 0, iron_mg: 0, vitamin_a_mcg: 0, vitamin_c_mg: 0, sugar_g: 0, sodium_mg: 0, source: "TKPI Kemenkes RI" },
    idOf: (r) => Number(r.ingredient_id),
  },
  prices: {
    title: "Harga Pangan",
    description:
      "Data harga bahan. Masukkan harga manual atau hasil scraper, lalu verifikasi agar boleh dipakai Recommendation Engine.",
    columns: [
      { header: "Bahan", render: (r) => <span className="font-medium">{String(r.ingredient_name)}</span> },
      {
        header: "Harga",
        align: "right",
        render: (r) => <span className="tabular-nums">{formatRupiah(Number(r.price))} / {String(r.unit)}</span>,
      },
      { header: "Sumber", render: (r) => <SumberBadge value={String(r.source_type ?? "manual")} note={String(r.source ?? "")} /> },
      { header: "Tanggal", render: (r) => formatDateId(String(r.recorded_date)) },
      { header: "Status", align: "center", render: (r) => <AdminStatusBadge status={String(r.status) as AdminStatus} /> },
    ],
    fields: [
      { name: "ingredient_id", label: "Bahan", type: "select", required: true, options: [] },
      { name: "price", label: "Harga (Rp)", type: "number", required: true },
      { name: "unit", label: "Satuan", type: "text", placeholder: "kg / ikat / liter", required: true },
      { name: "source", label: "Sumber data", type: "text", required: true, placeholder: "Pasar Madiun / Portal Pasar" },
      { name: "recorded_date", label: "Tanggal pencatatan", type: "date" },
    ],
    empty: {
      ingredient_id: "",
      price: 0,
      unit: "kg",
      source: "",
      recorded_date: new Date().toISOString().slice(0, 10),
    },
    idOf: (r) => Number(r.id),
    extraActions: (r) => (
      <AdminPriceActions id={Number(r.id)} status={String(r.status) as PriceStatus} />
    ),
  },
  "food-safety": {
    title: "Keamanan Pangan",
    description:
      "Kelola penjelasan bahaya & panduan penanganan. Hanya entri terverifikasi yang ditampilkan kepada pengguna.",
    columns: [
      {
        header: "Konteks",
        render: (r) => (
          <div className="min-w-0">
            <p className="font-semibold">{String(r.topic)}</p>
            <p className="mt-1 max-w-md text-xs text-stone-500">{String(r.hazard)}</p>
          </div>
        ),
      },
      { header: "Jenis risiko", render: (r) => String(r.risk_type) },
      {
        header: "Status",
        align: "center",
        render: (r) => (
          <Badge tone={r.verification === "verified" ? "brand" : r.verification === "rejected" ? "danger" : "harvest"}>
            {FOOD_SAFETY_VERIFICATION[String(r.verification)] ?? String(r.verification)}
          </Badge>
        ),
      },
      { header: "Sumber", render: (r) => <span className="text-xs text-stone-500">{String(r.source)}</span> },
    ],
    fields: [
      { name: "topic", label: "Bahan / konteks", type: "text", required: true },
      { name: "risk_type", label: "Jenis risiko", type: "text", required: true },
      { name: "hazard", label: "Bahaya", type: "textarea", required: true },
      { name: "handling", label: "Panduan penanganan", type: "textarea", required: true },
      { name: "source", label: "Sumber", type: "text", required: true },
      {
        name: "verification",
        label: "Status verifikasi",
        type: "select",
        options: Object.entries(FOOD_SAFETY_VERIFICATION).map(([value, label]) => ({ value, label })),
      },
    ],
    empty: {
      topic: "",
      risk_type: "",
      hazard: "",
      handling: "",
      source: "",
      verification: "pending",
    },
    idOf: (r) => Number(r.id),
    extraActions: (r) => (
      <AdminFoodSafetyActions
        id={Number(r.id)}
        verification={String(r.verification) as FoodSafetyVerification}
      />
    ),
  },
  articles: {
    title: "Artikel Gizi",
    description:
      "Artikel edukasi yang tampil di halaman publik /artikel. Satu paragraf per baris pada kolom isi.",
    columns: [
      { header: "Judul", render: (r) => <span className="font-medium">{String(r.title)}</span> },
      { header: "Kategori", render: (r) => <Badge tone="neutral">{String(r.category)}</Badge> },
      { header: "Menit baca", render: (r) => `${r.read_minutes ?? 1}` },
      {
        header: "Ringkasan",
        render: (r) => <span className="line-clamp-2 text-xs text-stone-500">{String(r.excerpt)}</span>,
      },
    ],
    fields: [
      { name: "title", label: "Judul", type: "text", required: true },
      { name: "excerpt", label: "Ringkasan", type: "textarea", required: true },
      {
        name: "category",
        label: "Kategori",
        type: "select",
        required: true,
        options: ARTICLE_CATEGORIES.map((c) => ({ value: c, label: c })),
      },
      { name: "read_minutes", label: "Menit baca", type: "number", required: true },
      {
        name: "body",
        label: "Isi artikel (satu paragraf per baris)",
        type: "list",
        required: true,
        placeholder: "Paragraf pertama\nParagraf kedua",
      },
    ],
    empty: {
      title: "",
      excerpt: "",
      category: "Gizi Dasar",
      read_minutes: 3,
      body: [],
    },
    idOf: (r) => Number(r.id),
  },
};

/* ------------------------------------------------------------------ */
/* Form generik                                                        */
/* ------------------------------------------------------------------ */
function FieldInput({
  field,
  value,
  onChange,
  ctx,
}: {
  readonly field: Field;
  readonly value: unknown;
  readonly onChange: (next: unknown) => void;
  readonly ctx: Ctx;
}) {
  if (field.type === "select") {
    const options = field.name === "ingredient_id"
      ? ctx.ingredients.map((i) => ({ value: String(i.id), label: String(i.name) }))
      : field.name === "region_id"
        ? ctx.regions.map((r) => ({ value: String(r.id), label: String(r.name) }))
        : field.options ?? [];
    return (
      <Select value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} required={field.required}>
        <option value="">— pilih —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Select>
    );
  }
  if (field.type === "textarea") {
    return <Textarea value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />;
  }
  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-200">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-4 rounded border-stone-300" />
        {field.label}
      </label>
    );
  }
  if (field.type === "list") {
    const text = Array.isArray(value) ? (value as string[]).join("\n") : "";
    return (
      <Textarea
        value={text}
        onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
        placeholder={field.placeholder}
      />
    );
  }
  if (field.type === "date") {
    return (
      <Input
        type="date"
        value={value === null || value === undefined ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <Input
      type={field.type === "number" ? "number" : "text"}
      step={field.type === "number" ? "any" : undefined}
      value={value === null || value === undefined ? "" : String(value)}
      onChange={(e) => onChange(field.type === "number" ? Number(e.target.value) : e.target.value)}
      placeholder={field.placeholder}
      required={field.required}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Komponen utama                                                      */
/* ------------------------------------------------------------------ */
export function AdminMasterManager({
  resource,
  note,
}: {
  readonly resource: MasterResource;
  /** Konten tambahan (mis. catatan kebijakan) di bawah judul halaman. */
  readonly note?: ReactNode;
}) {
  const listQuery = useMasterList(resource);
  const ingredientsQuery = useMasterList("ingredients");
  const regionsQuery = useMasterList("regions");

  const createMutation = useMasterCreate(resource);
  const updateMutation = useMasterUpdate(resource, FLAT_CONFIG[resource]?.upsert);
  const deleteMutation = useMasterDelete(resource);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MasterRow | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmRow, setConfirmRow] = useState<MasterRow | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const toast = useToast();

  const ctx: Ctx = {
    ingredients: ingredientsQuery.data ?? [],
    regions: regionsQuery.data ?? [],
    ingredientName: (id) => String((ingredientsQuery.data ?? []).find((i) => i.id === id)?.name ?? "—"),
    regionName: (id) => String((regionsQuery.data ?? []).find((r) => r.id === id)?.name ?? "—"),
  };

  const config = FLAT_CONFIG[resource];

  const semua = useMemo(() => listQuery.data ?? [], [listQuery.data]);
  const q = search.trim().toLowerCase();
  const terfilter = useMemo(
    () =>
      q.length === 0
        ? semua
        : semua.filter((row) => JSON.stringify(row).toLowerCase().includes(q)),
    [semua, q],
  );
  const PAGE_SIZE = 15;
  const pageCount = Math.max(1, Math.ceil(terfilter.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = terfilter.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function openCreate() {
    setEditing(null);
    setValues(config ? { ...config.empty } : {});
    setFormError(null);
    setOpen(true);
  }

  function openEdit(row: MasterRow) {
    setEditing(row);
    setValues({ ...row });
    setFormError(null);
    setOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!config) return;
    const missing = config.fields.find((f) => {
      if (!f.required) return false;
      const raw = values[f.name];
      if (Array.isArray(raw)) return raw.length === 0;
      return raw === "" || raw === undefined || raw === null;
    });
    if (missing) {
      setFormError(`${missing.label} wajib diisi.`);
      return;
    }
    const body: Record<string, unknown> = {};
    for (const field of config.fields) {
      const raw = values[field.name];
      body[field.name] =
        field.type === "number" ? Number(raw ?? 0)
        : field.name.endsWith("_id") ? (raw === "" ? null : Number(raw))
        : raw;
    }
    try {
      if (config.upsert) {
        await updateMutation.mutateAsync({ id: config.idOf({ ...values }), body });
      } else if (editing) {
        await updateMutation.mutateAsync({ id: config.idOf(editing), body });
      } else {
        await createMutation.mutateAsync(body);
      }
      setOpen(false);
      toast.notify("success", editing ? "Perubahan tersimpan." : "Data baru tersimpan.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Gagal menyimpan.");
    }
  }

  async function remove(row: MasterRow) {
    if (!config) return;
    try {
      await deleteMutation.mutateAsync(config.idOf(row));
      toast.notify("success", "Data berhasil dihapus.");
    } catch (error) {
      toast.notify("danger", error instanceof Error ? error.message : "Gagal menghapus.");
    } finally {
      setConfirmRow(null);
    }
  }

  const busy = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  return (
    <div>
      <AdminPageHeader
        title={config?.title ?? "Data Master"}
        description={config?.description ?? ""}
        action={
          <Button intent="primary" size="sm" onClick={openCreate} disabled={!config}>
            <Plus className="size-4" aria-hidden="true" /> Tambah
          </Button>
        }
      />

      <div className="mb-4 flex justify-end">
        <Input
          type="search"
          className="w-full sm:w-64"
          value={search}
          placeholder="Cari data…"
          aria-label={`Cari ${config?.title ?? "data"}`}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
        />
      </div>

      {note}

      {listQuery.isLoading ? (
        <AdminTable
          headers={[...(config?.columns.map((c) => c.header) ?? []), "Aksi"]}
          aligns={[...(config?.columns.map((c) => c.align ?? "left") ?? []), "right"]}
          minWidth={`${Math.max(720, ((config?.columns.length ?? 0) + 1) * 112)}px`}
          loading
        >
          <tr aria-hidden="true" />
        </AdminTable>
      ) : listQuery.isError ? (
        <p role="alert" className="rounded-2xl px-4 py-6 text-center text-sm text-red-600">
          {listQuery.error instanceof Error ? listQuery.error.message : "Gagal memuat data."}
        </p>
      ) : (listQuery.data ?? []).length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500 dark:border-stone-700">
          {search.trim() ? `Tidak ada data yang cocok dengan pencarian "${search}".` : <>Belum ada data. Klik <b>Tambah</b> untuk membuat.</>}
        </p>
      ) : (
        <AdminTable
          headers={[...(config?.columns.map((c) => c.header) ?? []), "Aksi"]}
          aligns={[...(config?.columns.map((c) => c.align ?? "left") ?? []), "right"]}
          minWidth={`${Math.max(720, ((config?.columns.length ?? 0) + 1) * 112)}px`}
        >
          {paged.map((row) => (
            <tr key={String(config?.idOf(row))} className="transition hover:bg-stone-50 dark:hover:bg-stone-800/40">
              {config?.columns.map((col) => (
                <AdminCell key={col.header} align={col.align}>
                  {col.render(row, ctx)}
                </AdminCell>
              ))}
              <AdminActionCell>
                  {config?.extraActions ? config.extraActions(row, ctx) : null}
                  <Button intent="ghost" size="sm" className="text-xs" onClick={() => openEdit(row)}>
                    <Pencil className="size-3.5" aria-hidden="true" /> Ubah
                  </Button>
                  <Button intent="ghost" size="icon" className="size-8 text-red-600" aria-label={`Hapus ${String(row.name ?? "data")}`} onClick={() => setConfirmRow(row)} disabled={busy}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
              </AdminActionCell>
            </tr>
          ))}
        </AdminTable>
      )}
      {terfilter.length > 0 ? (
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
      ) : null}

      <ConfirmDialog
        open={confirmRow !== null}
        onOpenChange={(b) => (b ? setConfirmRow(confirmRow) : setConfirmRow(null))}
        title="Hapus data ini?"
        description={`Data "${String(confirmRow?.name ?? "")}" akan dihapus permanen dan tidak dapat dibatalkan.`}
        loading={deleteMutation.isPending}
        onConfirm={() => confirmRow && void remove(confirmRow)}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing || FLAT_CONFIG[resource]?.upsert ? "Ubah" : "Tambah"} {config?.title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            {(config?.fields ?? []).map((field) => (
              <div key={field.name} className="space-y-1">
                {field.type !== "checkbox" ? <Label htmlFor={field.name}>{field.label}</Label> : null}
                <FieldInput
                  field={field}
                  value={values[field.name]}
                  onChange={(next) => setValues((prev) => ({ ...prev, [field.name]: next }))}
                  ctx={ctx}
                />
              </div>
            ))}
            <FieldError>{formError}</FieldError>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" intent="ghost" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" intent="primary" loading={busy}>Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
