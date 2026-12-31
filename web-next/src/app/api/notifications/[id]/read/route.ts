import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { NotificationSchema } from "@/schemas/content";
import { backendFetch } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

interface BackendNotification {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly kind: string;
  readonly read: boolean;
  readonly created_at: string;
}

/** PATCH /api/notifications/[id]/read — B9: tandai satu notifikasi dibaca. */
export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);

  const { id } = await context.params;
  const notificationId = Number(id);
  if (!Number.isInteger(notificationId) || notificationId <= 0) {
    return jsonError("ID notifikasi tidak valid.", 400);
  }

  try {
    const item = await backendFetch<BackendNotification>(
      `/notifications/${notificationId}/read`,
      { method: "PATCH" },
      token,
    );
    return NextResponse.json(
      NotificationSchema.parse({
        id: item.id,
        title: item.title,
        message: item.message,
        createdAt: item.created_at,
        read: item.read,
        kind: item.kind,
      }),
    );
  } catch (error) {
    return backendErrorResponse(error);
  }
}
