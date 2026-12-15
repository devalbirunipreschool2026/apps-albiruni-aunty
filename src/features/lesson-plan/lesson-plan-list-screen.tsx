import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LessonPlanListItem } from "@/features/lesson-plan/components/lesson-plan-list-item";
import { useLessonPlansInfiniteQuery } from "@/features/lesson-plan/use-lesson-plans";
import type { RencanaPembelajaranItem } from "@/shared/api/types";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const dayFilters = [
  { label: "Semua", value: "" },
  { label: "Senin", value: "senin" },
  { label: "Selasa", value: "selasa" },
  { label: "Rabu", value: "rabu" },
  { label: "Kamis", value: "kamis" },
  { label: "Jumat", value: "jumat" },
] as const;

const lessonPlanTourSteps: TourStepConfig[] = [
  {
    id: "days",
    title: "Filter Hari Mengajar",
    description:
      "Pilih Senin hingga Jumat untuk menyaring rencana aktivitas dan materi kelas pada hari tersebut.",
    placement: "bottom",
  },
  {
    id: "list",
    title: "Agenda & Materi Kelas",
    description:
      "Ketuk setiap kartu rencana untuk membaca tujuan pembelajaran, foto media, serta tautan video materi.",
    placement: "top",
  },
  {
    id: "header-actions",
    title: "Panduan & Halaman Profil",
    description:
      "Ketuk ikon panduan untuk mengulang tur atau ikon profil untuk pengaturan akun Aunty.",
    placement: "bottom",
  },
];

export function LessonPlanListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const [hari, setHari] = useState("");

  const plansQuery = useLessonPlansInfiniteQuery(hari);

  useScreenTour({
    screenKey: "rencana",
    steps: lessonPlanTourSteps,
    enabled: !plansQuery.isPending,
  });

  const visibleItems: RencanaPembelajaranItem[] =
    plansQuery.isPending || plansQuery.isError ? [] : plansQuery.items;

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
                Rencana Mengajar
              </Text>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Agenda aktivitas & materi kelas
              </Text>
            </View>
          }
          rightSlot={
            <TourTarget screenKey="rencana" stepId="header-actions">
              <HeaderIconActions />
            </TourTarget>
          }
        />
      }
    >
      <View style={{ marginBottom: theme.spacing.md }}>
        <TourTarget screenKey="rencana" stepId="days">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.filterRow,
              { gap: theme.spacing.sm },
            ]}
          >
            {dayFilters.map((filter) => {
              const active = hari === filter.value;
              return (
                <Pressable
                  key={filter.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setHari(filter.value)}
                  style={[
                    styles.chip,
                    {
                      minHeight: theme.touchTarget.min,
                      borderRadius: theme.radii.pill,
                      borderWidth: theme.borderWidths.hairline,
                      paddingHorizontal: theme.spacing.lg,
                      backgroundColor: active ? theme.primary : theme.card,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.label,
                      { color: active ? theme.primaryText : theme.text },
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </TourTarget>
      </View>

      <View style={styles.listWrapper}>
        <TourTarget screenKey="rencana" stepId="list" fill>
          <View style={styles.listWrapper}>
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
                plansQuery.isRefetching && !plansQuery.isFetchingNextPage
              }
              onRefresh={() => void plansQuery.refetch()}
              onEndReached={() => {
                if (plansQuery.hasNextPage && !plansQuery.isFetchingNextPage) {
                  void plansQuery.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.4}
              ListEmptyComponent={
                plansQuery.isPending ? (
                  <StateCard
                    variant="loading"
                    title="Memuat rencana pembelajaran..."
                  />
                ) : plansQuery.isError ? (
                  <StateCard
                    variant="error"
                    title="Gagal memuat rencana pembelajaran"
                    description={
                      plansQuery.error instanceof Error
                        ? plansQuery.error.message
                        : "Terjadi kesalahan jaringan."
                    }
                    actionLabel="Muat Ulang"
                    onAction={() => void plansQuery.refetch()}
                  />
                ) : (
                  <StateCard
                    variant="empty"
                    title="Belum ada rencana pembelajaran"
                    description="Rencana pembelajaran mingguan untuk kelas Aunty akan tampil di sini."
                  />
                )
              }
              ListFooterComponent={
                plansQuery.isFetchingNextPage ? (
                  <View style={{ paddingVertical: theme.spacing.lg }}>
                    <ActivityIndicator color={theme.primary} />
                  </View>
                ) : undefined
              }
              renderItem={({ item }) => (
                <LessonPlanListItem
                  plan={item}
                  onPress={() => router.push(`/rencana/${item.id}`)}
                />
              )}
            />
          </View>
        </TourTarget>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  chip: {
    justifyContent: "center",
    alignItems: "center",
  },
  listWrapper: {
    flex: 1,
  },
});
