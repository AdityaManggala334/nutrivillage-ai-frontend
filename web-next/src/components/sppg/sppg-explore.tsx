"use client";

import { Calculator, Lock, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ErrorState } from "@/components/error-state";
import { GoalWeightStrip } from "@/components/explore/goal-weight-strip";
import { SppgPlanExplanation } from "@/components/sppg/sppg-plan-explanation";
import { Reveal } from "@/components/motion/reveal";
import {
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  FieldError,
  GlassCard,
  Input,
  Label,
  RupiahInput,
  Select,
  Skeleton,
} from "@/components/ui";
import { useSppgPlan } from "@/hooks/use-sppg-plan";
import { useMealPlanEntryMutations } from "@/hooks/use-sppg-meal-plan";
import { useSchools } from "@/hooks/use-schools";
import {
  DAYS,
  DAY_LABELS,
  DEFAULT_WEEK_ID,
  MADIUN_REGION,
  SPPG_BUDGET_PER_PORSI,
  SPPG_COMPONENT_LABELS,
} from "@/lib/constants";
import { cn, formatRupiah, hashObject } from "@/lib/utils";
import type { DayOfWeek, SppgComponent } from "@/schemas/domain";
import { ALLERGY_OPTIONS } from "@/schemas/explore";
import type { SppgPlanInput } from "@/server/sppg-plan";
import { SppgPlanSchema, type SppgPlan } from "@/schemas/sppg-plan";
import {
  BENEFICIARY_LEVEL_LABELS,
  BENEFICIARY_LEVEL_ORDER,
  SERVING_TIME_LABELS,
  servingTimeOf,
  type BeneficiaryLevel,
} from "@/schemas/school";
import {
  useSppgStore,
  loadSppgInput,
  loadSppgPlan,
  saveSppgInput,
  saveSppgPlan,
  type PorsiRow,
} from "@/stores/sppg-store";

interface RowInput {
  readonly id: number;
  level: BeneficiaryLevel;
  count: string;
  /** Anggaran per porsi untuk jenjang ini, digit polos (mis. "8000"). */
  budget: string;
}

interface AddTarget {
  readonly recipeId: string;
  readonly recipeName: string;
  readonly component: SppgComponent;
  readonly level: BeneficiaryLevel;
}

let rowSeq = 0;
const newRow = (level: BeneficiaryLevel = "sd_1_3"): RowInput => ({
  id: (rowSeq += 1),
  level,
  count: "",
  budget: String(SPPG_BUDGET_PER_PORSI[level]),
});

/** Payload input + tampilan form yang dipulihkan saat kembali dari detail. */
interface SavedInput {
  readonly payload: SppgPlanInput;
  readonly rows: ReadonlyArray<{
    readonly level: BeneficiaryLevel;
    readonly count: string;
    readonly budget: string;
  }>;
  readonly label: string;
  readonly schoolId: string;
}

