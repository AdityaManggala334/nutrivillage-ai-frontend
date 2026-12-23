import { formatNumber } from "./utils";

/** Format berat pembelian backend tanpa konversi ulang. */
export function formatPurchaseWeight(
  gram: number | null | undefined,
  kg: number | null | undefined,
): string {
  if (kg !== null && kg !== undefined && kg >= 1) {
    return `${formatNumber(kg)} kg`;
  }
  if (gram !== null && gram !== undefined) {
    return `${formatNumber(gram)} g`;
  }
  return "Belum tersedia";
}

/** Faktor ekuivalensi energi keluarga; bukan jumlah orang/porsi fisik. */
export function formatFaktorEkuivalen(
  faktor: number | null | undefined,
): string {
  return faktor === null || faktor === undefined
    ? "Belum tersedia"
    : `${formatNumber(faktor)}×`;
}
