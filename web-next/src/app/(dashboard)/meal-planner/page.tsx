import type { Metadata } from "next";
import { MealPlannerBoard } from "@/components/meal-planner-board";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Perencana Makan",
  description:
    "Susun jadwal masak mingguan (7 hari, sarapan/makan siang/makan malam) lalu generate daftar belanja otomatis dari menu terjadwal.",
};

/** FR-26, FR-27, FR-28: kalender jadwal masak mingguan. */
export default function MealPlannerPage() {
  return (
    <div className="space-y-5">
      <SectionHeading
        title="Perencana makan"
        description="Susun menu sepekan per waktu makan. Klik sel untuk memilih menu; jadwal tersimpan otomatis."
      />
      <MealPlannerBoard />
    </div>
  );
}
