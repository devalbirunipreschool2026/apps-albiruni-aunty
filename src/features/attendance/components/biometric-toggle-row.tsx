import { Fingerprint, ShieldCheck } from "lucide-react-native";
import { Linking, StyleSheet, Switch, Text, View } from "react-native";
import type { BiometricCapability } from "@/shared/lib/biometrics";
import { AppButton } from "@/shared/ui/app-button";
import { useAppTheme } from "@/shared/ui/theme";

interface BiometricToggleRowProps {
  enabled: boolean;
  capability: BiometricCapability;
  toggling: boolean;
  onToggle: (nextValue: boolean) => void;
}

export function BiometricToggleRow({
  enabled,
  capability,
  toggling,
  onToggle,
}: BiometricToggleRowProps) {
  const theme = useAppTheme();

  if (!capability.hasHardware) {
    return null;
  }

  const helperText = !capability.isEnrolled
    ? "Tambahkan sidik jari atau Face ID di Pengaturan perangkat untuk mengaktifkan login biometrik."
    : enabled
      ? "Aktif untuk membuka kunci aplikasi dan login cepat secara aman."
      : "Aktifkan untuk mengunci aplikasi dan mempercepat login berikutnya.";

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
          gap: theme.spacing.sm,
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
              backgroundColor: theme.cardSky,
            },
          ]}
        >
          {enabled ? (
            <ShieldCheck size={theme.iconSize.md} color={theme.primary} />
          ) : (
            <Fingerprint size={theme.iconSize.md} color={theme.primary} />
          )}
        </View>
        <View style={styles.flexOne}>
          <Text style={[theme.typography.cardTitle, { color: theme.text }]}>
            Kunci {capability.label}
          </Text>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            {helperText}
          </Text>
        </View>
        {capability.isEnrolled ? (
          <Switch
            value={enabled}
            disabled={toggling}
            onValueChange={onToggle}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={theme.surface}
            accessibilityLabel={`Aktifkan atau nonaktifkan kunci ${capability.label}`}
          />
        ) : null}
      </View>

      {!capability.isEnrolled ? (
        <AppButton
          label="Buka Pengaturan Perangkat"
          variant="outline"
          onPress={() => void Linking.openSettings()}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  settingCard: {
    width: "100%",
  },
  settingTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  flexOne: {
    flex: 1,
  },
});
