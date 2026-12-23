import { labelKualitasData, type NutritionStatusTone } from "./nutrition-display";
import { formatNumber } from "./utils";

const LABELS: Readonly<Record<string, string>> = {
  VERIFIED: "Terverifikasi",
  REVIEWED: "Telah ditinjau",
  ESTIMATED: "Estimasi",
  UNVERIFIED: "Belum terverifikasi",
  UNKNOWN: "Belum diketahui",
  NOT_AVAILABLE: "Tidak tersedia",
  QUARANTINED: "Karantina",
  CONTAINS: "Mengandung alergen",
  NO_KNOWN_ALLERGEN: "Tidak ada alergen diketahui",
  NO_KNOWN_ALLERGEN_IN_REFERENCE_LIST: "Tidak ada pada daftar acuan",
  UNKNOWN_PRODUCT_DEPENDENT: "Bergantung produk",
  ELIGIBLE_SEBAGAI_REFERENSI: "Layak sebagai referensi",
  NEEDS_HUMAN_REVIEW_IDENTITAS: "Perlu tinjauan identitas",
  ELIGIBLE_FOR_CALCULATION: "Layak untuk perhitungan",
  PRODUCTION_CALCULATION: "Kelayakan produksi",
  DEVELOPMENT_CALCULATION: "Kelayakan pengembangan",
  DISPLAY_ONLY: "Hanya tampilan",
  NOT_ELIGIBLE: "Tidak layak",
  MADIUN_LOCAL: "Lokal Madiun",
  PROXY_JAWA_TIMUR: "Proxy Jawa Timur",
  LOCAL_PRODUCTION_AND_MARKET_CONFIRMED: "Produksi & pasar lokal terkonfirmasi",
  LOCAL_PRODUCTION_CONFIRMED: "Produksi lokal terkonfirmasi",
  LOCAL_MARKET_CONFIRMED: "Pasar lokal terkonfirmasi",
  EVIDENCE_INSUFFICIENT: "Bukti belum cukup",
  IDENTITY_UNRESOLVED: "Identitas belum jelas",
  NOT_APPLICABLE: "Tidak berlaku",
  SEASONAL_EVIDENCE_AVAILABLE: "Bukti musiman tersedia",
  NO_SEASONAL_EVIDENCE: "Tidak ada bukti musiman spesifik",
  NARRATIVE_PATTERN_ONLY: "Pola naratif saja",
  TIDAK_ADA_BUKTI_SPESIFIK: "Tidak ada bukti spesifik",
  UNVERIFIED_GENERAL: "Belum terverifikasi umum",
  CATATAN: "Catatan",
  EXACT_MATCH_REVIEWED: "Padanan exact ditinjau",
  NO_MATCH_MASTER: "Belum cocok master",
  KANDIDAT_PARTIAL_VARIETAS: "Kandidat parsial varietas",
  KANDIDAT_STRONG_MATCH_WITH_CAVEAT: "Kandidat kuat dengan catatan",
  KANDIDAT_DUPLIKASI_NANAS_BELUM_DIPUTUSKAN: "Kandidat duplikasi belum diputuskan",
  DARI_MASTER_ASLI_UNVERIFIED: "Dari master asli, belum terverifikasi",
  SESUAI_MASTER_ASLI: "Sesuai master asli",
  IDENTITAS_MASTER_DIPERTAHANKAN: "Identitas master dipertahankan",
  KANDIDAT_UNVERIFIED: "Kandidat belum terverifikasi",
  "B_siap_dengan_catatan": "Siap dengan catatan",
};

export function labelKualitasStatus(status: string | null | undefined): string {
  if (!status) return "Belum tersedia";
  const raw = String(status);
  if (LABELS[raw]) return LABELS[raw];
  const upper = raw.toUpperCase();
  if (LABELS[upper]) return LABELS[upper];
  const low = raw.toLowerCase();
  if (["verified", "reviewed", "estimated", "unverified", "unknown", "not_available"].includes(low)) {
    return labelKualitasData(low);
  }
  return raw.replaceAll("_", " ");
}

export function toneKualitasStatus(status: string | null | undefined): NutritionStatusTone {
  const raw = String(status ?? "").toUpperCase();
  if (["QUARANTINED", "CONTAINS"].includes(raw)) return "danger";
  if (
    [
      "VERIFIED",
      "REVIEWED",
      "PRODUCTION_CALCULATION",
      "ELIGIBLE_FOR_CALCULATION",
      "ELIGIBLE_SEBAGAI_REFERENSI",
      "MADIUN_LOCAL",
      "LOCAL_PRODUCTION_AND_MARKET_CONFIRMED",
      "LOCAL_PRODUCTION_CONFIRMED",
      "LOCAL_MARKET_CONFIRMED",
      "SEASONAL_EVIDENCE_AVAILABLE",
      "EXACT_MATCH_REVIEWED",
      "KANDIDAT_STRONG_MATCH_WITH_CAVEAT",
    ].includes(raw)
  ) {
    return "brand";
  }
  if (
    [
      "ESTIMATED",
      "UNVERIFIED",
      "DEVELOPMENT_CALCULATION",
      "DISPLAY_ONLY",
      "PROXY_JAWA_TIMUR",
      "EVIDENCE_INSUFFICIENT",
      "IDENTITY_UNRESOLVED",
      "NEEDS_HUMAN_REVIEW_IDENTITAS",
      "KANDIDAT_PARTIAL_VARIETAS",
      "KANDIDAT_UNVERIFIED",
      "DARI_MASTER_ASLI_UNVERIFIED",
    ].includes(raw)
  ) {
    return "harvest";
  }
  return "neutral";
}

const NUTRIENT_LABELS: Readonly<Record<string, { label: string; unit: string }>> = {
  energi_kkal: { label: "Energi", unit: "kkal" },
  protein_g: { label: "Protein", unit: "g" },
  karbohidrat_g: { label: "Karbohidrat", unit: "g" },
  lemak_g: { label: "Lemak", unit: "g" },
  serat_g: { label: "Serat", unit: "g" },
  natrium_mg: { label: "Natrium", unit: "mg" },
  kalium_mg: { label: "Kalium", unit: "mg" },
  kalsium_mg: { label: "Kalsium", unit: "mg" },
  besi_mg: { label: "Besi", unit: "mg" },
  seng_mg: { label: "Seng", unit: "mg" },
  tembaga_mg: { label: "Tembaga", unit: "mg" },
  fosfor_mg: { label: "Fosfor", unit: "mg" },
  niasin_mg: { label: "Niasin", unit: "mg" },
  vitamin_a_ug: { label: "Vitamin A", unit: "mcg" },
  karoten_ug: { label: "Karoten", unit: "mcg" },
  vitamin_b1_mg: { label: "Vitamin B1", unit: "mg" },
  vitamin_b2_mg: { label: "Vitamin B2", unit: "mg" },
  vitamin_c_mg: { label: "Vitamin C", unit: "mg" },
};

export function labelNutrien(key: string): { label: string; unit: string } {
  return NUTRIENT_LABELS[key] ?? { label: key.replaceAll("_", " "), unit: "" };
}

export function formatNilaiNutrien(
  nilai: number | null | undefined,
  nutrien: string,
): string {
  if (nilai === null || nilai === undefined) return "Tidak diketahui";
  const { unit } = labelNutrien(nutrien);
  return `${formatNumber(nilai)}${unit ? ` ${unit}` : ""}`;
}

export function teksAtauBelumTersedia(value: string | null | undefined): string {
  if (value === null || value === undefined || !String(value).trim()) {
    return "Belum tersedia";
  }
  return String(value);
}
