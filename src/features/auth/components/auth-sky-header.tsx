import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SkyHeader } from "@/shared/ui/sky-header";
import { useAppTheme } from "@/shared/ui/theme";

interface AuthSkyHeaderProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  rightSlot?: ReactNode;
}

export function AuthSkyHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: AuthSkyHeaderProps) {
  const theme = useAppTheme();

  return (
    <SkyHeader
      compact
      leftSlot={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          hitSlop={theme.touchTarget.hitSlop}
          onPress={onBack}
          style={[
            styles.backButton,
            {
              minWidth: theme.touchTarget.min,
              minHeight: theme.touchTarget.min,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: theme.borderWidths.hairline,
            },
          ]}
        >
          <ArrowLeft size={theme.iconSize.sm} color={theme.text} />
        </Pressable>
      }
      rightSlot={rightSlot}
    >
      <View style={{ gap: theme.spacing.xxs, paddingBottom: theme.spacing.xs }}>
        <Text style={[theme.typography.screenTitle, { color: theme.skyText }]}>
          {title}
        </Text>
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          {subtitle}
        </Text>
      </View>
    </SkyHeader>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
