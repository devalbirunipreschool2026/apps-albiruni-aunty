import { BookOpen } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { RencanaPembelajaranItem } from "@/shared/api/types";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface LessonPlanListItemProps {
  plan: RencanaPembelajaranItem;
  onPress: () => void;
}

export function LessonPlanListItem({ plan, onPress }: LessonPlanListItemProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka rencana ${plan.nama_rencana}`}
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
        <View
          style={[
            styles.iconBox,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: theme.cardButter,
              borderColor: theme.cardButterBorder,
              borderWidth: theme.borderWidths.hairline,
            },
          ]}
        >
          <BookOpen size={theme.iconSize.sm} color={theme.amberText} />
        </View>

        <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
          <Text
            style={[theme.typography.cardTitle, { color: theme.text }]}
            numberOfLines={2}
          >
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
        <Text
          style={[theme.typography.body, { color: theme.textMuted }]}
          numberOfLines={2}
        >
          Tema: {plan.tema}
          {plan.sub_tema ? ` (${plan.sub_tema})` : ""}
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
    alignItems: "flex-start",
  },
  iconBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  flexOne: {
    flex: 1,
  },
});
