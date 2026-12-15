import { StyleSheet, Text, View } from "react-native";
import type { GuruAttendanceItem } from "@/shared/api/types";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface AttendanceHistoryCardProps {
  items: GuruAttendanceItem[];
}

export function AttendanceHistoryCard({ items }: AttendanceHistoryCardProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Riwayat 14 Hari Terakhir">
      {items.length === 0 ? (
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Belum ada riwayat absensi.
        </Text>
      ) : (
        items.map((item) => (
          <View
            key={item.id}
            style={[
              styles.historyRow,
              {
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: theme.border,
                backgroundColor: theme.muted,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
                gap: theme.spacing.md,
              },
            ]}
          >
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text
                style={[
                  theme.typography.bodyStrong,
                  theme.typography.tabular,
                  { color: theme.text },
                ]}
              >
                {item.tanggal}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  theme.typography.tabular,
                  { color: theme.textMuted },
                ]}
              >
                Masuk {item.check_in ?? "-"} · Pulang {item.check_out ?? "-"}
              </Text>
            </View>
            <StatusPill
              label={item.check_out ? "Lengkap" : "Masuk"}
              tone={item.check_out ? "emerald" : "amber"}
            />
          </View>
        ))
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  flexOne: {
    flex: 1,
  },
});
