import { Fingerprint } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/shared/ui/app-button";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface BiometricOptInCardProps {
  label: string;
  enabling: boolean;
  onEnable: () => void;
  onDismiss: () => void;
}

export function BiometricOptInCard({
  label,
  enabling,
  onEnable,
  onDismiss,
}: BiometricOptInCardProps) {
  const theme = useAppTheme();

  return (
    <SectionCard tone="mint">
      <View style={[styles.row, { gap: theme.spacing.md }]}>
        <View
          style={[
            styles.badge,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: theme.emeraldBg,
            },
          ]}
        >
          <Fingerprint size={theme.iconSize.md} color={theme.emeraldText} />
        </View>
        <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
          <Text style={[theme.typography.cardTitle, { color: theme.text }]}>
            Aktifkan Kunci {label}
          </Text>
          <Text style={[theme.typography.body, { color: theme.textMuted }]}>
            Buka aplikasi lebih cepat saat kembali dari latar belakang.
          </Text>
        </View>
      </View>
      <View style={[styles.actions, { gap: theme.spacing.sm }]}>
        <AppButton
          label="Aktifkan"
          variant="teal"
          pill
          loading={enabling}
          onPress={onEnable}
          style={styles.flexOne}
        />
        <AppButton
          label="Nanti"
          variant="outline"
          pill
          disabled={enabling}
          onPress={onDismiss}
          style={styles.flexOne}
        />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    alignItems: "center",
    justifyContent: "center",
  },
  actions: {
    flexDirection: "row",
  },
  flexOne: {
    flex: 1,
  },
});
