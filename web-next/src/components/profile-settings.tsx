"use client";

import { Bell, Check, KeyRound, LogOut, Save, ShieldCheck, User, Users } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Chip, optionsWith, toggleListItem } from "@/components/chip";
import { ConfirmButton } from "@/components/confirm-dialog";
import { PasswordChecklist } from "@/components/password-checklist";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  FieldError,
  Input,
  Label,
  PasswordInput,
  RupiahInput,
  Select,
  Skeleton,
  Switch,
} from "@/components/ui";
import {
  useAccount,
  useChangePasswordMutation,
  useUpdateAccountMutation,
} from "@/hooks/use-account";
import { useProfile, useSaveProfileMutation } from "@/hooks/use-profile";
import { initialsOf, useSession } from "@/hooks/use-session";
import { formatRupiah } from "@/lib/utils";
import { AccountUpdateSchema, PasswordChangeSchema } from "@/schemas/account";
import {
  ALLERGY_OPTIONS,
  PREFERENCE_ONLY,
} from "@/schemas/explore";

/**
 * FR-18 (data diri), FR-19 (preferensi), FR-21 (notifikasi): halaman Profil.
 *
 * Data diri & notifikasi disimpan di database lewat `/api/account`;
 * data keluarga, anggaran & preferensi disimpan lewat `/api/profile`.
 */

const ROLE_LABEL: Readonly<Record<string, string>> = {
  user: "Pengguna Pribadi",
  petugas_sppg: "Petugas SPPG",
  admin: "Admin",
  guest: "Tamu",
};

const AGE_GROUP_LABEL: Readonly<Record<string, string>> = {
  balita: "Balita",
  anak: "Anak",
  dewasa: "Dewasa",
  lansia: "Lansia",
};

/** Kunci pembanding daftar pilihan tanpa peduli urutan. */
const selectionKey = (items: readonly string[]): string => [...items].sort().join("|");

/** Ikon centang untuk umpan balik "Tersimpan". */
function SavedFlag({ show }: { readonly show: boolean }) {
  if (!show) return null;
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300"
    >
      <Check className="size-3.5" aria-hidden="true" /> Tersimpan
    </span>
  );
}

const toggle = toggleListItem;

