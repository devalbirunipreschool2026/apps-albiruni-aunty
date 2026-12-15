import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner-native";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/notifications-api";
import { queryKeys } from "@/shared/api/query-client";

export function useUnreadNotificationCountQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.notificationsUnread,
    enabled,
    staleTime: 20000,
    queryFn: async () => {
      const res = await fetchNotifications({ page: 1, perPage: 1 });
      if (!res.ok) {
        return 0;
      }
      return res.data.meta?.unread_count ?? 0;
    },
  });
}

export function useNotificationsInfiniteQuery(unreadOnly = false) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.notificationsList(unreadOnly),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await fetchNotifications({
        page: pageParam,
        perPage: 20,
        unreadOnly,
      });
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.current_page < lastPage.meta.last_page) {
        return lastPage.meta.current_page + 1;
      }
      return undefined;
    },
  });

  const items = query.data
    ? query.data.pages.flatMap((page) =>
        Array.isArray(page.data) ? page.data : []
      )
    : [];
  const firstMeta = query.data?.pages[0]?.meta;

  return {
    ...query,
    items,
    unreadCount: firstMeta?.unread_count ?? 0,
  };
}

export function useNotificationMutations() {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.notificationsRoot,
    });
  };

  const markReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const res = await markNotificationRead(notificationId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data;
    },
    onSuccess: async () => {
      await invalidate();
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const res = await markAllNotificationsRead();
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data;
    },
    onSuccess: async (data) => {
      toast.success(data.message || "Seluruh notifikasi ditandai dibaca.");
      await invalidate();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menandai notifikasi dibaca."
      );
    },
  });

  return {
    markReadMutation,
    markAllReadMutation,
  };
}
