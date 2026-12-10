"use client";

import { create } from "zustand";
import type { BeneficiaryLevel } from "@/schemas/school";

/**
 * Client UI State untuk alur Petugas SPPG.
 *
 * Hanya menyimpan *konteks* (kelompok penerima yang sedang disusun). Rencana
 * menu tidak lagi disimpan di sini: ia hidup di tabel `meal_plans` lewat
 * `/api/meal-plans`, sehingga tidak hilang saat halaman dimuat ulang.
 */

export interface PorsiRow {
  readonly level: BeneficiaryLevel;
  readonly studentCount: number;
}

export interface SppgState {
  rows: PorsiRow[];
  label: string;
  budgetPerPortion: number | null;
  /** Sekolah & kelompok penerima aktif; null = input manual di Explore. */
  schoolId: string | null;
  groupId: string | null;

  setContext: (input: {
    rows: PorsiRow[];
    label: string;
    budgetPerPortion?: number | null;
    schoolId?: string | null;
    groupId?: string | null;
  }) => void;
}

export const totalPorsi = (rows: readonly PorsiRow[]): number =>
  rows.reduce((total, row) => total + row.studentCount, 0);

export const useSppgStore = create<SppgState>()((set) => ({
  rows: [],
  label: "Input manual",
  budgetPerPortion: null,
  schoolId: null,
  groupId: null,

  setContext: ({ rows, label, budgetPerPortion, schoolId, groupId }) =>
    set({
      rows,
      label,
      budgetPerPortion: budgetPerPortion ?? null,
      schoolId: schoolId ?? null,
      groupId: groupId ?? null,
    }),
}));
