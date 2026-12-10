"use client";

import { create } from "zustand";

/** Target gizi harian dari rekomendasi terakhir, untuk rekap Meal Planner. */
export interface PlanTarget {
  dailyEnergy: number;
  dailyProtein: number;
  dailyBudget: number;
}

interface PlanTargetState {
  target: PlanTarget | null;
  setTarget: (target: PlanTarget | null) => void;
}

export const usePlanTargetStore = create<PlanTargetState>()((set) => ({
  target: null,
  setTarget: (target) => set({ target }),
}));
