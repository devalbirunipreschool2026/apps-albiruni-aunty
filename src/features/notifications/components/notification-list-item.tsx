import { Bell, BellDot } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { UserNotificationItem } from "@/shared/api/types";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface NotificationListItemProps {
  item: UserNotificationItem;
  onPress: () => void;
}

export function NotificationListItem({
  item,
  onPress,
}: NotificationListItemProps) {
  const theme = useAppTheme();
  const unread = !item.is_read;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? "Belum dibaca: " : ""}${item.title}`}
      style={({ pressed }) => [
        styles.card,
        {
          minHeight: theme.touchTarget.min,
          borderRadius: theme.radii.lg,
          borderWidth: theme.borderWidths.hairline,
          borderColor: unread ? theme.cardSkyBorder : theme.border,
          backgroundColor: unread ? theme.cardSky : theme.card,
          padding: theme.spacing.lg,
          gap: theme.spacing.sm,
          opacity: pressed ? theme.motion.pressOpacity : 1,
        },
      ]}
    >
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        <View
          style={[
            styles.iconCircle,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: unread ? theme.primary : theme.muted,
            },
          ]}
        >
          {unread ? (
            <BellDot size={theme.iconSize.sm} color={theme.primaryText} />
          ) : (
            <Bell size={theme.iconSize.sm} color={theme.textMuted} />
          )}
        </View>

        <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
          <View style={[styles.headerRow, { gap: theme.spacing.xs }]}>
            <Text
              style={[
                theme.typography.cardTitle,
                styles.flexOne,
                { color: theme.text },
              ]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            {unread ? <StatusPill label="Baru" tone="amber" /> : null}
          </View>
          <Text style={[theme.typography.body, { color: theme.textMuted }]}>
            {item.body}
          </Text>
          <Text
            style={[
              theme.typography.caption,
              theme.typography.tabular,
              { color: theme.textMuted },
            ]}
          >
            {item.created_at}
          </Text>
        </View>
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
    alignItems: "flex-start",
  },
  iconCircle: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  flexOne: {
    flex: 1,
  },
});
