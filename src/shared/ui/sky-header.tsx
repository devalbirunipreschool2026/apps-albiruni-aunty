import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { useAppTheme } from "@/shared/ui/theme";
import { layoutBounds } from "@/shared/ui/tokens";

interface SkyHeaderProps {
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
}

export function SkyHeader({
  leftSlot,
  rightSlot,
  children,
  compact = false,
}: SkyHeaderProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const minHeight = compact
    ? Math.round(layout.skyHeaderHeight * layoutBounds.compactHeaderScale)
    : layout.skyHeaderHeight;
  const waveHeight = layout.cloudWaveHeight;
  const w = Math.max(layout.width, layoutBounds.minViewportWidth);

  const backCloudPath = [
    `M 0 ${waveHeight}`,
    `C ${w * 0.09} ${waveHeight * 0.1}, ${w * 0.18} ${waveHeight * 0.15}, ${w * 0.27} ${waveHeight * 0.45}`,
    `C ${w * 0.36} ${waveHeight * 0.04}, ${w * 0.52} ${waveHeight * 0.02}, ${w * 0.62} ${waveHeight * 0.42}`,
    `C ${w * 0.72} ${waveHeight * 0.08}, ${w * 0.88} ${waveHeight * 0.06}, ${w} ${waveHeight * 0.38}`,
    `L ${w} ${waveHeight}`,
    "Z",
  ].join(" ");

  const frontCloudPath = [
    `M 0 ${waveHeight}`,
    `C ${w * 0.06} ${waveHeight * 0.35}, ${w * 0.16} ${waveHeight * 0.28}, ${w * 0.24} ${waveHeight * 0.65}`,
    `C ${w * 0.34} ${waveHeight * 0.2}, ${w * 0.48} ${waveHeight * 0.24}, ${w * 0.56} ${waveHeight * 0.6}`,
    `C ${w * 0.67} ${waveHeight * 0.18}, ${w * 0.82} ${waveHeight * 0.22}, ${w * 0.91} ${waveHeight * 0.6}`,
    `C ${w * 0.95} ${waveHeight * 0.45}, ${w * 0.98} ${waveHeight * 0.48}, ${w} ${waveHeight * 0.62}`,
    `L ${w} ${waveHeight}`,
    "Z",
  ].join(" ");

  return (
    <LinearGradient
      colors={[theme.skyStart, theme.skyEnd]}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.65, y: 1 }}
      style={[styles.gradient, { minHeight }]}
    >
      <SafeAreaView edges={["top", "left", "right"]}>
        <View
          style={[
            styles.inner,
            {
              paddingHorizontal: layout.gutter,
              paddingTop: theme.spacing.sm,
              maxWidth: layout.contentMaxWidth,
              gap: theme.spacing.sm,
            },
          ]}
        >
          {leftSlot || rightSlot ? (
            <View style={[styles.topBar, { gap: theme.spacing.xs }]}>
              <View style={styles.leftSlot}>{leftSlot}</View>
              <View style={styles.rightSlot}>{rightSlot}</View>
            </View>
          ) : null}
          {children}
        </View>
      </SafeAreaView>

      <Svg
        width={w}
        height={waveHeight}
        viewBox={`0 0 ${w} ${waveHeight}`}
        style={styles.wave}
      >
        <Path
          d={backCloudPath}
          fill={theme.background}
          fillOpacity={layoutBounds.cloudBackOpacity}
        />
        <Path d={frontCloudPath} fill={theme.background} />
      </Svg>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    width: "100%",
    justifyContent: "space-between",
  },
  inner: {
    width: "100%",
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftSlot: {
    flex: 1,
    justifyContent: "center",
  },
  rightSlot: {
    flexShrink: 0,
    justifyContent: "center",
  },
  wave: {
    display: "flex",
  },
});
