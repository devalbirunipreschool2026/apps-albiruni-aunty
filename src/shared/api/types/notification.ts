export interface UserNotificationItem {
  id: number;
  title: string;
  body: string;
  type: string;
  target_url: string | null;
  data: Record<string, string | undefined>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface NotificationsMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  unread_count: number;
}

export interface NotificationsListResponse {
  data: UserNotificationItem[];
  meta: NotificationsMeta;
}
