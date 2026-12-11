import type { HistoryFilter } from "@/schemas/domain";

/**
 * Modul 7: struktur queryKey terpusat. Selalu gunakan factory ini agar
 * invalidasi cache konsisten dan tidak terjadi typo string key.
 */
export const queryKeys = {
  recipes: {
    all: ["recipes"] as const,
    list: () => ["recipes", "list"] as const,
    detail: (id: string) => ["recipes", "detail", id] as const,
  },
  profile: {
    all: ["profile"] as const,
    detail: () => ["profile", "detail"] as const,
    targets: () => ["profile", "targets"] as const,
  },
  session: {
    all: ["session"] as const,
    detail: () => ["session", "detail"] as const,
  },
  recommendations: {
    all: ["recommendations"] as const,
    byHash: (hash: string) => ["recommendations", hash] as const,
  },
  history: {
    all: ["history"] as const,
    list: (filter: HistoryFilter) => ["history", "list", filter] as const,
  },
  mealPlans: {
    all: ["meal-plans"] as const,
    detail: (weekId: string) => ["meal-plans", weekId] as const,
    /** Paket MBG satu kelompok (sekolah + kelompok) pada satu pekan. */
    scoped: (weekId: string, schoolId: string, groupId: string) =>
      ["meal-plans", weekId, schoolId, groupId] as const,
    /** Semua paket MBG milik pengguna pada satu pekan (ringkasan SPPG). */
    sppg: (weekId: string) => ["meal-plans", weekId, "sppg"] as const,
  },
  shoppingList: {
    all: ["shopping-list"] as const,
    current: () => ["shopping-list", "current"] as const,
    byWeek: (weekId: string) => ["shopping-list", weekId] as const,
  },
  account: {
    all: ["account"] as const,
    detail: () => ["account", "detail"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: () => ["notifications", "list"] as const,
  },
  schools: {
    all: ["schools"] as const,
    list: () => ["schools", "list"] as const,
    detail: (id: number) => ["schools", "detail", id] as const,
  },
  budgetPolicies: {
    all: ["budget-policies"] as const,
    list: () => ["budget-policies", "list"] as const,
  },
  adminUsers: {
    all: ["admin-users"] as const,
    list: () => ["admin-users", "list"] as const,
  },
} as const;
