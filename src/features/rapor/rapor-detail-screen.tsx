import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Download, Pencil, Send } from "lucide-react-native";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import {
  RaporClosingSection,
  RaporDevelopmentSection,
  RaporGrowthSection,
} from "@/features/rapor/components/rapor-detail-sections";
import {
  useRaporDetailQuery,
  useRaporMutations,
} from "@/features/rapor/use-rapors";
import { downloadAndShareRaporPdf } from "@/shared/lib/pdf-downloader";
import { AppButton } from "@/shared/ui/app-button";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { StateCard } from "@/shared/ui/state-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";

interface RaporDetailScreenProps {
  raporId: number;
}

export function RaporDetailScreen({ raporId }: RaporDetailScreenProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const [downloading, setDownloading] = useState(false);

  const detailQuery = useRaporDetailQuery(raporId);
  const { finalizeRaporMutation } = useRaporMutations();

  useScreenTour({
    screenKey: "rapor-detail",
    steps: SCREEN_TOURS.raporDetail,
    enabled: Boolean(detailQuery.data),
  });

  const handleFinalize = () => {
    Alert.alert(
      "Finalisasi Rapor",
      "Rapor berstatus Final akan dapat dilihat dan diunduh oleh orang tua.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Finalisasi",
          onPress: () => finalizeRaporMutation.mutate(raporId),
        },
      ]
    );
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    const result = await downloadAndShareRaporPdf(
      `/guru/rapors/${raporId}/pdf`,
      `rapor-${raporId}.pdf`
    );
    setDownloading(false);
    if (!result.ok) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(result.message);
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (detailQuery.isPending) {
    return (
      <ScreenShell hasNativeHeader>
        <StateCard variant="loading" title="Memuat detail rapor..." />
      </ScreenShell>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    const message =
      detailQuery.error instanceof Error
        ? detailQuery.error.message
        : "Rapor tidak ditemukan.";
    return (
      <ScreenShell hasNativeHeader>
        <StateCard
          variant="error"
          title="Gagal memuat rapor"
          description={message}
          actionLabel="Muat Ulang"
          onAction={() => void detailQuery.refetch()}
        />
      </ScreenShell>
    );
  }

  const rapor = detailQuery.data;

  return (
    <ScreenShell
      hasNativeHeader
      refreshing={detailQuery.isRefetching}
      onRefresh={() => void detailQuery.refetch()}
    >
      <TourTarget screenKey="rapor-detail" stepId="header">
        <SectionCard tone="sky">
          <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
                {rapor.siswa?.nama_lengkap ?? `Siswa #${rapor.siswa_id}`}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  theme.typography.tabular,
                  { color: theme.textMuted },
                ]}
              >
                Semester {rapor.semester} · T.A. {rapor.tahun_ajaran} ·{" "}
                {rapor.siswa?.kelas?.nama_kelas ?? "-"}
              </Text>
            </View>
            <StatusPill
              label={rapor.status === "final" ? "Final" : "Draft"}
              tone={rapor.status === "final" ? "emerald" : "amber"}
            />
          </View>
        </SectionCard>
      </TourTarget>

      <TourTarget screenKey="rapor-detail" stepId="growth">
        <RaporGrowthSection rapor={rapor} />
      </TourTarget>

      <RaporDevelopmentSection rapor={rapor} />

      <RaporClosingSection rapor={rapor} />

      <TourTarget screenKey="rapor-detail" stepId="actions">
        <View style={{ gap: theme.spacing.sm }}>
          {rapor.status === "draft" ? (
            <>
              <AppButton
                label="Ubah Draft Rapor"
                variant="outline"
                pill
                icon={<Pencil size={theme.iconSize.sm} color={theme.text} />}
                onPress={() => router.push(`/rapor/${rapor.id}/edit`)}
              />
              <AppButton
                label="Finalisasi Rapor"
                variant="teal"
                pill
                elevated
                loading={finalizeRaporMutation.isPending}
                icon={<Send size={theme.iconSize.sm} color={theme.tealText} />}
                onPress={handleFinalize}
              />
            </>
          ) : null}

          <AppButton
            label="Unduh & Bagikan PDF Rapor"
            variant="primary"
            pill
            elevated
            loading={downloading}
            icon={
              <Download size={theme.iconSize.sm} color={theme.primaryText} />
            }
            onPress={() => void handleDownloadPdf()}
          />
        </View>
      </TourTarget>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  flexOne: {
    flex: 1,
  },
});
