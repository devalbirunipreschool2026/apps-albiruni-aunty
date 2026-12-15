import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DailyReportItem } from "@/shared/api/types";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface DailyReportListItemProps {
  item: DailyReportItem;
  onPress: () => void;
}

function getStudentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "S";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function DailyReportListItem({
  item,
  onPress,
}: DailyReportListItemProps) {
  const theme = useAppTheme();
  const studentName = item.siswa?.nama_lengkap ?? `Siswa #${item.siswa_id}`;
  const className = item.siswa?.kelas?.nama_kelas ?? "-";

  const statusLabel = item.is_final
    ? "Final"
    : item.sudah_checkout
      ? "Sudah Pulang"
      : "Draft";
  const statusTone = item.is_final
    ? "emerald"
    : item.sudah_checkout
      ? "red"
      : "amber";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka laporan ${studentName}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          minHeight: theme.touchTarget.min,
          borderRadius: theme.radii.lg,
          borderWidth: theme.borderWidths.hairline,
          borderColor: theme.border,
          backgroundColor: theme.card,
          padding: theme.spacing.lg,
          gap: theme.spacing.sm,
          opacity: pressed ? theme.motion.pressOpacity : 1,
        },
      ]}
    >
      <View style={[styles.headerRow, { gap: theme.spacing.md }]}>
        {item.siswa?.foto_url ? (
          <Image
            source={{ uri: item.siswa.foto_url }}
            style={{
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.pill,
            }}
            contentFit="cover"
            accessibilityLabel={`Foto ${studentName}`}
          />
        ) : (
          <View
            style={[
              styles.avatarFallback,
              {
                width: theme.touchTarget.min,
                height: theme.touchTarget.min,
                borderRadius: theme.radii.pill,
                backgroundColor: theme.cardSky,
                borderColor: theme.cardSkyBorder,
                borderWidth: theme.borderWidths.hairline,
              },
            ]}
          >
            <Text style={[theme.typography.cardTitle, { color: theme.primary }]}>
              {getStudentInitials(studentName)}
            </Text>
          </View>
        )}

        <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
          <Text
            style={[theme.typography.cardTitle, { color: theme.text }]}
            numberOfLines={1}
          >
            {studentName}
          </Text>
          <Text
            style={[
              theme.typography.caption,
              theme.typography.tabular,
              { color: theme.textMuted },
            ]}
          >
            {item.tanggal} · {className}
          </Text>
        </View>

        <StatusPill label={statusLabel} tone={statusTone} />
      </View>

      {item.activity ? (
        <Text
          numberOfLines={2}
          style={[theme.typography.body, { color: theme.textMuted }]}
        >
          {item.activity}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  flexOne: {
    flex: 1,
  },
});
