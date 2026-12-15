import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Plus } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { RaporListItem } from "@/features/rapor/components/rapor-list-item";
import { useRaporListQuery } from "@/features/rapor/use-rapors";
import type { RaporItem } from "@/shared/api/types";
import { AppButton } from "@/shared/ui/app-button";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const raporListTourSteps: TourStepConfig[] = [
  {
    id: "create",
    title: "Buat Rapor Semester",
    description:
      "Ketuk tombol ini untuk mengisi 4 tahap rapor semester: identitas, pertumbuhan WHO, 7 aspek perkembangan, dan penutup.",
    placement: "bottom",
  },
  {
    id: "list",
    title: "Daftar Rapor Siswa",
    description:
      "Ketuk kartu rapor untuk meninjau hasil evaluasi, mengunduh PDF rapor, atau memfinalisasi ke orang tua.",
    placement: "top",
  },
  {
    id: "header-actions",
    title: "Panduan & Halaman Profil",
    description:
      "Gunakan ikon tanda tanya untuk mengulang tur atau ikon profil untuk mengelola akun Aunty.",
    placement: "bottom",
  },
];

export function RaporListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const raporsQuery = useRaporListQuery();

  useScreenTour({
    screenKey: "rapors",
    steps: raporListTourSteps,
    enabled: !raporsQuery.isPending,
  });

  const visibleItems: RaporItem[] =
    raporsQuery.isPending || raporsQuery.isError
      ? []
      : (raporsQuery.data ?? []);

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
                Rapor Semester
              </Text>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Evaluasi pertumbuhan & perkembangan
              </Text>
            </View>
          }
          rightSlot={
            <TourTarget screenKey="rapors" stepId="header-actions">
              <HeaderIconActions />
            </TourTarget>
          }
        />
      }
    >
      <View style={{ marginBottom: theme.spacing.md }}>
        <TourTarget screenKey="rapors" stepId="create">
          <AppButton
            label="Buat Rapor Semester Baru"
            variant="gold"
            pill
            elevated
            onPress={() => router.push("/rapor/create")}
            icon={<Plus size={theme.iconSize.sm} color={theme.goldText} />}
          />
        </TourTarget>
      </View>

      <View style={styles.listWrapper}>
        <TourTarget screenKey="rapors" stepId="list" fill>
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
              refreshing={raporsQuery.isRefetching}
              onRefresh={() => void raporsQuery.refetch()}
              ListEmptyComponent={
                raporsQuery.isPending ? (
                  <StateCard
                    variant="loading"
                    title="Memuat daftar rapor siswa..."
                  />
                ) : raporsQuery.isError ? (
                  <StateCard
                    variant="error"
                    title="Gagal memuat rapor"
                    description={
                      raporsQuery.error instanceof Error
                        ? raporsQuery.error.message
                        : "Terjadi kesalahan jaringan."
                    }
                    actionLabel="Muat Ulang"
                    onAction={() => void raporsQuery.refetch()}
                  />
                ) : (
                  <StateCard
                    variant="empty"
                    title="Belum ada rapor semester"
                    description="Tekan tombol Buat Rapor Semester Baru di atas untuk mengisi penilaian siswa."
                    actionLabel="Buat Rapor Baru"
                    onAction={() => router.push("/rapor/create")}
                  />
                )
              }
              renderItem={({ item }) => (
                <RaporListItem
                  rapor={item}
                  onPress={() => router.push(`/rapor/${item.id}`)}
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
  listWrapper: {
    flex: 1,
  },
});
