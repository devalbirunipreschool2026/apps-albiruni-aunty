import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { toast } from "sonner-native";
import {
  fetchGuruAttendance,
  fetchGuruDashboard,
  submitGuruCheckIn,
  submitGuruCheckOut,
} from "@/features/attendance/attendance-api";
import { getAttendanceErrorMessage } from "@/features/attendance/attendance-formatters";
import { queryKeys } from "@/shared/api/query-client";
import { getOptionalCurrentCoords } from "@/shared/lib/device-permissions";

export function useDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: async () => {
      const res = await fetchGuruDashboard();
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useAttendanceQuery() {
  return useQuery({
    queryKey: queryKeys.attendance,
    queryFn: async () => {
      const res = await fetchGuruAttendance();
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
  });
}

export function useAttendanceMutations(onSuccessReset?: () => void) {
  const queryClient = useQueryClient();

  const invalidateAttendanceCaches = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
    ]);
  };

  const checkInMutation = useMutation({
    mutationFn: async (note: string) => {
      const coords = await getOptionalCurrentCoords();
      const res = await submitGuruCheckIn(note, coords);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async () => {
      onSuccessReset?.();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Check-in berhasil dicatat.");
      await invalidateAttendanceCaches();
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(
        getAttendanceErrorMessage(error, "Gagal mencatat check-in.")
      );
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async (note: string) => {
      const coords = await getOptionalCurrentCoords();
      const res = await submitGuruCheckOut(note, coords);
      if (!res.ok) {
        throw new Error(res.message);
      }
      return res.data.data;
    },
    onSuccess: async () => {
      onSuccessReset?.();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Check-out pulang berhasil dicatat.");
      await invalidateAttendanceCaches();
    },
    onError: async (error) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(
        getAttendanceErrorMessage(error, "Gagal mencatat check-out.")
      );
    },
  });

  return {
    checkInMutation,
    checkOutMutation,
    submitting: checkInMutation.isPending || checkOutMutation.isPending,
  };
}
