import { redirect } from "next/navigation";

/** Pintu onboarding pengguna pribadi: selalu mulai dari halaman sambutan. */
export default function OnboardingPage() {
  redirect("/onboarding/welcome");
}
