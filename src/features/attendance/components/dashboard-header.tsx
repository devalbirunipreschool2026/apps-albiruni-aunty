import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { SkyHeader } from "@/shared/ui/sky-header";
import { useAppTheme } from "@/shared/ui/theme";
import { TourTarget } from "@/shared/ui/tour/tour-target";

const brandMarkSource = require("../../../../assets/images/albiruni/icon-96.png");

export function DashboardHeader() {
  const theme = useAppTheme();

  return (
    <SkyHeader
      compact
      leftSlot={
        <View style={[styles.brandCluster, { gap: theme.spacing.sm }]}>
          <View
            style={[
              styles.centerBox,
              {
                width: theme.iconSize.brandMark,
                height: theme.iconSize.brandMark,
                borderRadius: theme.radii.md,
                backgroundColor: theme.brandBadgeBg,
                borderColor: theme.cardSkyBorder,
                borderWidth: theme.borderWidths.hairline,
              },
            ]}
          >
            <Image
              source={brandMarkSource}
              style={{
                width: theme.iconSize.lg,
                height: theme.iconSize.lg,
              }}
              contentFit="contain"
              accessibilityLabel="Logo Al-Biruni"
            />
          </View>
          <View>
            <Text style={[theme.typography.cardTitle, { color: theme.skyText }]}>
              Al-Biruni
            </Text>
            <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
              Aunty Workspace
            </Text>
          </View>
        </View>
      }
      rightSlot={
        <TourTarget screenKey="dashboard" stepId="header-actions">
          <HeaderIconActions />
        </TourTarget>
      }
    />
  );
}

const styles = StyleSheet.create({
  brandCluster: { flexDirection: "row", alignItems: "center" },
  centerBox: { alignItems: "center", justifyContent: "center" },
});
