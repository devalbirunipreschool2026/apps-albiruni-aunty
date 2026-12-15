import { Pressable, StyleSheet, Text, View } from "react-native";
import { getAttendanceErrorMessage } from "@/features/attendance/attendance-formatters";
import type { GuruDashboardData } from "@/shared/api/types";
import { SectionCard } from "@/shared/ui/section-card";
import { StateCard } from "@/shared/ui/state-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface RecentReportsCardProps {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  dashboard: GuruDashboardData | undefined;
  onRetry: () => void;
  onOpenReport: (reportId: number) => void;
}

export function RecentReportsCard({
  isPending,
  isError,
  error,
  dashboard,
  onRetry,
  onOpenReport,
}: RecentReportsCardProps) {
  const theme = useAppTheme();

  if (isPending) {
    return (
      <StateCard
        variant="loading"
        title="Memuat ringkasan kelas..."
        description="Mengambil data kehadiran dan daily report hari ini."
      />
    );
  }

  if (isError) {
    return (
      <StateCard
        variant="error"
        title="Gagal memuat dashboard"
        description={getAttendanceErrorMessage(
          error,
          "Tidak dapat memuat ringkasan kelas."
        )}
        actionLabel="Muat Ulang"
        onAction={onRetry}
      />
    );
  }

  if (!dashboard) {
    return null;
  }

  return (
    <SectionCard title="Daily Report Terbaru">
      {dashboard.recent_reports.length === 0 ? (
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Belum ada daily report yang dibuat hari ini.
        </Text>
      ) : (
        dashboard.recent_reports.map((report) => (
          <Pressable
            key={report.id}
            onPress={() => onOpenReport(report.id)}
            accessibilityRole="button"
            accessibilityLabel={`Buka daily report ${report.siswa_name}`}
            style={({ pressed }) => [
              styles.reportRow,
              {
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: theme.border,
                backgroundColor: theme.muted,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
                gap: theme.spacing.md,
                opacity: pressed ? theme.motion.pressOpacity : 1,
              },
            ]}
          >
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text
                style={[theme.typography.bodyStrong, { color: theme.text }]}
                numberOfLines={1}
              >
                {report.siswa_name}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  theme.typography.tabular,
                  { color: theme.textMuted },
                ]}
              >
                {report.class} · {report.time}
              </Text>
            </View>
            <StatusPill
              label={report.status}
              tone={report.is_final ? "emerald" : "amber"}
            />
          </Pressable>
        ))
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  reportRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  flexOne: {
    flex: 1,
  },
});