export function ProfileSettings() {
  const { data: sessionUser } = useSession();
  const accountQuery = useAccount();
  const updateAccount = useUpdateAccountMutation();
  const changePassword = useChangePasswordMutation();
  const profileQuery = useProfile();
  const saveProfile = useSaveProfileMutation();

  const account = accountQuery.data;
  const profile = profileQuery.data;
  const isGuest = !accountQuery.isLoading && account === null;

  /* --- Data diri ---------------------------------------------------- */
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [accountSaved, setAccountSaved] = useState(false);
  const [notifSaved, setNotifSaved] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (account) {
      setName(account.name);
      setPhone(account.phone);
    }
  }, [account]);

  /* --- Anggaran, preferensi & pantangan ----------------------------- */
  const [dailyBudget, setDailyBudget] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [includeSusu, setIncludeSusu] = useState(true);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [avoided, setAvoided] = useState<string[]>([]);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [prefError, setPrefError] = useState<string | null>(null);
  const [prefSaved, setPrefSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setPreferences([...profile.preferences]);
      setAvoided([...profile.avoidedIngredients]);
      setDailyBudget(String(Math.round(profile.dailyBudget)));
      setMealsPerDay(String(profile.mealsPerDay));
      setIncludeSusu(profile.includeSusu);
    }
  }, [profile]);

  const prefDirty =
    profile != null &&
    (Number(dailyBudget) !== Math.round(profile.dailyBudget) ||
      Number(mealsPerDay) !== profile.mealsPerDay ||
      includeSusu !== profile.includeSusu ||
      selectionKey(preferences) !== selectionKey(profile.preferences) ||
      selectionKey(avoided) !== selectionKey(profile.avoidedIngredients));

  /* --- Ganti password ----------------------------------------------- */
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSaved, setPwdSaved] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const handleSaveAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountError(null);
    setAccountSaved(false);

    const parsed = AccountUpdateSchema.safeParse({ name, phone });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const message = issue?.message ?? "Periksa kembali isian Anda.";
      if (issue?.path[0] === "phone") setPhoneError(message);
      else setNameError(message);
      return;
    }
    setNameError(null);
    setPhoneError(null);

    updateAccount.mutate(parsed.data, {
      onSuccess: () => setAccountSaved(true),
      onError: (error) => setAccountError(error.message),
    });
  };

  const handleToggleNotif = (checked: boolean) => {
    setNotifSaved(false);
    updateAccount.mutate(
      { notificationsEnabled: checked },
      {
        onSuccess: () => setNotifSaved(true),
        onError: (error) => setAccountError(error.message),
      },
    );
  };

  const handleSavePreferences = () => {
    if (!profile) return;
    setPrefError(null);
    setPrefSaved(false);

    const budgetValue = Number(dailyBudget);
    if (!dailyBudget || !Number.isFinite(budgetValue) || budgetValue <= 0) {
      setBudgetError("Anggaran harian harus lebih dari 0.");
      return;
    }
    setBudgetError(null);

    saveProfile.mutate(
      {
        dailyBudget: budgetValue,
        region: profile.region,
        preferences,
        avoidedIngredients: avoided,
        mealsPerDay: Number(mealsPerDay),
        includeSusu,
        members: profile.members.map((member) => ({
          name: member.name,
          age: String(member.age),
          gender: member.gender,
          weightKg: String(member.weightKg),
          heightCm: member.heightCm === null ? "" : String(member.heightCm),
          activityLevel: member.activityLevel,
          allergies: member.allergies.join(", "),
        })),
      },
      {
        onSuccess: () => setPrefSaved(true),
        onError: (error) => setPrefError(error.message),
      },
    );
  };

  const handleChangePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPwdError(null);
    setPwdSaved(false);

    const parsed = PasswordChangeSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setPwdErrors(next);
      setPwdError("Periksa kembali isian yang ditandai merah.");
      return;
    }
    if (parsed.data.newPassword !== parsed.data.confirmPassword) {
      setPwdErrors({ confirmPassword: "Konfirmasi kata sandi tidak sama." });
      setPwdError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    if (!/[A-Za-z]/.test(parsed.data.newPassword) || !/[0-9]/.test(parsed.data.newPassword)) {
      setPwdErrors({ newPassword: "Kata sandi baru harus memuat huruf dan angka." });
      setPwdError("Kata sandi baru harus memuat huruf dan angka.");
      return;
    }

    setPwdErrors({});
    changePassword.mutate(parsed.data, {
      onSuccess: () => {
        setPwdSaved(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      },
      onError: (error) => setPwdError(error.message),
    });
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  };

  const displayName = account?.name ?? sessionUser?.name ?? "Pengguna";
  const displayEmail = account?.email ?? sessionUser?.email ?? "—";
  const roleLabel = ROLE_LABEL[sessionUser?.role ?? ""] ?? "Pengguna";

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Ringkasan profil */}
        <Card className="lg:col-span-2">
          <CardContent>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold text-white"
              >
                {accountQuery.isLoading ? "" : initialsOf(displayName)}
              </div>
              <div className="min-w-0 flex-1">
                {accountQuery.isLoading ? (
                  <Skeleton className="h-6 w-44" />
                ) : (
                  <p className="text-lg font-bold text-stone-900 dark:text-stone-50">
                    {displayName}
                  </p>
                )}
                {accountQuery.isLoading ? (
                  <Skeleton className="mt-2 h-4 w-56" />
                ) : (
                  <p className="mt-0.5 truncate text-sm text-stone-600 dark:text-stone-300">
                    {displayEmail}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{roleLabel}</Badge>
                  {isGuest ? <Badge tone="neutral">Mode Tamu</Badge> : null}
                </div>
                {profileQuery.isPending ? (
                  <Skeleton className="mt-2 h-4 w-64" />
                ) : profile ? (
                  <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
                    {profile.members.length} anggota · {formatRupiah(profile.dailyBudget)}/hari ·{" "}
                    {profile.region}
                  </p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data diri (FR-18) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="size-4 text-brand-600" aria-hidden="true" /> Data Diri
            </CardTitle>
          </CardHeader>
          <CardContent>
            {accountQuery.isLoading ? (
              <div aria-busy="true" className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            ) : isGuest ? (
              <div className="space-y-3">
                <p className="text-sm text-stone-600 dark:text-stone-300">
                  Anda masuk sebagai <b>Tamu</b>. Mode tamu tidak menyimpan data diri maupun
                  notifikasi ke database. Masuk dengan akun untuk menyimpannya.
                </p>
                <ButtonLink href="/login">Masuk / Daftar</ButtonLink>
              </div>
            ) : (
              <form onSubmit={handleSaveAccount} className="space-y-4" noValidate>
                {accountError ? (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
                  >
                    {accountError}
                  </p>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Nama akun atau keluarga</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    invalid={Boolean(nameError)}
                    onChange={(event) => {
                      setName(event.target.value);
                      setNameError(null);
                      setAccountSaved(false);
                    }}
                  />
                  <FieldError>{nameError}</FieldError>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input id="profile-email" value={displayEmail} readOnly disabled />
                  <p className="text-xs text-stone-600 dark:text-stone-300">
                    Email dipakai untuk masuk sehingga tidak dapat diubah di halaman ini.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-phone">Nomor HP (opsional)</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    placeholder="0812xxxxxxx"
                    invalid={Boolean(phoneError)}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      setPhoneError(null);
                      setAccountSaved(false);
                    }}
                  />
                  <FieldError>{phoneError}</FieldError>
                  <p className="text-xs text-stone-600 dark:text-stone-300">
                    10-15 digit angka; boleh diawali +62.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" loading={updateAccount.isPending}>
                    <Save className="size-4" aria-hidden="true" /> Simpan Data Diri
                  </Button>
                  <SavedFlag show={accountSaved} />
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Data keluarga (FR-05) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4 text-brand-600" aria-hidden="true" /> Data Keluarga
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profileQuery.isPending ? (
              <div aria-busy="true" className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : profile ? (
              <>
                <div>
                  <p className="mb-2 text-sm font-medium text-stone-700 dark:text-stone-200">
                    Daftar anggota ({profile.members.length} orang)
                  </p>
                  <ul className="space-y-2">
                    {profile.members.map((member) => (
                      <li
                        key={member.id}
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"
                      >
                        <span className="font-semibold text-stone-800 dark:text-stone-100">
                          {member.name}
                        </span>
                        <span className="text-stone-600 dark:text-stone-300">
                          • {member.age} tahun
                        </span>
                        <span className="text-stone-600 dark:text-stone-300">
                          • {AGE_GROUP_LABEL[member.ageGroup] ?? member.ageGroup}
                        </span>
                        {member.allergies.length > 0 ? (
                          <span className="text-red-600 dark:text-red-400">
                            • alergi: {member.allergies.join(", ")}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>

                <ButtonLink intent="secondary" href="/onboarding/family?edit=1">
                  Ubah Anggota Keluarga
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="text-sm text-stone-600 dark:text-stone-300">
                  Data keluarga belum diisi.
                </p>
                <ButtonLink href="/onboarding/family">Isi Data Keluarga</ButtonLink>
              </>
            )}
          </CardContent>
        </Card>

        {/* Preferensi, anggaran & porsi (FR-19) */}
        <Card>
          <CardHeader>
            <CardTitle>Preferensi &amp; Anggaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profileQuery.isPending ? (
              <div aria-busy="true" className="space-y-3">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : profile ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-budget">Anggaran harian</Label>
                    <RupiahInput
                      id="profile-budget"
                      value={dailyBudget}
                      invalid={Boolean(budgetError)}
                      onChange={(digits) => {
                        setDailyBudget(digits);
                        setBudgetError(null);
                        setPrefSaved(false);
                      }}
                    />
                    <FieldError>{budgetError}</FieldError>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-meals">Frekuensi makan</Label>
                    <Select
                      id="profile-meals"
                      value={mealsPerDay}
                      onChange={(event) => {
                        setMealsPerDay(event.target.value);
                        setPrefSaved(false);
                      }}
                    >
                      {[1, 2, 3, 4, 5].map((count) => (
                        <option key={count} value={count}>
                          {count} kali makan per hari
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 dark:bg-stone-800/60 dark:text-stone-200">
                  <span>Sertakan susu dalam rekomendasi</span>
                  <Switch
                    checked={includeSusu}
                    onCheckedChange={(checked) => {
                      setIncludeSusu(checked);
                      setPrefSaved(false);
                    }}
                    aria-label="Sertakan susu dalam rekomendasi"
                  />
                </label>

                <div className="space-y-2">
                  <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
                    Preferensi makanan
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {optionsWith(PREFERENCE_ONLY, preferences).map((option) => (
                      <Chip
                        key={option}
                        active={preferences.includes(option)}
                        onClick={() => {
                          setPreferences((current) => toggle(current, option));
                          setPrefSaved(false);
                        }}
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
                    Bahan yang dihindari (alergi/pantangan)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {optionsWith(ALLERGY_OPTIONS, avoided).map((option) => (
                      <Chip
                        key={option}
                        danger
                        active={avoided.includes(option)}
                        onClick={() => {
                          setAvoided((current) => toggle(current, option));
                          setPrefSaved(false);
                        }}
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                </div>

                {prefError ? (
                  <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                    {prefError}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    intent="secondary"
                    loading={saveProfile.isPending}
                    disabled={!prefDirty}
                    onClick={handleSavePreferences}
                  >
                    <Save className="size-4" aria-hidden="true" /> Simpan Perubahan
                  </Button>
                  {prefDirty ? (
                    <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                      Ada perubahan belum disimpan
                    </span>
                  ) : (
                    <SavedFlag show={prefSaved} />
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-600 dark:text-stone-300">
                Isi data keluarga terlebih dahulu untuk mengatur preferensi.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Pengaturan akun (FR-21) */}
        <Card>
          <CardHeader>
            <CardTitle>Pengaturan Akun</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Notifikasi */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-200">
                  <Bell className="size-4 text-brand-600" aria-hidden="true" /> Notifikasi
                </span>
                <div className="flex items-center gap-3">
                  <SavedFlag show={notifSaved} />
                  <Switch
                    checked={account?.notificationsEnabled ?? true}
                    disabled={isGuest || accountQuery.isLoading}
                    onCheckedChange={handleToggleNotif}
                    aria-label="Notifikasi"
                  />
                </div>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                {isGuest
                  ? "Mode tamu tidak menyimpan preferensi notifikasi."
                  : "Sakelar disimpan ke akun Anda. Saat dimatikan, daftar notifikasi akan kosong."}
              </p>
            </div>

            {/* Ganti password */}
            <div className="space-y-3 border-t border-stone-100 pt-5 dark:border-stone-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-stone-700 dark:text-stone-200">
                  <KeyRound className="size-4 text-brand-600" aria-hidden="true" /> Ganti Kata Sandi
                </p>
                {!isGuest ? (
                  <Button
                    type="button"
                    intent="secondary"
                    size="sm"
                    aria-expanded={showPasswordForm}
                    onClick={() => setShowPasswordForm((open) => !open)}
                  >
                    {showPasswordForm ? "Tutup" : "Ganti Kata Sandi"}
                  </Button>
                ) : null}
              </div>

              {isGuest ? (
                <p className="text-sm text-stone-600 dark:text-stone-300">
                  Mode tamu tidak memiliki kata sandi.
                </p>
              ) : !showPasswordForm ? (
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Kata sandi hanya diubah saat Anda membuka formulir ini.
                </p>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-3" noValidate>
                  {pwdError ? (
                    <p
                      role="alert"
                      className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
                    >
                      {pwdError}
                    </p>
                  ) : null}

                  <div className="space-y-1.5">
                    <Label htmlFor="pwd-current">Kata sandi lama</Label>
                    <PasswordInput
                      id="pwd-current"
                      autoComplete="current-password"
                      value={currentPassword}
                      invalid={Boolean(pwdErrors.currentPassword)}
                      onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        setPwdSaved(false);
                      }}
                    />
                    <FieldError>{pwdErrors.currentPassword}</FieldError>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pwd-new">Kata sandi baru</Label>
                    <PasswordInput
                      id="pwd-new"
                      autoComplete="new-password"
                      aria-describedby="pwd-new-rules"
                      value={newPassword}
                      invalid={Boolean(pwdErrors.newPassword)}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        setPwdSaved(false);
                      }}
                    />
                    <PasswordChecklist id="pwd-new-rules" value={newPassword} className="pt-0.5" />
                    <FieldError>{pwdErrors.newPassword}</FieldError>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pwd-confirm">Ulangi kata sandi baru</Label>
                    <PasswordInput
                      id="pwd-confirm"
                      autoComplete="new-password"
                      value={confirmPassword}
                      invalid={Boolean(pwdErrors.confirmPassword)}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setPwdSaved(false);
                      }}
                    />
                    <FieldError>{pwdErrors.confirmPassword}</FieldError>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" intent="secondary" loading={changePassword.isPending}>
                      <ShieldCheck className="size-4" aria-hidden="true" /> Ganti Kata Sandi
                    </Button>
                    <SavedFlag show={pwdSaved} />
                  </div>
                </form>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Zona keluar — dipisah dari pengaturan agar tidak salah klik. */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-900">
        <div>
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">Sesi akun</p>
          <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-300">
            Masuk sebagai {displayEmail}. Keluar akan mengakhiri sesi di perangkat ini.
          </p>
        </div>
        <ConfirmButton
          intent="danger"
          title="Keluar dari akun?"
          description="Anda akan keluar dari akun ini dan diarahkan ke halaman masuk."
          confirmLabel="Keluar"
          loading={isLoggingOut}
          onConfirm={() => void handleLogout()}
        >
          <LogOut className="size-4" aria-hidden="true" /> Keluar dari Akun
        </ConfirmButton>
      </div>
    </div>
  );
}
