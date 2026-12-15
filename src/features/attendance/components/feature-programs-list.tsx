import { Image, type ImageSource } from "expo-image";
import { ArrowRight, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { GuruDashboardData } from "@/shared/api/types";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { SectionCard, type SectionCardTone } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

const dailyReportIllustration = require("../../../../assets/images/albiruni/card-daily-report.png");
const lessonPlanIllustration = require("../../../../assets/images/albiruni/card-lesson-plan.png");
const raporIllustration = require("../../../../assets/images/albiruni/card-rapor.png");

type FeatureRoute =
  | "/(tabs)/daily-reports"
  | "/(tabs)/rencana"
  | "/(tabs)/rapors";

interface FeatureCardConfig {
  key: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  tone: SectionCardTone;
  illustration: ImageSource;
  route: FeatureRoute;
}

interface FeatureProgramsListProps {
  dashboard: GuruDashboardData | undefined;
  kelasLabel?: string;
  onNavigate: (route: FeatureRoute) => void;
}

export function FeatureProgramsList({
  dashboard,
  kelasLabel,
  onNavigate,
}: FeatureProgramsListProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();

  const cards: FeatureCardConfig[] = [
    {
      key: "daily-reports",
      title: "Daily Report Harian",
      subtitle: dashboard
        ? `${dashboard.today_stats.completed_daily_reports} / ${dashboard.today_stats.total_daily_reports} laporan selesai`
        : "Catatan aktivitas siswa",
      ctaLabel: "Kelola Laporan",
      tone: "sky",
      illustration: dailyReportIllustration,
      route: "/(tabs)/daily-reports",
    },
    {
      key: "lesson-plans",
      title: "Rencana Mengajar",
      subtitle: kelasLabel
        ? `Agenda kelas ${kelasLabel}`
        : "Jadwal & materi belajar",
      ctaLabel: "Lihat Rencana",
      tone: "butter",
      illustration: lessonPlanIllustration,
      route: "/(tabs)/rencana",
    },
    {
      key: "rapors",
      title: "Rapor & Kehadiran",
      subtitle: dashboard
        ? `${dashboard.today_stats.siswa_hadir} / ${dashboard.today_stats.total_siswa} siswa hadir hari ini`
        : "Evaluasi semester siswa",
      ctaLabel: "Buka Rapor",
      tone: "rose",
      illustration: raporIllustration,
      route: "/(tabs)/rapors",
    },
  ];

  return (
    <>
      <View style={[styles.sectionHeader, { gap: theme.spacing.sm }]}>
        <Sparkles size={theme.iconSize.sm} color={theme.primary} />
        <Text style={[theme.typography.sectionTitle, { color: theme.text }]}>
          Jelajahi Kelas Hari Ini
        </Text>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        {cards.map((card) => (
          <SectionCard key={card.key} tone={card.tone}>
            <View style={[styles.featureRow, { gap: theme.spacing.md }]}>
              <View style={[styles.featureCopy, { gap: theme.spacing.sm }]}>
                <View style={{ gap: theme.spacing.xxs }}>
                  <Text
                    style={[
                      theme.typography.sectionTitle,
                      { color: theme.text },
                    ]}
                  >
                    {card.title}
                  </Text>
                  <Text
                    style={[
                      theme.typography.body,
                      theme.typography.tabular,
                      { color: theme.textMuted },
                    ]}
                  >
                    {card.subtitle}
                  </Text>
                </View>

                <Pressable
                  onPress={() => onNavigate(card.route)}
                  accessibilityRole="button"
                  accessibilityLabel={card.ctaLabel}
                  style={({ pressed }) => [
                    styles.cardPillButton,
                    {
                      minHeight: theme.touchTarget.min,
                      borderRadius: theme.radii.pill,
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      borderWidth: theme.borderWidths.hairline,
                      paddingHorizontal: theme.spacing.md,
                      gap: theme.spacing.xs,
                      opacity: pressed ? theme.motion.pressOpacity : 1,
                    },
                  ]}
                >
                  <Text style={[theme.typography.label, { color: theme.text }]}>
                    {card.ctaLabel}
                  </Text>
                  <ArrowRight size={theme.iconSize.xs} color={theme.text} />
                </Pressable>
              </View>

              <Image
                source={card.illustration}
                style={{
                  width: layout.cardIllustrationSize,
                  height: layout.cardIllustrationSize,
                }}
                contentFit="contain"
                accessibilityLabel={card.title}
              />
            </View>
          </SectionCard>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureCopy: {
    flex: 1,
    alignItems: "flex-start",
  },
  cardPillButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
});
