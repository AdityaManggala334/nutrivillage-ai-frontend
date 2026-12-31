import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { GlassShell } from "@/components/glass-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Masuk / Daftar",
  description:
    "Masuk atau daftar akun NutriVillage AI untuk menyusun menu bergizi keluarga, atau lanjut sebagai tamu.",
};

const OAUTH_ERRORS: Readonly<Record<string, string>> = {
  unavailable: "Masuk dengan Google belum dikonfigurasi di server.",
  cancelled: "Masuk dengan Google dibatalkan.",
  state: "Sesi masuk dengan Google kedaluwarsa. Silakan coba lagi.",
  missing_code: "Google tidak mengirim kode izin. Silakan coba lagi.",
  token_exchange: "Gagal menukar kode izin Google. Pastikan redirect URI terdaftar.",
  network: "Tidak dapat menghubungi Google. Periksa koneksi lalu coba lagi.",
  inactive: "Akun ini belum aktif atau dinonaktifkan. Hubungi admin.",
  backend: "Layanan masuk dengan Google sedang bermasalah. Coba lagi sebentar.",
};

/** FR-01, FR-02, FR-03: pintu autentikasi. */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const mode = params.mode === "register" ? "register" : "login";
  const errorCode = typeof params.oauth_error === "string" ? params.oauth_error : null;
  const initialError = errorCode
    ? (OAUTH_ERRORS[errorCode] ?? "Masuk dengan Google gagal. Silakan coba lagi.")
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <GlassShell className="flex-1">
        <main id="konten-utama">
          <AuthForm initialState={mode} initialError={initialError} />
        </main>
      </GlassShell>
      <SiteFooter />
    </div>
  );
}
