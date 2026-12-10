"use client";

import { useMutation } from "@tanstack/react-query";
import { apiSend, apiUpload } from "@/lib/api-client";
import {
  AuthSessionSchema,
  SppgProfileSchema,
  UploadAssignmentSchema,
  type LoginInput,
  type RegisterInput,
  type SppgProfileInput,
} from "@/schemas/auth";

/** FR-02: mutasi login. */
export function useLoginMutation() {
  return useMutation({
    mutationFn: (input: LoginInput) =>
      apiSend("/api/auth/login", "POST", input, AuthSessionSchema),
  });
}

/** FR-01: registrasi + auto-login (respons berisi sesi & cookie). */
export function useRegisterMutation() {
  return useMutation({
    mutationFn: (input: RegisterInput) =>
      apiSend("/api/auth/register", "POST", input, AuthSessionSchema),
  });
}

/** Tahap 2 petugas SPPG: simpan NIP, unit, dan wilayah. */
export function useSppgProfileMutation() {
  return useMutation({
    mutationFn: (input: SppgProfileInput) =>
      apiSend("/api/account/sppg-profile", "PUT", input, SppgProfileSchema),
  });
}

/** Unggah surat tugas SPPG ke penyimpanan privat (ImageKit). */
export function useUploadAssignmentLetterMutation() {
  return useMutation({
    mutationFn: (file: File) =>
      apiUpload("/api/sppg/upload-assignment", file, UploadAssignmentSchema),
  });
}

/** FR-03: mode tamu. */
export function useGuestMutation() {
  return useMutation({
    mutationFn: () => apiSend("/api/auth/guest", "POST", {}, AuthSessionSchema),
  });
}
