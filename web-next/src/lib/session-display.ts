import { formatNumber, formatRupiah } from "./utils";

/** Helper tampilan sesi: hanya memformat nilai backend, tanpa menghitung ulang. */
export type KandidatTone = "brand" | "harvest" | "neutral" | "danger";

export function statusKandidatLabel(status: string | null | undefined): string {
  if (status === "terpilih") return "Kandidat terpilih";
  if (status === "tidak_ada_kandidat_terjangkau") return "Tidak ada kandidat terjangkau";
  if (status === "tidak_ada_kandidat") return "Tidak ada kandidat";
  return "Tidak ada rekomendasi";
}

export function statusKandidatTone(status: string | null | undefined): KandidatTone {
  if (status === "terpilih") return "brand";
  if (status === "tidak_ada_kandidat_terjangkau") return "harvest";
  if (status === "tidak_ada_kandidat") return "neutral";
  return "neutral";
}

export function labelStatusAnggaran(status: string | null | undefined): string {
  if (status === "dalam_anggaran") return "Anggaran sesuai";
  if (status === "melebihi_anggaran") return "Melebihi anggaran";
  if (status === "tidak_dievaluasi") return "Belum dievaluasi";
  return "Belum tersedia";
}

export function toneStatusAnggaran(status: string | null | undefined): KandidatTone {
  if (status === "dalam_anggaran") return "brand";
  if (status === "melebihi_anggaran") return "danger";
  return "neutral";
}

export function labelStatusEnergi(status: string | null | undefined): string {
  if (status === "terpenuhi") return "Energi terpenuhi";
  if (status === "tidak_terpenuhi") return "Energi kurang";
  if (status === "data_tidak_lengkap") return "Data nutrisi belum lengkap";
  if (status === "tidak_dievaluasi") return "Belum dievaluasi";
  return "Belum tersedia";
}

export function toneStatusEnergi(status: string | null | undefined): KandidatTone {
  if (status === "terpenuhi") return "brand";
  if (status === "tidak_terpenuhi") return "harvest";
  return "neutral";
}

export function formatRupiahAtau(
  value: number | null | undefined,
  fallback = "Belum tersedia",
): string {
  return value === null || value === undefined ? fallback : formatRupiah(value);
}

export function formatKcal(value: number | null | undefined): string {
  return value === null || value === undefined
    ? "Belum tersedia"
    : `${formatNumber(value)} kkal`;
}

export function labelSisaAnggaran(value: number | null | undefined): string {
  if (value === null || value === undefined) return "Belum dapat dihitung";
  if (value === 0) return "Anggaran tepat terpakai";
  if (value < 0) return `Melebihi anggaran ${formatRupiah(Math.abs(value))}`;
  return `Sisa anggaran ${formatRupiah(value)}`;
}
