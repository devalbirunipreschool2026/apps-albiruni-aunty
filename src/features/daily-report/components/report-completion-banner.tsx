import { CheckCircle2 } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";
import { layoutBounds } from "@/shared/ui/tokens";

interface ReportCompletionBannerProps {
  completed: number;
  total: number;
  percent: number;
}

export function ReportCompletionBanner({
  completed,
  total,
  percent,
}: ReportCompletionBannerProps) {
  const theme = useAppTheme();

  return (
    <SectionCard tone="butter">
      <View style={[styles.topRow, { gap: theme.spacing.sm }]}>
        <View style={[styles.labelGroup, { gap: theme.spacing.xs }]}>
          <CheckCircle2
            size={theme.iconSize.sm}
            color={percent === 100 ? theme.teal : theme.primary}
          />
          <Text style={[theme.typography.label, { color: theme.text }]}>
            Kelengkapan Pengisian
          </Text>
        </View>
        <Text
          style={[
            theme.typography.bodyStrong,
            theme.typography.tabular,
            { color: theme.primary },
          ]}
        >
          {completed}/{total} ({percent}%)
        </Text>
      </View>

      <View
        style={{
          height: layoutBounds.progressTrackHeight,
          borderRadius: theme.radii.pill,
          backgroundColor: theme.surface,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${percent}%`,
            height: layoutBounds.progressTrackHeight,
            borderRadius: theme.radii.pill,
            backgroundColor: percent === 100 ? theme.teal : theme.primary,
          }}
        />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  labelGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
});
