import { formatNumber } from "./utils";

export type NutritionStatusTone = "brand" | "harvest" | "neutral" | "danger";

export function labelStatusNutrisi(status: string | null | undefined): string {
  if (status === "lengkap") return "Lengkap";
  if (status === "sebagian") return "Data belum lengkap";
  if (status === "tidak_tersedia") return "Data tidak tersedia";
  return "Status tidak dikenal";
}

export function toneStatusNutrisi(
  status: string | null | undefined,
): NutritionStatusTone {
  if (status === "lengkap") return "brand";
  if (status === "sebagian") return "harvest";
  return "neutral";
}

export function formatGram(value: number | null | undefined): string {
  return value === null || value === undefined
    ? "Belum tersedia"
    : `${formatNumber(value)} g`;
}

export function formatPersen(value: number | null | undefined): string {
  return value === null || value === undefined
    ? "Belum tersedia"
    : `${formatNumber(value)}%`;
}


export type DataQualityStatus =
  | "verified"
  | "reviewed"
  | "estimated"
  | "unverified"
  | "unknown"
  | "not_available";

const DATA_QUALITY_LABELS: Readonly<Record<DataQualityStatus, string>> = {
  verified: "Terverifikasi",
  reviewed: "Telah ditinjau",
  estimated: "Estimasi",
  unverified: "Belum terverifikasi",
  unknown: "Belum diketahui",
  not_available: "Tidak tersedia",
};

export function labelKualitasData(status: string | null | undefined): string {
  const kunci = String(status ?? "").trim().toLowerCase() as DataQualityStatus;
  return DATA_QUALITY_LABELS[kunci] ?? "Belum diketahui";
}

export function toneKualitasData(
  status: string | null | undefined,
): NutritionStatusTone {
  if (status === "verified") return "brand";
  if (status === "reviewed") return "brand";
  if (status === "estimated") return "harvest";
  if (status === "unverified") return "harvest";
  if (status === "unknown") return "neutral";
  return "neutral";
}

export function formatNilaiAtauBelumTersedia(
  value: number | null | undefined,
  unit: string,
): string {
  return value === null || value === undefined
    ? "Belum tersedia"
    : `${formatNumber(value)}${unit ? ` ${unit}` : ""}`;
}
