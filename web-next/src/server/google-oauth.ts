import "server-only";

import { timingSafeEqual } from "node:crypto";

export const OAUTH_STATE_COOKIE = "nv_google_oauth_state";

/** Harus sama persis dengan redirect URI yang didaftarkan di Google Console. */
export function googleRedirectUri(requestUrl: string): string {
  return (
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    new URL("/api/auth/google/callback", requestUrl).toString()
  );
}

export function stateMatches(cookieValue: string | undefined, state: string | null): boolean {
  if (!cookieValue || !state) return false;
  const a = Buffer.from(cookieValue);
  const b = Buffer.from(state);
  return a.length === b.length && timingSafeEqual(a, b);
}
