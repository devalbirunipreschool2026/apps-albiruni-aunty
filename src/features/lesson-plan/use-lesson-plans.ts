import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchLessonPlanDetail,
  fetchLessonPlans,
} from "@/features/lesson-plan/lesson-plan-api";
import { queryKeys } from "@/shared/api/query-client";

export function useLessonPlansInfiniteQuery(hari: string) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.lessonPlansList(hari),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await fetchLessonPlans(hari, pageParam);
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

  return {
    ...query,
    items,
  };
}

export function useLessonPlanDetailQuery(planId: number) {
  const isValidId = Number.isFinite(planId) && planId > 0;
  return useQuery({
    queryKey: queryKeys.lessonPlanDetail(planId),
    enabled: isValidId,
    queryFn: async () => {
      const res = await fetchLessonPlanDetail(planId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}
