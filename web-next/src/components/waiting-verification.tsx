"use client";

import { Hourglass } from "lucide-react";
import { useState } from "react";
import { Button, GlassCard } from "@/components/ui";
import { useSession } from "@/hooks/use-session";

/** Halaman status akun Petugas SPPG setelah profil tahap 2 disimpan. */
export function WaitingVerification() {
  const session = useSession();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/login");
    }
  };

  return (
    <section aria-labelledby="waiting-title" className="app-container py-14">
      <div className="mx-auto w-full max-w-lg">
        <GlassCard tone="strong" className="animate-scale-in p-6 text-center sm:p-8">
          <span
            className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-harvest-100 text-harvest-700 dark:bg-harvest-900/40 dark:text-harvest-300"
            aria-hidden="true"
          >
            <Hourglass className="size-8 animate-pulse" />
          </span>

          <span className="mt-4 flex items-center justify-center gap-1.5" aria-hidden="true">
            <span className="size-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.2s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.1s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-brand-500" />
          </span>

          <h1 id="waiting-title" className="mt-5 text-2xl sm:text-3xl">
            Akun Anda Sedang Diverifikasi
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            Terima kasih telah mendaftar sebagai Petugas SPPG. Akun Anda akan diverifikasi oleh
            admin dalam 1x24 jam. Kami akan mengirimkan notifikasi setelah akun aktif.
          </p>

          <p className="mt-5 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-700 dark:bg-stone-800/70 dark:text-stone-200">
            Email terdaftar:{" "}
            <span className="font-semibold break-all">
              {session.data?.email ?? "Memuat email…"}
            </span>
          </p>

          {statusMessage ? (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800 dark:bg-brand-950/50 dark:text-brand-200"
            >
              {statusMessage}
            </p>
          ) : null}

          <div className="mt-6 space-y-3">
            <Button
              size="lg"
              fullWidth
              onClick={() =>
                setStatusMessage(
                  "Akun masih menunggu verifikasi admin. Silakan cek kembali dalam 1x24 jam.",
                )
              }
            >
              Cek Status Verifikasi
            </Button>
            <Button
              intent="ghost"
              size="lg"
              fullWidth
              loading={isLoggingOut}
              onClick={handleLogout}
            >
              Keluar
            </Button>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
