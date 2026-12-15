import { Text, View } from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

interface StatusPillProps {
  label: string;
  tone?: "amber" | "emerald" | "red" | "neutral";
}

export function StatusPill({ label, tone = "neutral" }: StatusPillProps) {
  const theme = useAppTheme();

  const backgroundColor =
    tone === "amber"
      ? theme.amberBg
      : tone === "emerald"
        ? theme.emeraldBg
        : tone === "red"
          ? theme.redBg
          : theme.muted;

  const textColor =
    tone === "amber"
      ? theme.amberText
      : tone === "emerald"
        ? theme.emeraldText
        : tone === "red"
          ? theme.redText
          : theme.textMuted;

  return (
    <View
      style={{
        alignSelf: "flex-start",
        borderRadius: theme.radii.pill,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xxs,
        backgroundColor,
      }}
    >
      <Text
        style={[
          theme.typography.caption,
          { color: textColor, fontFamily: theme.fontFamily.sansBold },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}
