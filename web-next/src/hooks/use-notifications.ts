"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiGet, apiSend } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { NotificationSchema, type Notification } from "@/schemas/content";

const NotificationListSchema = z.array(NotificationSchema);

/** FR-21: daftar notifikasi pengguna (Server State). */
export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: ({ signal }) => apiGet("/api/notifications", NotificationListSchema, signal),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

/** B9: jumlah notifikasi belum dibaca (badge lonceng). */
export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: [...queryKeys.notifications.all, "unread-count"],
    queryFn: ({ signal }) =>
      apiGet(
        "/api/notifications/unread-count",
        z.object({ count: z.number().int().min(0) }),
        signal,
      ),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}

/** B9: tandai satu notifikasi sudah dibaca (optimistis + sinkron ulang). */
export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  const listKey = queryKeys.notifications.list();
  const countKey = [...queryKeys.notifications.all, "unread-count"] as const;
  return useMutation({
    mutationFn: (id: number) =>
      apiSend(
        `/api/notifications/${id}/read`,
        "PATCH",
        {},
        NotificationSchema,
      ),
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all });
      const previousList = queryClient.getQueryData<Notification[]>(listKey);
      const previousCount = queryClient.getQueryData<{ count: number }>(countKey);
      const wasUnread = previousList?.some((item) => item.id === id && !item.read) ?? false;
      queryClient.setQueryData<Notification[]>(listKey, (items) =>
        items?.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
      if (wasUnread) {
        queryClient.setQueryData<{ count: number }>(countKey, (current) =>
          current ? { count: Math.max(0, current.count - 1) } : current,
        );
      }
      return { previousList, previousCount };
    },
    onError: (_error, _id, context) => {
      if (context?.previousList) queryClient.setQueryData(listKey, context.previousList);
      if (context?.previousCount) queryClient.setQueryData(countKey, context.previousCount);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}
