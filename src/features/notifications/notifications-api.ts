import { apiRequest } from "@/shared/api/http-client";
import type {
  ApiResponse,
  NotificationsListResponse,
} from "@/shared/api/types";

export interface FetchNotificationsParams {
  page?: number;
  perPage?: number;
  unreadOnly?: boolean;
}

export async function fetchNotifications(
  params: FetchNotificationsParams = {}
): Promise<ApiResponse<NotificationsListResponse>> {
  const query = new URLSearchParams();
  if (params.page) {
    query.set("page", String(params.page));
  }
  if (params.perPage) {
    query.set("per_page", String(params.perPage));
  }
  if (params.unreadOnly) {
    query.set("unread_only", "1");
  }
  const suffix = query.toString();
  return apiRequest<NotificationsListResponse>(
    suffix ? `/notifications?${suffix}` : "/notifications"
  );
}

export async function markNotificationRead(
  notificationId: number
): Promise<
  ApiResponse<{
    data: { id: number; is_read: boolean; read_at: string | null };
    unread_count: number;
  }>
> {
  return apiRequest(`/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function markAllNotificationsRead(): Promise<
  ApiResponse<{
    message: string;
    updated_count: number;
    unread_count: number;
  }>
> {
  return apiRequest("/notifications/read-all", {
    method: "POST",
  });
}
