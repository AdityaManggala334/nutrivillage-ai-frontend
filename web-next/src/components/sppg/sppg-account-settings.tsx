"use client";

import { Bell, Check, KeyRound, Save } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { PasswordChecklist } from "@/components/password-checklist";
import {
  Button,
  FieldError,
  GlassCard,
  Input,
  Label,
  PasswordInput,
  Skeleton,
  Switch,
} from "@/components/ui";
import {
  useAccount,
  useChangePasswordMutation,
  useUpdateAccountMutation,
} from "@/hooks/use-account";
import { AccountUpdateSchema, PasswordChangeSchema } from "@/schemas/account";

/** Pengaturan akun petugas SPPG: data diri, notifikasi, & ganti password. */
export function SppgAccountSettings() {
  const accountQuery = useAccount();
  const account = accountQuery.data;
  const updateAccount = useUpdateAccountMutation();
  const changePassword = useChangePasswordMutation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountError, setAccountError] = useState<string | null>(null);
  const [accountSaved, setAccountSaved] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSaved, setPwdSaved] = useState(false);

  useEffect(() => {
    if (account) {
      setName(account.name);
      setPhone(account.phone);
    }
  }, [account]);

  const saveAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountError(null);
    setAccountSaved(false);
    const parsed = AccountUpdateSchema.safeParse({ name, phone });
    if (!parsed.success) {
      setAccountError(parsed.error.issues[0]?.message ?? "Periksa kembali isian Anda.");
      return;
    }
    updateAccount.mutate(parsed.data, {
      onSuccess: () => setAccountSaved(true),
      onError: (error) => setAccountError(error.message),
    });
  };

  const savePassword = (event: FormEvent<HTMLFormElement>) => {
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
      setPwdError("Periksa kembali isian yang ditandai.");
      return;
    }
    if (parsed.data.newPassword !== parsed.data.confirmPassword) {
      setPwdErrors({ confirmPassword: "Konfirmasi kata sandi tidak sama." });
      setPwdError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    if (!/[A-Za-z]/.test(parsed.data.newPassword) || !/[0-9]/.test(parsed.data.newPassword)) {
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

  if (accountQuery.isPending) {
    return <Skeleton className="h-56 w-full" />;
  }

  return (
    <GlassCard className="p-6">
      <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50">Pengaturan Akun</h2>
      <p className="mt-1 text-sm text-stone-500">
        Ubah data diri, preferensi notifikasi, dan kata sandi akun petugas SPPG.
      </p>

      {accountQuery.isError || !account ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {accountQuery.error instanceof Error
            ? accountQuery.error.message
            : "Data akun belum dapat dimuat. Muat ulang halaman."}
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          <form onSubmit={saveAccount} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="sppg-account-name">Nama</Label>
                <Input
                  id="sppg-account-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setAccountSaved(false);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sppg-account-phone">Nomor HP</Label>
                <Input
                  id="sppg-account-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  placeholder="10-15 digit angka"
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setAccountSaved(false);
                  }}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sppg-account-email">Email</Label>
              <Input id="sppg-account-email" value={account.email} disabled readOnly />
              <p className="text-xs text-stone-500">Email untuk masuk tidak dapat diubah.</p>
            </div>
            {accountError ? <FieldError>{accountError}</FieldError> : null}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" loading={updateAccount.isPending}>
                <Save className="size-4" aria-hidden="true" /> Simpan Data Diri
              </Button>
              {accountSaved ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
                  <Check className="size-3.5" aria-hidden="true" /> Tersimpan
                </span>
              ) : null}
            </div>
          </form>

          <div className="flex items-center justify-between gap-3 border-t border-stone-100 pt-5 dark:border-stone-800">
            <span className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200">
              <Bell className="size-4 text-brand-600" aria-hidden="true" /> Notifikasi
            </span>
            <Switch
              checked={account.notificationsEnabled}
              disabled={updateAccount.isPending}
              aria-label="Notifikasi"
              onCheckedChange={(checked) =>
                updateAccount.mutate(
                  { notificationsEnabled: checked },
                  { onError: (error) => setAccountError(error.message) },
                )
              }
            />
          </div>

          <div className="space-y-3 border-t border-stone-100 pt-5 dark:border-stone-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200">
                <KeyRound className="size-4 text-brand-600" aria-hidden="true" /> Ganti Kata Sandi
              </p>
              <Button
                type="button"
                intent="secondary"
                size="sm"
                aria-expanded={showPassword}
                onClick={() => setShowPassword((open) => !open)}
              >
                {showPassword ? "Tutup" : "Ganti Kata Sandi"}
              </Button>
            </div>
            {showPassword ? (
              <form onSubmit={savePassword} className="space-y-3" noValidate>
                {pwdError ? (
                  <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
                    {pwdError}
                  </p>
                ) : null}
                <div className="space-y-1.5">
                  <Label htmlFor="sppg-pwd-current">Kata sandi lama</Label>
                  <PasswordInput
                    id="sppg-pwd-current"
                    autoComplete="current-password"
                    value={currentPassword}
                    invalid={Boolean(pwdErrors.currentPassword)}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                  />
                  <FieldError>{pwdErrors.currentPassword}</FieldError>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sppg-pwd-new">Kata sandi baru</Label>
                  <PasswordInput
                    id="sppg-pwd-new"
                    autoComplete="new-password"
                    aria-describedby="sppg-pwd-rules"
                    value={newPassword}
                    invalid={Boolean(pwdErrors.newPassword)}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <PasswordChecklist id="sppg-pwd-rules" value={newPassword} className="pt-0.5" />
                  <FieldError>{pwdErrors.newPassword}</FieldError>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sppg-pwd-confirm">Ulangi kata sandi baru</Label>
                  <PasswordInput
                    id="sppg-pwd-confirm"
                    autoComplete="new-password"
                    value={confirmPassword}
                    invalid={Boolean(pwdErrors.confirmPassword)}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                  <FieldError>{pwdErrors.confirmPassword}</FieldError>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" intent="secondary" loading={changePassword.isPending}>
                    <KeyRound className="size-4" aria-hidden="true" /> Simpan Kata Sandi
                  </Button>
                  {pwdSaved ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
                      <Check className="size-3.5" aria-hidden="true" /> Kata sandi diperbarui
                    </span>
                  ) : null}
                </div>
              </form>
            ) : (
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Formulir kata sandi hanya tampil setelah tombol Ganti Kata Sandi ditekan.
              </p>
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
