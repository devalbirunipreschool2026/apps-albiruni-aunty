import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { toast } from "sonner-native";
import {
  createGuruRapor,
  fetchGuruRaporDetail,
  fetchGuruRaporFormOptions,
  fetchGuruRapors,
  finalizeGuruRapor,
  updateGuruRapor,
  type RaporMutationPayload,
} from "@/features/rapor/rapor-api";
import { queryKeys } from "@/shared/api/query-client";

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export function useRaporListQuery() {
  return useQuery({
    queryKey: queryKeys.rapors,
    queryFn: async () => {
      const res = await fetchGuruRapors();
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useRaporDetailQuery(raporId: number) {
  const isValidId = Number.isFinite(raporId) && raporId > 0;
  return useQuery({
    queryKey: queryKeys.raporDetail(raporId),
    enabled: isValidId,
    queryFn: async () => {
      const res = await fetchGuruRaporDetail(raporId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useRaporFormOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.raporOptions,
    queryFn: async () => {
      const res = await fetchGuruRaporFormOptions();
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useRaporMutations() {
  const queryClient = useQueryClient();

  const invalidateRaporCaches = async (id: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.rapors }),
      queryClient.invalidateQueries({ queryKey: queryKeys.raporDetail(id) }),
    ]);
  };

  const saveRaporMutation = useMutation({
    mutationFn: async ({
      raporId,
      payload,
    }: {
      raporId?: number;
      payload: RaporMutationPayload;
    }) => {
      const res =
        raporId && raporId > 0
          ? await updateGuruRapor(raporId, payload)
          : await createGuruRapor(payload);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async (saved) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Draft rapor berhasil disimpan.");
      await invalidateRaporCaches(saved.id);
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(extractErrorMessage(error, "Gagal menyimpan rapor."));
    },
  });

  const finalizeRaporMutation = useMutation({
    mutationFn: async (raporId: number) => {
      const res = await finalizeGuruRapor(raporId);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async (finalized) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Rapor difinalisasi dan siap diakses orang tua.");
      await invalidateRaporCaches(finalized.id);
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(extractErrorMessage(error, "Gagal memfinalisasi rapor."));
    },
  });

  return {
    saveRaporMutation,
    finalizeRaporMutation,
  };
}
