import { focusManager, QueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState, Platform, type AppStateStatus } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      gcTime: 300000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});

export const queryKeys = {
  dashboard: ["guru", "dashboard"] as const,
  attendance: ["guru", "attendance"] as const,
  dailyReportsRoot: ["guru", "daily-reports"] as const,
  dailyReportsList: (month: number, year: number) =>
    ["guru", "daily-reports", "list", month, year] as const,
  dailyReports: (month: number, year: number, page: number) =>
    ["guru", "daily-reports", month, year, page] as const,
  dailyReportDetail: (id: number) =>
    ["guru", "daily-reports", "detail", id] as const,
  dailyReportOptions: (tanggal: string, reportId?: number) =>
    ["guru", "daily-reports", "options", tanggal, reportId ?? 0] as const,
  rapors: ["guru", "rapors"] as const,
  raporDetail: (id: number) => ["guru", "rapors", "detail", id] as const,
  raporOptions: ["guru", "rapors", "options"] as const,
  lessonPlansRoot: ["guru", "lesson-plans"] as const,
  lessonPlansList: (hari: string) =>
    ["guru", "lesson-plans", "list", hari] as const,
  lessonPlans: (hari: string, page: number) =>
    ["guru", "lesson-plans", hari, page] as const,
  lessonPlanDetail: (id: number) =>
    ["guru", "lesson-plans", "detail", id] as const,
  notificationsRoot: ["notifications"] as const,
  notificationsList: (unreadOnly: boolean) =>
    ["notifications", "list", unreadOnly] as const,
  notificationsUnread: ["notifications", "unread-count"] as const,
};

function onAppStateChange(status: AppStateStatus): void {
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active");
  }
}

export function useQueryFocusManager(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, []);
}
