import { useRouter } from "expo-router";
import { Pencil, Send } from "lucide-react-native";
import { Alert, StyleSheet, Text, View } from "react-native";
import {
  DetailPhotoCard,
  DetailStatusBanners,
  DetailSummaryCard,
} from "@/features/daily-report/components/daily-report-detail-sections";
import {
  useDailyReportDetailQuery,
  useDailyReportMutations,
} from "@/features/daily-report/use-daily-reports";
import { AppButton } from "@/shared/ui/app-button";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { StateCard } from "@/shared/ui/state-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";

interface DailyReportDetailScreenProps {
  reportId: number;
}

export function DailyReportDetailScreen({
  reportId,
}: DailyReportDetailScreenProps) {
  const router = useRouter();
  const theme = useAppTheme();

  const detailQuery = useDailyReportDetailQuery(reportId);
  const { finalizeReportMutation } = useDailyReportMutations();

  useScreenTour({
    screenKey: "daily-report-detail",
    steps: SCREEN_TOURS.dailyReportDetail,
    enabled: Boolean(detailQuery.data),
  });

  const handleFinalize = () => {
    Alert.alert(
      "Finalisasi Daily Report",
      "Setelah difinalisasi, laporan akan dikirim ke orang tua dan tidak dapat diubah lagi.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Finalisasi",
          onPress: () => finalizeReportMutation.mutate(reportId),
        },
      ]
    );
  };

  if (detailQuery.isPending) {
    return (
      <ScreenShell hasNativeHeader>
        <StateCard variant="loading" title="Memuat detail daily report..." />
      </ScreenShell>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    const message =
      detailQuery.error instanceof Error
        ? detailQuery.error.message
        : "Data tidak ditemukan.";
    return (
      <ScreenShell hasNativeHeader>
        <StateCard
          variant="error"
          title="Gagal memuat daily report"
          description={message}
          actionLabel="Muat Ulang"
          onAction={() => void detailQuery.refetch()}
        />
      </ScreenShell>
    );
  }

  const report = detailQuery.data;
  const checkoutLocked = !report.is_final && Boolean(report.sudah_checkout);
  const missing = report.missing_fields ?? [];

  return (
    <ScreenShell
      hasNativeHeader
      refreshing={detailQuery.isRefetching}
      onRefresh={() => void detailQuery.refetch()}
    >
      <TourTarget screenKey="daily-report-detail" stepId="header">
        <SectionCard tone="sky">
          <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
                {report.siswa?.nama_lengkap ?? `Siswa #${report.siswa_id}`}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  theme.typography.tabular,
                  { color: theme.textMuted },
                ]}
              >
                {report.tanggal} · {report.siswa?.kelas?.nama_kelas ?? "-"}
              </Text>
            </View>
            <StatusPill
              label={report.is_final ? "Final" : "Draft"}
              tone={report.is_final ? "emerald" : "amber"}
            />
          </View>
        </SectionCard>
      </TourTarget>

      <DetailStatusBanners
        checkoutLocked={checkoutLocked}
        isFinal={report.is_final}
        missingFields={missing}
      />

      <TourTarget screenKey="daily-report-detail" stepId="summary">
        <DetailSummaryCard report={report} />
      </TourTarget>

      {report.foto_url ? (
        <DetailPhotoCard photoUrl={report.foto_url} />
      ) : null}

      {!report.is_final ? (
        <TourTarget screenKey="daily-report-detail" stepId="actions">
          <View style={{ gap: theme.spacing.sm }}>
            <AppButton
              label="Ubah Draft"
              variant="outline"
              pill
              icon={<Pencil size={theme.iconSize.sm} color={theme.text} />}
              onPress={() => router.push(`/daily-report/${report.id}/edit`)}
            />
            <AppButton
              label="Finalisasi & Kirim ke Orang Tua"
              variant="teal"
              pill
              elevated
              disabled={checkoutLocked}
              loading={finalizeReportMutation.isPending}
              icon={<Send size={theme.iconSize.sm} color={theme.tealText} />}
              onPress={handleFinalize}
            />
          </View>
        </TourTarget>
      ) : null}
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
