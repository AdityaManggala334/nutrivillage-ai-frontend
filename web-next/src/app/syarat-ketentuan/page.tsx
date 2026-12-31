import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat dan ketentuan penggunaan layanan NutriVillage AI.",
};

/** Halaman Syarat & Ketentuan publik yang ditautkan dari form pendaftaran. */
export default function SyaratKetentuanPage() {
  return (
    <main id="konten-utama" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">NutriVillage AI</p>
      <h1 className="mt-1 text-3xl font-bold text-stone-900 dark:text-stone-50">
        Syarat &amp; Ketentuan
      </h1>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
        Terakhir diperbarui: 30 Desember 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">1. Layanan</h2>
          <p>
            NutriVillage AI membantu pengguna menyusun rekomendasi menu keluarga, rencana menu
            mingguan, dan daftar belanja berdasarkan data gizi, anggaran, serta ketersediaan bahan
            pangan. Rekomendasi bersifat informatif dan bukan pengganti konsultasi tenaga kesehatan.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">2. Akun</h2>
          <p>
            Anda bertanggung jawab menjaga kerahasiaan kata sandi dan seluruh aktivitas pada akun
            Anda. Data yang Anda isi (nama, nomor HP, profil keluarga) harus benar dan dapat
            dipertanggungjawabkan. Akun petugas SPPG memerlukan verifikasi admin sebelum dapat
            digunakan.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">3. Data &amp; Privasi</h2>
          <p>
            Data akun dan profil keluarga disimpan untuk menjalankan fitur layanan. Kami tidak
            menjual data pribadi Anda. Harga pasar yang bersumber dari pihak ketiga bersifat
            informatif dan ditandai sebagai data tampilan, bukan patokan biaya bahan masakan.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">4. Penggunaan yang Dilarang</h2>
          <p>
            Dilarang menyalahgunakan layanan, mencoba mengakses akun atau data pengguna lain, serta
            mengunggah konten yang melanggar hukum. Pelanggaran dapat menyebabkan penonaktifan akun.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">5. Perubahan Ketentuan</h2>
          <p>
            Ketentuan ini dapat diperbarui sewaktu-waktu. Penggunaan layanan setelah pembaruan
            berarti Anda menyetujui ketentuan yang berlaku.
          </p>
        </section>
      </div>

      <Link
        href="/login?mode=register"
        className="mt-10 inline-flex text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300"
      >
        Kembali ke pendaftaran
      </Link>
    </main>
  );
}
