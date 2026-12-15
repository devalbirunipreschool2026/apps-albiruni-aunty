import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import { ExternalLink, FileText, Video } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { useLessonPlanDetailQuery } from "@/features/lesson-plan/use-lesson-plans";
import { AppButton } from "@/shared/ui/app-button";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { StateCard } from "@/shared/ui/state-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import { layoutBounds } from "@/shared/ui/tokens";

interface LessonPlanDetailScreenProps {
  planId: number;
}

export function LessonPlanDetailScreen({
  planId,
}: LessonPlanDetailScreenProps) {
  const theme = useAppTheme();
  const detailQuery = useLessonPlanDetailQuery(planId);

  useScreenTour({
    screenKey: "lesson-plan-detail",
    steps: SCREEN_TOURS.lessonPlanDetail,
    enabled: Boolean(detailQuery.data),
  });

  if (detailQuery.isPending) {
    return (
      <ScreenShell hasNativeHeader>
        <StateCard variant="loading" title="Memuat detail pembelajaran..." />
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
          title="Gagal memuat rencana pembelajaran"
          description={message}
          actionLabel="Muat Ulang"
          onAction={() => void detailQuery.refetch()}
        />
      </ScreenShell>
    );
  }

  const plan = detailQuery.data;

  return (
    <ScreenShell
      hasNativeHeader
      refreshing={detailQuery.isRefetching}
      onRefresh={() => void detailQuery.refetch()}
    >
      <TourTarget screenKey="lesson-plan-detail" stepId="header">
        <SectionCard tone="butter">
          <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
                {plan.nama_rencana}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  theme.typography.tabular,
                  { color: theme.textMuted },
                ]}
              >
                {plan.kelas?.nama_kelas ?? "-"} · {plan.tanggal_mulai ?? "-"} s.d.{" "}
                {plan.tanggal_selesai ?? "-"}
              </Text>
            </View>
            <StatusPill
              label={plan.is_active ? "Aktif" : "Arsip"}
              tone={plan.is_active ? "emerald" : "neutral"}
            />
          </View>
          {plan.tema ? (
            <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
              Tema: {plan.tema}
              {plan.sub_tema ? ` · Subtema: ${plan.sub_tema}` : ""}
            </Text>
          ) : null}
        </SectionCard>
      </TourTarget>

      <TourTarget screenKey="lesson-plan-detail" stepId="activities">
        <View style={{ gap: theme.spacing.sectionGap }}>
          {(plan.kegiatan_harian ?? []).length === 0 ? (
            <StateCard
              variant="empty"
              title="Belum ada rincian kegiatan harian"
              description="Kegiatan pembelajaran untuk rencana ini belum ditambahkan."
            />
          ) : (
            (plan.kegiatan_harian ?? []).map((item) => (
              <SectionCard key={item.id}>
                <View style={styles.dayHead}>
                  <StatusPill label={item.hari.toUpperCase()} tone="emerald" />
                  <Text
                    style={[
                      theme.typography.caption,
                      theme.typography.tabular,
                      { color: theme.textMuted },
                    ]}
                  >
                    {item.tanggal ?? "-"}
                  </Text>
                </View>

                <Text style={[theme.typography.sectionTitle, { color: theme.text }]}>
                  {item.nama_aktivitas}
                </Text>

                {item.deskripsi ? (
                  <Text style={[theme.typography.body, { color: theme.textMuted }]}>
                    {item.deskripsi}
                  </Text>
                ) : null}

                {item.target_perkembangan ? (
                  <Text style={[theme.typography.body, { color: theme.text }]}>
                    Target: {item.target_perkembangan}
                  </Text>
                ) : null}

                {item.alat_bahan ? (
                  <Text style={[theme.typography.body, { color: theme.text }]}>
                    Alat & Bahan: {item.alat_bahan}
                  </Text>
                ) : null}

                {item.instruksi ? (
                  <Text style={[theme.typography.body, { color: theme.text }]}>
                    Instruksi: {item.instruksi}
                  </Text>
                ) : null}

                {item.foto_url ? (
                  <Image
                    source={{ uri: item.foto_url }}
                    style={{
                      width: "100%",
                      height: layoutBounds.lessonPlanPhotoHeight,
                      borderRadius: theme.radii.md,
                    }}
                    contentFit="cover"
                    accessibilityLabel={`Ilustrasi ${item.nama_aktivitas}`}
                  />
                ) : null}

                {item.video_url ? (
                  <AppButton
                    label="Tonton Video Panduan"
                    variant="outline"
                    pill
                    icon={<Video size={theme.iconSize.sm} color={theme.text} />}
                    onPress={() =>
                      void WebBrowser.openBrowserAsync(item.video_url!)
                    }
                  />
                ) : null}

                {item.file_materi_url ? (
                  <AppButton
                    label="Buka Dokumen Materi"
                    variant="outline"
                    pill
                    icon={<FileText size={theme.iconSize.sm} color={theme.text} />}
                    onPress={() =>
                      void WebBrowser.openBrowserAsync(item.file_materi_url!)
                    }
                  />
                ) : null}

                {!item.video_url && !item.file_materi_url ? null : (
                  <View style={[styles.hintRow, { gap: theme.spacing.xs }]}>
                    <ExternalLink
                      size={theme.iconSize.xs}
                      color={theme.textMuted}
                    />
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.textMuted },
                      ]}
                    >
                      Dibuka aman di peramban terintegrasi
                    </Text>
                  </View>
                )}
              </SectionCard>
            ))
          )}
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
  dayHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
