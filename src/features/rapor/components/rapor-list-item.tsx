import { Award } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { RaporItem } from "@/shared/api/types";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface RaporListItemProps {
  rapor: RaporItem;
  onPress: () => void;
}

export function RaporListItem({ rapor, onPress }: RaporListItemProps) {
  const theme = useAppTheme();
  const studentName = rapor.siswa?.nama_lengkap ?? `Siswa #${rapor.siswa_id}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka rapor ${studentName}`}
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
          opacity: pressed ? theme.motion.pressOpacity : 1,
        },
      ]}
    >
      <View style={[styles.row, { gap: theme.spacing.md }]}>
        <View
          style={[
            styles.iconBox,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: theme.cardRose,
              borderColor: theme.cardRoseBorder,
              borderWidth: theme.borderWidths.hairline,
            },
          ]}
        >
          <Award size={theme.iconSize.sm} color={theme.redText} />
        </View>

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
            Semester {rapor.semester} · T.A. {rapor.tahun_ajaran} ·{" "}
            {rapor.siswa?.kelas?.nama_kelas ?? "-"}
          </Text>
        </View>

        <StatusPill
          label={rapor.status === "final" ? "Final" : "Draft"}
          tone={rapor.status === "final" ? "emerald" : "amber"}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  flexOne: {
    flex: 1,
  },
});
