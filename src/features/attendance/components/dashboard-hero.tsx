import { Image } from "expo-image";
import { Clock } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { getAttendanceBadge } from "@/features/attendance/attendance-formatters";
import type { GuruAttendanceItem } from "@/shared/api/types";
import { AppButton } from "@/shared/ui/app-button";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

const mascotPeekSource = require("../../../../assets/images/albiruni/mascot-peek.png");

interface DashboardHeroProps {
  roleLabel: string;
  kelasLabel?: string;
  greetingName: string;
  todayAttendance: GuruAttendanceItem | null;
  attendanceSubmitting: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
  onOpenAttendance: () => void;
  onCreateDailyReport: () => void;
}

export function DashboardHero({
  roleLabel,
  kelasLabel,
  greetingName,
  todayAttendance,
  attendanceSubmitting,
  onCheckIn,
  onCheckOut,
  onOpenAttendance,
  onCreateDailyReport,
}: DashboardHeroProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const badge = getAttendanceBadge(todayAttendance);

  return (
    <View
      style={[
        styles.heroRow,
        {
          marginLeft: -layout.gutter,
          gap: theme.spacing.md,
        },
      ]}
    >
      <Image
        source={mascotPeekSource}
        style={{
          width: layout.heroPeekWidth,
          height: layout.heroPeekHeight,
        }}
        contentFit="contain"
        accessibilityLabel="Maskot Al-Biruni menyapa"
      />

      <View style={[styles.heroContent, { gap: theme.spacing.sm }]}>
        <Text style={[theme.typography.eyebrow, { color: theme.primary }]}>
          {kelasLabel ? `${roleLabel} · ${kelasLabel}` : roleLabel}
        </Text>

        <Text
          style={[theme.typography.heroTitle, { color: theme.text }]}
          numberOfLines={2}
        >
          Halo, {greetingName}
        </Text>

        <View style={[styles.statusCluster, { gap: theme.spacing.xs }]}>
          <StatusPill label={badge.label} tone={badge.tone} />
          <Text
            style={[
              theme.typography.caption,
              theme.typography.tabular,
              { color: theme.textMuted },
            ]}
          >
            {badge.subtitle}
          </Text>
        </View>

        <View style={[styles.heroCtas, { gap: theme.spacing.sm }]}>
          {!todayAttendance?.check_in ? (
            <AppButton
              label="Absen Masuk"
              variant="primary"
              pill
              elevated
              loading={attendanceSubmitting}
              icon={
                <Clock size={theme.iconSize.xs} color={theme.primaryText} />
              }
              onPress={onCheckIn}
              style={styles.ctaButton}
            />
          ) : !todayAttendance.check_out ? (
            <AppButton
              label="Absen Pulang"
              variant="teal"
              pill
              elevated
              loading={attendanceSubmitting}
              icon={<Clock size={theme.iconSize.xs} color={theme.tealText} />}
              onPress={onCheckOut}
              style={styles.ctaButton}
            />
          ) : (
            <AppButton
              label="Riwayat Absen"
              variant="outline"
              pill
              onPress={onOpenAttendance}
              style={styles.ctaButton}
            />
          )}

          <AppButton
            label="Buat Laporan"
            variant="gold"
            pill
            elevated
            onPress={onCreateDailyReport}
            style={styles.ctaButton}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroContent: {
    flex: 1,
  },
  statusCluster: {
    alignItems: "flex-start",
  },
  heroCtas: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  ctaButton: {
    flexGrow: 1,
  },
});
