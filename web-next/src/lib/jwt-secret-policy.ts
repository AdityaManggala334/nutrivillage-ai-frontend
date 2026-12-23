/**
 * Kebijakan JWT_SECRET sisi server. Dipakai oleh next.config (saat `next start`)
 * dan verifikasi sesi server-only; tidak pernah boleh diimpor komponen klien.
 */

export const DEV_JWT_SECRET = "nutrivillage-dev-secret-change-me";

const MIN_LENGTH = 32;
const MIN_UNIQUE_CHARS = 12;
const PLACEHOLDER_MARKERS = ["change-me", "changeme", "example", "placeholder", "your-", "ganti"];

export function jwtSecretProblem(raw: string | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!value) return "kosong";
  if (value === DEV_JWT_SECRET) return "masih memakai default development";
  const low = value.toLowerCase();
  if (PLACEHOLDER_MARKERS.some((marker) => low.includes(marker))) {
    return "terdeteksi placeholder";
  }
  if (value.length < MIN_LENGTH) return `minimal ${MIN_LENGTH} karakter`;
  if (new Set(value).size < MIN_UNIQUE_CHARS) return "variasi karakter terlalu rendah";
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((pola) =>
    pola.test(value),
  ).length;
  if (classes < 2) return "minimal dua jenis karakter";
  return null;
}

export function requireProductionJwtSecret(raw: string | undefined): string {
  const problem = jwtSecretProblem(raw);
  if (problem) {
    throw new Error(
      `Konfigurasi produksi belum aman: JWT_SECRET ${problem}. ` +
        "Set secret acak yang kuat dan sama dengan backend.",
    );
  }
  return (raw ?? "").trim();
}
