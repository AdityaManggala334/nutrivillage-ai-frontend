import { Leaf } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin-nav";
import { AdminReveal } from "@/components/admin-reveal";
import { AdminTopbar } from "@/components/admin-topbar";
import { ToastProvider } from "@/components/toast";
import { SESSION_COOKIE } from "@/lib/constants";
import { getUserByToken } from "@/server/auth";

/**
 * Nested layout sisi Admin (FR-22 s.d. FR-34). Terpisah dari layout pengguna
 * karena alur admin berada di luar alur utama pengguna (SKPL BAB VII).
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  // RBAC: panel admin hanya untuk role admin. Role dibaca dari sesi yang
  // tandatangan JWT-nya sudah diverifikasi, bukan dari cookie ROLE yang tidak
  // ditandatangani (S-01) — cookie itu hanya petunjuk untuk middleware.
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;
  if (!session) redirect("/login?redirect=/admin&auth_error=1");
  const user = getUserByToken(session);
  if (!user) redirect("/login?redirect=/admin&auth_error=1");
  if (user.role !== "admin") redirect("/dashboard");

  return (
    <ToastProvider>
    <div className="relative isolate min-h-screen bg-stone-100 dark:bg-stone-950">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-mesh absolute -top-32 left-1/3 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/25" />
        <div className="animate-mesh absolute bottom-0 -right-24 h-96 w-96 rounded-full bg-harvest-200/40 blur-3xl [animation-delay:-9s] dark:bg-harvest-900/20" />
      </div>
      <div className="flex w-full">
        <aside className="dark-surface sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-stone-900 p-4 lg:flex">
          <Link href="/" className="mb-6 flex items-center gap-2.5 px-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Leaf className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold text-white">NutriVillage AI</span>
              <span className="block text-[11px] text-stone-400">Panel Admin</span>
            </span>
          </Link>

          <nav className="flex-1 overflow-y-auto" aria-label="Navigasi admin">
            <AdminNav />
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <AdminTopbar />
          <main id="konten-utama" className="mx-auto w-full max-w-[1500px] px-4 py-6 md:px-6">
            <AdminReveal>{children}</AdminReveal>
          </main>
        </div>
      </div>
    </div>
    </ToastProvider>
  );
}
