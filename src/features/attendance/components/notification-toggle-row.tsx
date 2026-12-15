import { Bell, BellOff } from "lucide-react-native";
import { StyleSheet, Switch, Text, View } from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

interface NotificationToggleRowProps {
  enabled: boolean;
  permissionGranted: boolean;
  toggling: boolean;
  onToggle: (nextValue: boolean) => void;
}

export function NotificationToggleRow({
  enabled,
  permissionGranted,
  toggling,
  onToggle,
}: NotificationToggleRowProps) {
  const theme = useAppTheme();

  const helperText = enabled
    ? "Aktif menerima pengingat absensi, daily report, dan info sekolah."
    : permissionGranted
      ? "Dimatikan oleh Aunty untuk perangkat ini."
      : "Ketuk untuk mengizinkan notifikasi perangkat.";

  return (
    <View
      style={[
        styles.settingCard,
        {
          backgroundColor: theme.muted,
          borderColor: theme.border,
          borderWidth: theme.borderWidths.hairline,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
        },
      ]}
    >
      <View style={[styles.settingTopRow, { gap: theme.spacing.sm }]}>
        <View
          style={[
            styles.iconBadge,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: theme.cardButter,
            },
          ]}
        >
          {enabled ? (
            <Bell size={theme.iconSize.md} color={theme.amberText} />
          ) : (
            <BellOff size={theme.iconSize.md} color={theme.textMuted} />
          )}
        </View>
        <View style={styles.flexOne}>
          <Text style={[theme.typography.cardTitle, { color: theme.text }]}>
            Push Notifikasi
          </Text>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            {helperText}
          </Text>
        </View>
        <Switch
          value={enabled}
          disabled={toggling}
          onValueChange={onToggle}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor={theme.surface}
          accessibilityLabel="Aktifkan atau nonaktifkan push notifikasi"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  settingCard: { width: "100%" },
  settingTopRow: { flexDirection: "row", alignItems: "center" },
  iconBadge: { alignItems: "center", justifyContent: "center" },
  flexOne: { flex: 1 },
});
