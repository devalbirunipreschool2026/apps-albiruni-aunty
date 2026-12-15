import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "sonner-native";
import { getAuntyDisplayTitle } from "@/features/attendance/attendance-formatters";
import { BiometricOptInSheet } from "@/features/attendance/components/biometric-opt-in-sheet";
import { DashboardHeader } from "@/features/attendance/components/dashboard-header";
import { DashboardHero } from "@/features/attendance/components/dashboard-hero";
import { FeatureProgramsList } from "@/features/attendance/components/feature-programs-list";
import { RecentReportsCard } from "@/features/attendance/components/recent-reports-card";
import {
  useAttendanceMutations,
  useAttendanceQuery,
  useDashboardQuery,
} from "@/features/attendance/use-attendance-queries";
import { useAuth } from "@/features/auth/auth-context";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { useProductTour, useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const dashboardTourSteps: TourStepConfig[] = [
  {
    id: "hero",
    title: "Status Hadir & Aksi Cepat",
    description:
      "Pantau jam check-in harian dan lakukan presensi pagi atau input daily report langsung dari kartu utama.",
    placement: "bottom",
  },
  {
    id: "programs",
    title: "Menu Program Kelas",
    description:
      "Ketuk Daily Report, Rapor Semester, atau Rencana Mengajar untuk berpindah ke modul operasional Aunty.",
    placement: "bottom",
  },
  {
    id: "recent",
    title: "Aktivitas Laporan Terbaru",
    description:
      "Pantau laporan siswa terbaru hari ini dan buka detail untuk memperbarui atau memfinalisasi.",
    placement: "top",
  },
  {
    id: "header-actions",
    title: "Panduan & Halaman Profil",
    description:
      "Ketuk ikon tanda tanya untuk mengulang tur halaman kapan saja, atau ikon profil untuk foto, data diri, dan notifikasi.",
    placement: "bottom",
  },
];

export function GuruDashboardScreen() {
  const router = useRouter();
  const {
    user,
    shouldPromptBiometricOptIn,
    biometricCapability,
    toggleBiometricLock,
    dismissBiometricOptIn,
  } = useAuth();
  const { isOpen: isTourOpen } = useProductTour();

  const [enablingBiometrics, setEnablingBiometrics] = useState(false);

  const dashboardQuery = useDashboardQuery();
  const attendanceQuery = useAttendanceQuery();
  const { checkInMutation, checkOutMutation, submitting } =
    useAttendanceMutations();

  useScreenTour({
    screenKey: "dashboard",
    steps: dashboardTourSteps,
    enabled: Boolean(user) && !dashboardQuery.isPending,
  });

  const handleRefresh = async () => {
    await Promise.all([dashboardQuery.refetch(), attendanceQuery.refetch()]);
  };

  const handleEnableBiometrics = async () => {
    setEnablingBiometrics(true);
    const result = await toggleBiometricLock(true);
    setEnablingBiometrics(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(`Kunci ${biometricCapability.label} diaktifkan.`);
  };

  const fullName = user?.guru?.nama_lengkap ?? user?.name;
  const roleLabel = user?.guru?.guru_utama_id
    ? "Aunty Pendamping"
    : "Aunty Utama";
  const kelasLabel = user?.guru?.kelas?.nama_kelas;

  return (
    <ScreenShell
      inTabBar
      header={<DashboardHeader />}
      refreshing={
        dashboardQuery.isRefetching || attendanceQuery.isRefetching
      }
      onRefresh={() => void handleRefresh()}
    >
      <TourTarget screenKey="dashboard" stepId="hero">
        <DashboardHero
          roleLabel={roleLabel}
          kelasLabel={kelasLabel}
          greetingName={getAuntyDisplayTitle(fullName)}
          todayAttendance={attendanceQuery.data?.today_attendance ?? null}
          attendanceSubmitting={submitting}
          onCheckIn={() => checkInMutation.mutate("")}
          onCheckOut={() => checkOutMutation.mutate("")}
          onOpenAttendance={() => router.push("/(tabs)/absensi")}
          onCreateDailyReport={() => router.push("/daily-report/create")}
        />
      </TourTarget>

      <TourTarget screenKey="dashboard" stepId="programs">
        <FeatureProgramsList
          dashboard={dashboardQuery.data}
          kelasLabel={kelasLabel}
          onNavigate={(route) => router.push(route)}
        />
      </TourTarget>

      <TourTarget screenKey="dashboard" stepId="recent">
        <RecentReportsCard
          isPending={dashboardQuery.isPending}
          isError={dashboardQuery.isError}
          error={dashboardQuery.error}
          dashboard={dashboardQuery.data}
          onRetry={() => void dashboardQuery.refetch()}
          onOpenReport={(id) => router.push(`/daily-report/${id}`)}
        />
      </TourTarget>

      <BiometricOptInSheet
        visible={
          !isTourOpen &&
          shouldPromptBiometricOptIn &&
          biometricCapability.available
        }
        label={biometricCapability.label}
        enabling={enablingBiometrics}
        onEnable={() => void handleEnableBiometrics()}
        onDismiss={() => void dismissBiometricOptIn()}
      />
    </ScreenShell>
  );
}
