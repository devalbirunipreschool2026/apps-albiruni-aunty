import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { toast } from "sonner-native";
import {
  createDailyReport,
  fetchDailyReportDetail,
  fetchDailyReportFormOptions,
  fetchDailyReports,
  finalizeDailyReport,
  updateDailyReport,
  type DailyReportPayload,
} from "@/features/daily-report/daily-report-api";
import { queryKeys } from "@/shared/api/query-client";

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export function useDailyReportsInfiniteQuery(month: number, year: number) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.dailyReportsList(month, year),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await fetchDailyReports(month, year, pageParam);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.meta.current_page < lastPage.meta.last_page
        ? lastPage.meta.current_page + 1
        : undefined,
  });

  const items = query.data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = query.data?.pages[0]?.meta.total ?? items.length;

  return {
    ...query,
    items,
    totalCount,
  };
}

export function useDailyReportDetailQuery(reportId: number) {
  const isValidId = Number.isFinite(reportId) && reportId > 0;
  return useQuery({
    queryKey: queryKeys.dailyReportDetail(reportId),
    enabled: isValidId,
    queryFn: async () => {
      const res = await fetchDailyReportDetail(reportId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useDailyReportFormOptionsQuery(
  tanggal: string,
  reportId?: number,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.dailyReportOptions(tanggal, reportId),
    enabled: enabled && /^\d{4}-\d{2}-\d{2}$/.test(tanggal),
    queryFn: async () => {
      const res = await fetchDailyReportFormOptions(tanggal, reportId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useDailyReportMutations() {
  const queryClient = useQueryClient();

  const invalidateAfterChange = async (id: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyReportsRoot }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.dailyReportDetail(id),
      }),
    ]);
  };

  const saveReportMutation = useMutation({
    mutationFn: async ({
      reportId,
      payload,
    }: {
      reportId?: number;
      payload: DailyReportPayload;
    }) => {
      const res =
        reportId && reportId > 0
          ? await updateDailyReport(reportId, payload)
          : await createDailyReport(payload);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async (saved) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Draft daily report tersimpan.");
      await invalidateAfterChange(saved.id);
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(
        extractErrorMessage(error, "Gagal menyimpan daily report.")
      );
    },
  });

  const finalizeReportMutation = useMutation({
    mutationFn: async (reportId: number) => {
      const res = await finalizeDailyReport(reportId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async (finalized) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Daily report difinalisasi dan dikirim ke orang tua.");
      await invalidateAfterChange(finalized.id);
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(
        extractErrorMessage(error, "Tidak dapat memfinalisasi daily report.")
      );
    },
  });

  return {
    saveReportMutation,
    finalizeReportMutation,
  };
}
