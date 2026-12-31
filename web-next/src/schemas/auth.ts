import { z } from "zod";

import { isValidPhone } from "./account";

/**
 * auth.ts
 * Validasi form autentikasi (FR-01 Registrasi, FR-02 Login) dan model user.
 * Tipe diturunkan dengan `z.infer` (single source of truth).
 *
 * Peran mencakup pengguna pribadi (`user`), petugas SPPG (`petugas_sppg`),
 * admin, dan tamu (`guest`).
 */

export const LoginSchema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

/** Peran yang boleh dipilih sendiri saat registrasi publik. */
export const RegistrableRoleSchema = z.enum(["user", "petugas_sppg"]);
export type RegistrableRole = z.infer<typeof RegistrableRoleSchema>;

export const REGISTRABLE_ROLE_LABELS: Readonly<Record<RegistrableRole, string>> = {
  user: "Pengguna Pribadi",
  petugas_sppg: "Petugas SPPG",
};

/** Label peran untuk tampilan admin/profil (konsisten dengan selector registrasi). */
export const USER_ROLE_LABELS: Readonly<Record<string, string>> = {
  user: "Pengguna Pribadi",
  petugas_sppg: "Petugas SPPG",
  petugas_lapangan: "Petugas Lapangan",
  admin: "Admin",
  guest: "Tamu",
};

export const RegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nama minimal 3 karakter")
      .max(100, "Nama maksimal 100 karakter"),
    email: z.email("Format email tidak valid"),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter")
      .regex(/[A-Za-z]/, "Kata sandi harus memuat huruf")
      .regex(/[0-9]/, "Kata sandi harus memuat angka"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
    role: RegistrableRoleSchema.default("user"),
    /** Opsional untuk pengguna pribadi, wajib untuk petugas SPPG. */
    phone: z
      .string()
      .trim()
      .max(30, "Nomor HP terlalu panjang")
      .refine((value) => !value || isValidPhone(value), "Nomor HP harus terdiri dari 10-15 digit angka")
      .optional(),
    acceptTerms: z.boolean().refine((value) => value, "Anda harus menyetujui Syarat & Ketentuan"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama",
    path: ["confirmPassword"],
  })
  .superRefine((data, ctx) => {
    if (data.role !== "petugas_sppg") return;
    if (!data.phone || !data.phone.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Nomor HP wajib diisi untuk petugas SPPG",
      });
    }
  });

/** Profil petugas SPPG yang dilengkapi pada onboarding tahap 2. */
export const SppgProfileSchema = z.object({
  nip: z.string().trim().min(3, "NIP minimal 3 karakter").max(50, "NIP maksimal 50 karakter"),
  sppgUnit: z.string().trim().min(3, "Nama unit SPPG minimal 3 karakter").max(150),
  region: z.string().trim().min(3, "Wilayah SPPG wajib diisi").max(100),
  position: z.string().trim().max(100).nullish(),
});

/** Respons POST /api/sppg/upload-assignment. */
export const UploadAssignmentSchema = z.object({
  success: z.literal(true),
  fileId: z.string().min(1),
});

export type UploadAssignmentResult = z.infer<typeof UploadAssignmentSchema>;
export const ASSIGNMENT_MAX_BYTES = 2 * 1024 * 1024;
export const ASSIGNMENT_ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type SppgProfileInput = z.infer<typeof SppgProfileSchema>;

export const UserRoleSchema = z.enum([
  "user",
  "petugas_sppg",
  "petugas_lapangan",
  "admin",
  "guest",
]);

export const SppgOfficerSchema = z.object({
  nip: z.string().min(1),
  sppgUnit: z.string().min(1),
  region: z.string().min(1),
  position: z.string().nullable().optional(),
  /** Ada isinya = petugas sudah mengunggah surat tugas. */
  assignmentLetterFileId: z.string().nullable().optional(),
  assignmentLetterName: z.string().nullable().optional(),
});

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: UserRoleSchema,
  createdAt: z.string().min(1),
  /** false = akun petugas SPPG masih menunggu verifikasi admin. */
  isActive: z.boolean().default(true),
  sppgOfficer: SppgOfficerSchema.nullable().optional(),
});

export const AuthSessionSchema = z.object({
  user: UserSchema,
  token: z.string().min(1),
  // Token CSRF dari backend; web menyimpannya di cookie nv_csrf.
  csrf_token: z.string().nullable().optional(),
});

export type UserRole = z.infer<typeof UserRoleSchema>;
export type SppgOfficer = z.infer<typeof SppgOfficerSchema>;
export type User = z.infer<typeof UserSchema>;
export type AuthSession = z.infer<typeof AuthSessionSchema>;

export const AuthModeSchema = z.enum(["login", "register"]);
export type AuthMode = z.infer<typeof AuthModeSchema>;
