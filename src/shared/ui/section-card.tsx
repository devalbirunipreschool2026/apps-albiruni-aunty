import type { ReactNode } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

export type SectionCardTone = "default" | "sky" | "butter" | "mint" | "rose";

interface SectionCardProps {
  title?: string;
  tone?: SectionCardTone;
  children: ReactNode;
  style?: ViewStyle;
}

export function SectionCard({
  title,
  tone = "default",
  children,
  style,
}: SectionCardProps) {
  const theme = useAppTheme();

  const backgroundColor =
    tone === "sky"
      ? theme.cardSky
      : tone === "butter"
        ? theme.cardButter
        : tone === "mint"
          ? theme.cardMint
          : tone === "rose"
            ? theme.cardRose
            : theme.card;

  const borderColor =
    tone === "sky"
      ? theme.cardSkyBorder
      : tone === "butter"
        ? theme.cardButterBorder
        : tone === "mint"
          ? theme.cardMintBorder
          : tone === "rose"
            ? theme.cardRoseBorder
            : theme.border;

  return (
    <View
      style={[
        {
          backgroundColor,
          borderColor,
          borderRadius: tone === "default" ? theme.radii.lg : theme.radii.xl,
          borderWidth: theme.borderWidths.hairline,
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      {title ? (
        <Text style={[theme.typography.sectionTitle, { color: theme.text }]}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}
