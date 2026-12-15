import { useState } from "react";
import { Text, View } from "react-native";
import {
  getAttendanceBadge,
  getAttendanceErrorMessage,
} from "@/features/attendance/attendance-formatters";
import { AttendanceHistoryCard } from "@/features/attendance/components/attendance-history-card";
import { AttendanceTodayCard } from "@/features/attendance/components/attendance-today-card";
import {
  useAttendanceMutations,
  useAttendanceQuery,
} from "@/features/attendance/use-attendance-queries";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StateCard } from "@/shared/ui/state-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const attendanceTourSteps: TourStepConfig[] = [
  {
    id: "today",
    title: "Presensi Kehadiran Hari Ini",
    description:
      "Pantau jam check-in dan check-out realtime, tambahkan catatan tugas opsional, lalu ketuk tombol hadir.",
    placement: "bottom",
  },
  {
    id: "history",
    title: "Riwayat Absensi Aunty",
    description:
      "Daftar rekap kehadiran harian Aunty selama bertugas tampil berurutan di kartu ini.",
    placement: "top",
  },
  {
    id: "header-actions",
    title: "Panduan & Halaman Profil",
    description:
      "Gunakan ikon tanya untuk memutar ulang panduan atau ikon profil untuk mengelola akun.",
    placement: "bottom",
  },
];

export function GuruAttendanceScreen() {
  const theme = useAppTheme();
  const [catatan, setCatatan] = useState("");

  const attendanceQuery = useAttendanceQuery();
  const { checkInMutation, checkOutMutation, submitting } =
    useAttendanceMutations(() => setCatatan(""));

  const data = attendanceQuery.data;
  const today = data?.today_attendance ?? null;
  const badge = getAttendanceBadge(today);

  useScreenTour({
    screenKey: "absensi",
    steps: attendanceTourSteps,
    enabled: Boolean(data),
  });

  return (
    <ScreenShell
      inTabBar
      header={
        <SkyHeader
          compact
          leftSlot={
            <View style={{ gap: theme.spacing.xxs }}>
              <Text
                style={[theme.typography.screenTitle, { color: theme.skyText }]}
              >
                Absensi Aunty
              </Text>
              <StatusPill label={badge.pillLabel} tone={badge.tone} />
            </View>
          }
          rightSlot={
            <TourTarget screenKey="absensi" stepId="header-actions">
              <HeaderIconActions />
            </TourTarget>
          }
        />
      }
      refreshing={attendanceQuery.isRefetching}
      onRefresh={() => void attendanceQuery.refetch()}
    >
      {attendanceQuery.isPending ? (
        <StateCard
          variant="loading"
          title="Memuat absensi Aunty..."
          description="Menghubungkan status kehadiran hari ini."
        />
      ) : attendanceQuery.isError ? (
        <StateCard
          variant="error"
          title="Gagal memuat absensi"
          description={getAttendanceErrorMessage(
            attendanceQuery.error,
            "Tidak dapat memuat data absensi."
          )}
          actionLabel="Muat Ulang"
          onAction={() => void attendanceQuery.refetch()}
        />
      ) : data ? (
        <>
          <TourTarget screenKey="absensi" stepId="today">
            <AttendanceTodayCard
              currentTime={data.current_time}
              today={today}
              catatan={catatan}
              submitting={submitting}
              onChangeCatatan={setCatatan}
              onCheckIn={() => checkInMutation.mutate(catatan)}
              onCheckOut={() => checkOutMutation.mutate(catatan)}
            />
          </TourTarget>

          <TourTarget screenKey="absensi" stepId="history">
            <AttendanceHistoryCard items={data.recent_attendance} />
          </TourTarget>
        </>
      ) : null}
    </ScreenShell>
  );
}
