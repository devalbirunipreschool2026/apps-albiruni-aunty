import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { DailyReportListItem } from "@/features/daily-report/components/daily-report-list-item";
import { PeriodFilterBar } from "@/features/daily-report/components/period-filter-bar";
import { PeriodPickerSheet } from "@/features/daily-report/components/period-picker-sheet";
import { useDailyReportsInfiniteQuery } from "@/features/daily-report/use-daily-reports";
import type { DailyReportItem } from "@/shared/api/types";
import { AppButton } from "@/shared/ui/app-button";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const dailyReportListTourSteps: TourStepConfig[] = [
  {
    id: "create",
    title: "Input Daily Report Baru",
    description:
      "Ketuk tombol emas ini untuk mencatat emosi, aktivitas, makan, istirahat, serta foto kegiatan siswa.",
    placement: "bottom",
  },
  {
    id: "filter",
    title: "Filter Periode Bulanan",
    description:
      "Geser bulan atau ketuk pemilih periode untuk menelusuri arsip laporan harian sebelumnya.",
    placement: "bottom",
  },
  {
    id: "list",
    title: "Daftar Laporan Siswa",
    description:
      "Ketuk kartu laporan untuk meninjau detail, mengubah draft, atau memfinalisasi pengiriman ke orang tua.",
    placement: "top",
  },
  {
    id: "header-actions",
    title: "Panduan & Halaman Profil",
    description:
      "Ketuk ikon panduan untuk memutar ulang tur atau ikon profil untuk pengaturan akun Aunty.",
    placement: "bottom",
  },
];

function getErrorText(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return "Tidak dapat memuat daftar daily report.";
}

export function DailyReportListScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [periodSheetOpen, setPeriodSheetOpen] = useState(false);

  const reportsQuery = useDailyReportsInfiniteQuery(month, year);

  useScreenTour({
    screenKey: "daily-reports",
    steps: dailyReportListTourSteps,
    enabled: !reportsQuery.isPending,
  });

  const shiftMonth = (delta: number) => {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setMonth(nextMonth);
    setYear(nextYear);
  };

  const visibleItems: DailyReportItem[] =
    reportsQuery.isPending || reportsQuery.isError ? [] : reportsQuery.items;

  return (
    <ScreenShell
      scrollable={false}
      inTabBar
      header={
        <SkyHeader
          compact
          leftSlot={
            <View style={{ gap: theme.spacing.xxs }}>
              <Text
                style={[theme.typography.screenTitle, { color: theme.skyText }]}
              >
                Daily Report
              </Text>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Catatan harian siswa
              </Text>
            </View>
          }
          rightSlot={
            <TourTarget screenKey="daily-reports" stepId="header-actions">
              <HeaderIconActions />
            </TourTarget>
          }
        />
      }
    >
      <View style={{ gap: theme.spacing.sm }}>
        <TourTarget screenKey="daily-reports" stepId="create">
          <AppButton
            label="Input Daily Report Baru"
            variant="gold"
            pill
            elevated
            onPress={() => router.push("/daily-report/create")}
            icon={<Plus size={theme.iconSize.sm} color={theme.goldText} />}
          />
        </TourTarget>

        <TourTarget screenKey="daily-reports" stepId="filter">
          <PeriodFilterBar
            month={month}
            year={year}
            totalCount={reportsQuery.totalCount}
            showCount={!reportsQuery.isPending && !reportsQuery.isError}
            onShiftMonth={shiftMonth}
            onOpenPicker={() => setPeriodSheetOpen(true)}
          />
        </TourTarget>
      </View>

      <View style={styles.listWrapper}>
        <TourTarget screenKey="daily-reports" stepId="list" fill>
          <View style={styles.listInner}>
            <FlashList
              data={visibleItems}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: theme.spacing.scrollBottom,
              }}
              ItemSeparatorComponent={() => (
                <View style={{ height: theme.spacing.md }} />
              )}
              refreshing={
                reportsQuery.isRefetching && !reportsQuery.isFetchingNextPage
              }
              onRefresh={() => void reportsQuery.refetch()}
              onEndReached={() => {
                if (
                  reportsQuery.hasNextPage &&
                  !reportsQuery.isFetchingNextPage
                ) {
                  void reportsQuery.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.4}
              ListEmptyComponent={
                reportsQuery.isPending ? (
                  <StateCard
                    variant="loading"
                    title="Memuat daftar daily report..."
                  />
                ) : reportsQuery.isError ? (
                  <StateCard
                    variant="error"
                    title="Gagal memuat daily report"
                    description={getErrorText(reportsQuery.error)}
                    actionLabel="Muat Ulang"
                    onAction={() => void reportsQuery.refetch()}
                  />
                ) : (
                  <StateCard
                    variant="empty"
                    title="Belum ada daily report pada periode ini"
                    description="Tekan tombol Input Daily Report Baru di atas untuk membuat catatan harian siswa."
                    actionLabel="Buat Daily Report"
                    onAction={() => router.push("/daily-report/create")}
                  />
                )
              }
              ListFooterComponent={
                reportsQuery.isFetchingNextPage ? (
                  <View style={{ paddingVertical: theme.spacing.lg }}>
                    <ActivityIndicator color={theme.primary} />
                  </View>
                ) : undefined
              }
              renderItem={({ item }) => (
                <DailyReportListItem
                  item={item}
                  onPress={() => router.push(`/daily-report/${item.id}`)}
                />
              )}
            />
          </View>
        </TourTarget>
      </View>

      <PeriodPickerSheet
        visible={periodSheetOpen}
        month={month}
        year={year}
        onClose={() => setPeriodSheetOpen(false)}
        onApply={(nextMonth, nextYear) => {
          setMonth(nextMonth);
          setYear(nextYear);
        }}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  listWrapper: {
    flex: 1,
  },
  listInner: {
    flex: 1,
  },
});
