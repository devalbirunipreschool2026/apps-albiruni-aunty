import { AlertCircle, FolderOpen } from "lucide-react-native";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/shared/ui/app-button";
import { useAppTheme } from "@/shared/ui/theme";

interface StateCardProps {
  variant: "loading" | "empty" | "error";
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateCard({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateCardProps) {
  const theme = useAppTheme();
  const isError = variant === "error";

  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: theme.radii.xl,
          borderWidth: theme.borderWidths.hairline,
          padding: theme.spacing.xl,
          gap: theme.spacing.sm,
          backgroundColor: isError ? theme.redBg : theme.card,
          borderColor: isError ? theme.redText : theme.border,
        },
      ]}
    >
      {variant === "loading" ? (
        <ActivityIndicator
          size="small"
          color={theme.primary}
          style={{ marginBottom: theme.spacing.xxs }}
        />
      ) : variant === "empty" ? (
        <View
          style={[
            styles.emptyIconBadge,
            {
              width: theme.touchTarget.tabBar,
              height: theme.touchTarget.tabBar,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.cardSky,
              borderColor: theme.cardSkyBorder,
              borderWidth: theme.borderWidths.hairline,
              marginBottom: theme.spacing.xxs,
            },
          ]}
        >
          <FolderOpen size={theme.iconSize.lg} color={theme.primary} />
        </View>
      ) : (
        <AlertCircle size={theme.iconSize.lg} color={theme.redText} />
      )}

      <Text
        style={[
          theme.typography.sectionTitle,
          styles.centeredText,
          { color: isError ? theme.redText : theme.text },
        ]}
      >
        {title}
      </Text>

      {description ? (
        <Text
          style={[
            theme.typography.body,
            styles.centeredText,
            { color: isError ? theme.redText : theme.textMuted },
          ]}
        >
          {description}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.xs }}>
          <AppButton
            label={actionLabel}
            onPress={onAction}
            pill
            variant={isError ? "danger" : "outline"}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
  },
  emptyIconBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  centeredText: {
    textAlign: "center",
  },
});
