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

const PLAN_STORAGE_PREFIX = "sppg:plan:";
const INPUT_STORAGE_KEY = "sppg:input";

/**
 * Simpan payload input terakhir agar Explore bisa memulihkan hasil saat
 * pengguna menekan Back dari halaman detail — tanpa memanggil mesin lagi.
 * Rencana hasilnya sendiri dibaca dari cache React Query (kunci = hash payload).
 */
export function saveSppgInput(input: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(INPUT_STORAGE_KEY, JSON.stringify(input));
  } catch {
    // Mode privat / kuota penuh: Explore kembali ke keadaan kosong.
  }
}

export function loadSppgInput<T>(): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(INPUT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/**
 * Simpan hasil rencana agar halaman detail bisa membacanya tanpa memanggil
 * mesin lagi (satu panggilan mesin = satu kuota 5x/jam).
 *
 * `sessionStorage`, bukan state memori: survive reload, tetap per-tab, nol
 * perubahan backend. Kalau tab ditutup, data hilang — dan itu wajar, karena
 * rencana belum pernah disimpan permanen di DB.
 */
export function saveSppgPlan(hash: string, plan: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PLAN_STORAGE_PREFIX + hash, JSON.stringify(plan));
  } catch {
    // Kuota storage penuh / mode privat: halaman detail jatuh ke empty state.
  }
}

export function loadSppgPlan<T>(hash: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PLAN_STORAGE_PREFIX + hash);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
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