/** Explore Menu SPPG — input manual atau template dari Data Sekolah. */
export function SppgExplore() {
  const schoolsQuery = useSchools();
  const setContext = useSppgStore((state) => state.setContext);
  const { assign } = useMealPlanEntryMutations(DEFAULT_WEEK_ID);

  const [rows, setRows] = useState<RowInput[]>([]);
  const [templateSchoolId, setTemplateSchoolId] = useState("");
  const [label, setLabel] = useState("Input manual");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [payload, setPayload] = useState<SppgPlanInput | null>(null);
  /** Rencana dari sessionStorage; dipakai agar Back tidak perlu memanggil mesin. */
  const [initialPlan, setInitialPlan] = useState<SppgPlan | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [addTarget, setAddTarget] = useState<AddTarget | null>(null);
  const [addDay, setAddDay] = useState<DayOfWeek>("senin");
  const [assignedMsg, setAssignedMsg] = useState<string | null>(null);

  // Pulihkan input & hasil terakhir (dari halaman detail, atau reload tab).
  useEffect(() => {
    const tersimpan = loadSppgInput<SavedInput>();
    if (tersimpan?.payload) {
      setPayload(tersimpan.payload);
      setRows(
        tersimpan.rows.map((row) => ({
          id: (rowSeq += 1),
          level: row.level,
          count: row.count,
          budget: row.budget,
        })),
      );
      setLabel(tersimpan.label);
      setTemplateSchoolId(tersimpan.schoolId ?? "");
      const parsed = SppgPlanSchema.safeParse(
        loadSppgPlan<unknown>(hashObject(tersimpan.payload)),
      );
      setInitialPlan(parsed.success ? parsed.data : null);
    }
  }, []);

  const planQuery = useSppgPlan(payload, initialPlan);

  // Simpan rencana ke sessionStorage agar halaman detail tidak perlu memanggil
  // mesin lagi (1 panggilan mesin = 1 kuota 5x/jam).
  useEffect(() => {
    if (payload && planQuery.data) saveSppgPlan(hashObject(payload), planQuery.data);
  }, [payload, planQuery.data]);

  const numericRows: PorsiRow[] = useMemo(
    () =>
      rows
        .map((row) => ({ level: row.level, studentCount: Math.floor(Number(row.count) || 0) }))
        .filter((row) => row.studentCount > 0),
    [rows],
  );
  /** Baris valid beserta anggarannya sendiri (bukan dicocokkan per jenjang). */
  const porsiRows = useMemo(
    () =>
      rows
        .map((row) => ({
          level: row.level,
          studentCount: Math.floor(Number(row.count) || 0),
          budgetPerPortion: Number(row.budget) || 0,
        }))
        .filter((row) => row.studentCount > 0),
    [rows],
  );
  const total = numericRows.reduce((acc, row) => acc + row.studentCount, 0);

  /** Anggaran total per hari = Σ(anggaran per porsi × siswa) tiap jenjang. */
  const totalBudget = rows.reduce((acc, row) => {
    const students = Math.floor(Number(row.count) || 0);
    return acc + (Number(row.budget) || 0) * students;
  }, 0);

  const addRow = () => setRows((current) => [...current, newRow()]);
  const removeRow = (id: number) => setRows((current) => current.filter((row) => row.id !== id));
  const updateRow = (id: number, patch: Partial<RowInput>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const toggleAllergy = (value: string) =>
    setAllergies((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );

  const pakaiAnggaranMinimum = (level: BeneficiaryLevel, minimum: number) => {
    const nilai = String(Math.ceil(minimum));
    setRows((current) => {
      let sudah = false;
      return current.map((row) => {
        if (!sudah && row.level === level && Math.floor(Number(row.count) || 0) > 0) {
          sudah = true;
          return { ...row, budget: nilai };
        }
        return row;
      });
    });
  };

  const loadTemplate = () => {
    const school = (schoolsQuery.data ?? []).find((item) => String(item.id) === templateSchoolId);
    if (!school) {
      setFormError("Pilih sekolah terlebih dahulu untuk memuat template.");
      return;
    }
    setRows(
      school.groups.map((group) => ({
        id: (rowSeq += 1),
        level: group.level,
        count: String(group.studentCount),
        // Batas tersimpan di Data Sekolah menang atas batas BGN.
        budget: String(group.budgetPerPortion ?? SPPG_BUDGET_PER_PORSI[group.level]),
      })),
    );
    setLabel(school.name);
    setFormError(null);
  };

  const handleGenerate = () => {
    if (numericRows.length === 0) {
      setFormError("Isi minimal satu jenjang dengan jumlah siswa, atau muat template dari Data Sekolah.");
      return;
    }
    const tanpaAnggaran = rows.find(
      (row) => Math.floor(Number(row.count) || 0) > 0 && !(Number(row.budget) > 0),
    );
    if (tanpaAnggaran) {
      setFormError(
        `Anggaran ${BENEFICIARY_LEVEL_LABELS[tanpaAnggaran.level]} belum diisi.`,
      );
      return;
    }
    setFormError(null);
    setContext({
      rows: numericRows,
      label,
      // Planner & Daftar Belanja bekerja per satu kelompok.
      budgetPerPortion: porsiRows[0]?.budgetPerPortion || null,
    });
    const payloadBaru: SppgPlanInput = {
      name: label.trim().length >= 3 ? label.trim() : "SPPG Contoh",
      region: MADIUN_REGION,
      allergies,
      groups: porsiRows.map((row) => ({
        level: row.level,
        studentCount: row.studentCount,
        budgetPerPortion: row.budgetPerPortion || null,
      })),
    };
    setPayload(payloadBaru);
    saveSppgInput({
      payload: payloadBaru,
      rows: porsiRows.map((row) => ({
        level: row.level,
        count: String(row.studentCount),
        budget: String(row.budgetPerPortion),
      })),
      label,
      schoolId: templateSchoolId,
    });
    setInitialPlan(null);
  };

  const confirmAdd = () => {
    if (!addTarget) return;
    const school = (schoolsQuery.data ?? []).find(
      (item) => String(item.id) === templateSchoolId,
    );
    const group = school?.groups.find((item) => item.level === addTarget.level) ?? null;
    if (!school || !group) {
      setAssignedMsg("Muat template dari Data Sekolah dulu agar menu bisa disimpan ke paket kelompok.");
      setAddTarget(null);
      return;
    }
    setContext({
      rows: numericRows,
      label,
      budgetPerPortion: group.budgetPerPortion ?? SPPG_BUDGET_PER_PORSI[group.level],
      schoolId: String(school.id),
      groupId: String(group.id),
    });
    assign.mutate({
      weekId: DEFAULT_WEEK_ID,
      day: addDay,
      slot: group.level === "sd_1_3" ? "sarapan" : "makan-siang",
      recipeId: addTarget.recipeId,
      note: "",
      schoolId: String(school.id),
      groupId: String(group.id),
      component: addTarget.component,
    });
    setAssignedMsg(
      `${addTarget.recipeName} (${SPPG_COMPONENT_LABELS[addTarget.component]}) ditambahkan ke ${DAY_LABELS[addDay]} — ${school.name}.`,
    );
    setAddTarget(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <GlassCard className="h-fit p-5">
        <div className="space-y-5">
          {/* Template dari Data Sekolah */}
          <div className="space-y-2">
            <Label htmlFor="template-school">Template dari Data Sekolah</Label>
            <div className="flex gap-2">
              <Select
                id="template-school"
                value={templateSchoolId}
                onChange={(event) => setTemplateSchoolId(event.target.value)}
              >
                <option value="">— Pilih sekolah —</option>
                {(schoolsQuery.data ?? []).map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.name}
                  </option>
                ))}
              </Select>
              <Button type="button" intent="secondary" onClick={loadTemplate}>
                <Wand2 className="size-4" aria-hidden="true" /> Muat
              </Button>
            </div>
            <p className="text-xs text-stone-500">
              Atau isi manual di bawah. Template mengisi jumlah siswa per jenjang dari sekolah
              tersimpan.
            </p>
          </div>

          {/* Baris jenjang */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
                Jenjang & jumlah siswa
              </span>
              <span className="text-xs text-stone-400">{total} siswa</span>
            </div>
            <p className="text-xs leading-relaxed text-stone-500">
              Tiap baris = satu kelompok penerima. Isi jenjang, jumlah siswa, dan anggaran per
              porsinya.
            </p>

            {rows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-stone-300 px-3 py-4 text-center text-xs text-stone-400 dark:border-stone-700">
                Belum ada jenjang. Tambah baris atau muat template.
              </p>
            ) : (
              <ul className="space-y-2">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="space-y-2 rounded-xl border border-stone-200 p-2.5 dark:border-stone-800"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_4.75rem_auto] items-end gap-2 sm:grid-cols-[minmax(0,1fr)_6.5rem_auto]">
                      <div className="min-w-0">
                        <Label
                          htmlFor={`sppg-level-${row.id}`}
                          className="mb-1 block text-xs text-stone-500"
                        >
                          Jenjang
                        </Label>
                        <Select
                          id={`sppg-level-${row.id}`}
                          aria-label="Jenjang"
                          value={row.level}
                          onChange={(event) => {
                            const level = event.target.value as BeneficiaryLevel;
                            // Anggaran ikut default jenjang baru agar tidak ada angka nyasar.
                            updateRow(row.id, {
                              level,
                              budget: String(SPPG_BUDGET_PER_PORSI[level]),
                            });
                          }}
                        >
                          {BENEFICIARY_LEVEL_ORDER.map((level) => (
                            <option key={level} value={level}>
                              {BENEFICIARY_LEVEL_LABELS[level]}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <Label
                          htmlFor={`sppg-count-${row.id}`}
                          className="mb-1 block text-xs text-stone-500"
                        >
                          Jumlah siswa
                        </Label>
                        <Input
                          id={`sppg-count-${row.id}`}
                          aria-label={`Jumlah siswa ${BENEFICIARY_LEVEL_LABELS[row.level]}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1}
                          className="tabular-nums"
                          placeholder="0"
                          value={row.count}
                          onChange={(event) => updateRow(row.id, { count: event.target.value })}
                        />
                      </div>
                      <Button
                        type="button"
                        intent="ghost"
                        size="icon"
                        className="size-10 text-red-500"
                        aria-label={`Hapus baris ${BENEFICIARY_LEVEL_LABELS[row.level]}`}
                        onClick={() => removeRow(row.id)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                    <div>
                      <Label
                        htmlFor={`sppg-budget-${row.id}`}
                        className="mb-1 block text-xs text-stone-500"
                      >
                        Anggaran per porsi
                      </Label>
                      <RupiahInput
                        id={`sppg-budget-${row.id}`}
                        value={row.budget}
                        onChange={(digits) => updateRow(row.id, { budget: digits })}
                        placeholder={String(SPPG_BUDGET_PER_PORSI[row.level])}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <Button type="button" intent="outline" size="sm" onClick={addRow}>
              <Plus className="size-4" aria-hidden="true" /> Tambah jenjang
            </Button>
            <p className="text-xs text-stone-500">
              Batas BGN: SD kelas 1–3 Rp 8.000, SD kelas 4–6 Rp 10.000 per porsi. Jika harga bahan
              saat ini membuat paket minimum lebih mahal, naikkan angka anggaran di atas sebelum
              menghitung ulang.
            </p>
          </div>

          <div className="space-y-1.5 border-t border-stone-200 pt-4 dark:border-stone-800">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-200">
              Bobot penilaian menu
            </p>
            {/* Mesin SPPG memakai bobot SystemConfig, bukan tujuan gizi pengguna. */}
            <GoalWeightStrip goal="seimbang" />
            <p className="text-xs text-stone-500">
              Bobot tetap untuk semua rencana massal; admin dapat menyetelnya.
            </p>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-stone-700 dark:text-stone-200">
              Alergi / pantangan
            </legend>
            <div className="flex flex-wrap gap-2">
              {ALLERGY_OPTIONS.map((option) => {
                const active = allergies.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAllergy(option)}
                    className={cn(
                      "press rounded-full border px-3 py-1.5 text-xs font-medium transition",
                      active
                        ? "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                        : "border-stone-300 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800",
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            {MADIUN_REGION} · rekomendasi hanya untuk wilayah ini
          </p>

          <div className="rounded-xl bg-brand-50/70 p-3 text-xs text-brand-900 dark:bg-brand-950/40 dark:text-brand-100">
            <p className="flex items-center gap-1.5 font-semibold">
              <Calculator className="size-3.5" aria-hidden="true" /> Ringkasan porsi
            </p>
            <ul className="mt-1 space-y-0.5">
              {rows
                .filter((row) => Math.floor(Number(row.count) || 0) > 0)
                .map((row) => (
                  <li key={row.id} className="flex justify-between gap-3 tabular-nums">
                    <span>
                      {BENEFICIARY_LEVEL_LABELS[row.level]} · {Math.floor(Number(row.count))} siswa
                    </span>
                    <span>
                      {formatRupiah(Number(row.budget) || 0)} ={" "}
                      <strong>
                        {formatRupiah(
                          (Number(row.budget) || 0) * Math.floor(Number(row.count)),
                        )}
                      </strong>
                    </span>
                  </li>
                ))}
            </ul>
            <p className="mt-1 border-t border-brand-200/60 pt-1 dark:border-brand-800/60">
              {total} siswa • anggaran total per hari{" "}
              <strong>{formatRupiah(totalBudget)}</strong>
            </p>
          </div>

          {formError ? <FieldError>{formError}</FieldError> : null}

          <Button fullWidth size="lg" loading={planQuery.isFetching} onClick={handleGenerate}>
            <Sparkles className="size-4" aria-hidden="true" /> Hitung Rekomendasi
          </Button>
        </div>
      </GlassCard>

      <div className="min-w-0">
        {assignedMsg ? (
          <p className="mb-3 rounded-xl bg-brand-50 px-4 py-2.5 text-sm text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
            {assignedMsg}
          </p>
        ) : null}

        {!payload ? (
          <GlassCard tone="subtle" className="p-8 text-center">
            <p className="text-sm font-semibold text-stone-800">Belum ada rekomendasi</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
              Tambahkan jenjang & jumlah siswa (atau muat template dari Data Sekolah), tetapkan
              anggaran per porsi untuk tiap jenjang, lalu tekan Hitung Rekomendasi.
            </p>
          </GlassCard>
        ) : planQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-52 w-full" />
            ))}
          </div>
        ) : planQuery.isError ? (
          <ErrorState
            title="Rekomendasi belum dapat dimuat"
            message={
              planQuery.error instanceof Error
                ? planQuery.error.message
                : "Terjadi kesalahan."
            }
            action={
              <Button intent="danger" onClick={() => void planQuery.refetch()}>
                Coba Lagi
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {planQuery.data!.warnings.length ? (
              <ul className="rounded-xl bg-harvest-50 p-4 text-xs leading-relaxed text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100">
                {planQuery.data!.warnings.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            ) : null}

            {planQuery.data!.groups.map((group, index) => (
              <Reveal key={`${group.level}-${index}`} delay={index * 70}>
                <GlassCard className="group relative p-5 transition-shadow duration-150 hover:shadow-lg focus-within:shadow-lg focus-within:ring-2 focus-within:ring-brand-500">
                  {/* Stretched link: seluruh kartu jadi target klik tanpa membungkus
                      tombol `+` di dalam anchor (nested interactive). */}
                  <Link
                    href={`/sppg/explore/${encodeURIComponent(group.level)}?h=${hashObject(payload)}&g=${index}`}
                    aria-label={`Buka rincian ${group.label}`}
                    className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none"
                  />
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-stone-400">{group.students} siswa</p>
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
                        {group.label}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-stone-400">
                        Rincian gizi &amp; penjelasan
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.items.length === 0 ? (
                        <Badge tone="danger">Anggaran tidak cukup</Badge>
                      ) : (
                        <>
                          <Badge tone={group.withinBudget ? "brand" : "danger"}>
                            {formatRupiah(group.costPerPortion)} / porsi
                          </Badge>
                          <Badge tone="neutral">
                            {formatRupiah(group.batchCost)} dari {formatRupiah(group.batchBudget)}
                          </Badge>
                          <Badge tone={group.energyPct < 80 ? "harvest" : "brand"}>
                            Energi {Math.round(group.energyPct)}%
                          </Badge>
                          <Badge tone={group.proteinPct < 80 ? "harvest" : "brand"}>
                            Protein {Math.round(group.proteinPct)}%
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>

                  {group.items.length === 0 ? (
                    <div className="mt-3 space-y-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-800 dark:bg-red-950/40 dark:text-red-200">
                      <p>
                        Tidak ada paket yang muat di anggaran {formatRupiah(group.budgetPerPortion)}
                        /porsi untuk kelompok ini. Naikkan anggaran, atau kurangi komponen wajib.
                        Sistem tidak menurunkan standar gizi secara diam-diam.
                      </p>
                      {group.minimumBudget ? (
                        <Button
                          type="button"
                          size="sm"
                          intent="secondary"
                          className="relative z-20"
                          onClick={() =>
                            pakaiAnggaranMinimum(
                              group.level as BeneficiaryLevel,
                              group.minimumBudget ?? group.budgetPerPortion,
                            )
                          }
                        >
                          Isi anggaran minimum {formatRupiah(Math.ceil(group.minimumBudget))}
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <li key={`${group.level}-${item.recipeId}`} className="flex items-center gap-2">
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600 uppercase dark:bg-stone-800 dark:text-stone-300">
                          {item.slot}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-stone-800 dark:text-stone-100">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-stone-400 tabular-nums">
                          {formatRupiah(item.cost)}
                        </span>
                        <Button
                          size="sm"
                          intent="ghost"
                          className="relative z-20 shrink-0"
                          aria-label={`Rencanakan ${item.name}`}
                          onClick={() =>
                            setAddTarget({
                              recipeId: String(item.recipeId),
                              recipeName: item.name,
                              component: item.slot as SppgComponent,
                              level: group.level as BeneficiaryLevel,
                            })
                          }
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                  )}
                </GlassCard>
              </Reveal>
            ))}

            <SppgPlanExplanation plan={planQuery.data!} />
          </div>
        )}
      </div>

      {addTarget ? (
        <Dialog open onOpenChange={(open) => (open ? undefined : setAddTarget(null))}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambahkan ke Paket</DialogTitle>
              <DialogDescription>
                {addTarget.recipeName} • {SPPG_COMPONENT_LABELS[addTarget.component]}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <Label htmlFor="add-day">Hari distribusi</Label>
              <Select
                id="add-day"
                value={addDay}
                onChange={(event) => setAddDay(event.target.value as DayOfWeek)}
              >
                {DAYS.filter((day) => day !== "minggu").map((day) => (
                  <option key={day} value={day}>
                    {DAY_LABELS[day]}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-stone-500">
                Waktu sajian mengikuti jenjang ({SERVING_TIME_LABELS[servingTimeOf(addTarget.level)]}),
                bukan dipilih manual.
              </p>
            </div>
            <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <DialogClose asChild>
                <Button type="button" intent="outline">
                  Batal
                </Button>
              </DialogClose>
              <Button onClick={confirmAdd} loading={assign.isPending}>
                Tambahkan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
