import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE, googleRedirectUri, stateMatches } from "@/server/google-oauth";
import { authenticateGoogle } from "@/server/auth";
import { BackendError } from "@/server/backend-api";
import { setSessionCookies } from "@/server/http";

export const dynamic = "force-dynamic";

function landingPath(user: {
  readonly role: string;
  readonly isActive: boolean;
  readonly sppgOfficer?: unknown | null;
}): string {
  if (user.role === "admin") return "/admin";
  if (user.role === "petugas_sppg") {
    if (!user.isActive) return "/waiting-verification";
    return user.sppgOfficer ? "/sppg/onboarding" : "/onboarding/sppg";
  }
  if (user.role === "petugas_lapangan") return "/lapangan";
  return "/onboarding/welcome";
}

function loginError(request: Request, code: string): NextResponse {
  const response = NextResponse.redirect(new URL(`/login?oauth_error=${code}`, request.url));
  response.cookies.set({ name: OAUTH_STATE_COOKIE, value: "", path: "/", maxAge: 0 });
  return response;
}

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const providerError = url.searchParams.get("error");

  if (providerError) return loginError(request, "cancelled");
  const stateCookie = (await cookies()).get(OAUTH_STATE_COOKIE)?.value;
  if (!stateMatches(stateCookie, state)) {
    return loginError(request, "state");
  }
  if (!code) return loginError(request, "missing_code");

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return loginError(request, "unavailable");

  let idToken: string | undefined;
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: googleRedirectUri(request.url),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const tokenData = (await tokenResponse.json().catch(() => null)) as
      | { id_token?: unknown; error?: unknown }
      | null;
    if (!tokenResponse.ok || typeof tokenData?.id_token !== "string") {
      return loginError(request, "token_exchange");
    }
    idToken = tokenData.id_token;
  } catch {
    return loginError(request, "network");
  }

  try {
    const session = await authenticateGoogle(idToken);
    const response = NextResponse.redirect(
      new URL(landingPath(session.user), request.url),
      { status: 303 },
    );
    response.cookies.set({ name: OAUTH_STATE_COOKIE, value: "", path: "/", maxAge: 0 });
    return setSessionCookies(response, session, 60 * 60 * 8);
  } catch (error) {
    if (error instanceof BackendError && error.status === 403) {
      return loginError(request, "inactive");
    }
    return loginError(request, "backend");
  }
}
