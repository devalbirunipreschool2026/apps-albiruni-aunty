import { Compass, X } from "lucide-react-native";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Mask, Rect } from "react-native-svg";
import { AppButton } from "@/shared/ui/app-button";
import { useAppTheme } from "@/shared/ui/theme";
import { useProductTour } from "@/shared/ui/tour/tour-context";

export function ProductTourOverlay() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const {
    isOpen,
    steps,
    currentIndex,
    highlightRect,
    nextStep,
    prevStep,
    stopTour,
  } = useProductTour();

  if (!isOpen || steps.length === 0) {
    return null;
  }

  const activeStep = steps[currentIndex];
  if (!activeStep) {
    return null;
  }

  const pad = theme.spacing.xs;
  const spotX = highlightRect ? Math.max(0, highlightRect.x - pad) : 0;
  const spotY = highlightRect ? Math.max(0, highlightRect.y - pad) : 0;
  const spotW = highlightRect ? highlightRect.width + pad * 2 : 0;
  const spotH = highlightRect ? highlightRect.height + pad * 2 : 0;

  const isBottomHalf = highlightRect
    ? highlightRect.y + highlightRect.height / 2 > height * 0.52
    : false;
  const placeAbove =
    activeStep.placement === "top" ||
    (activeStep.placement !== "bottom" && isBottomHalf);

  const horizontalMargin = Math.max(theme.spacing.lg, insets.left);
  const topPosition = highlightRect
    ? placeAbove
      ? Math.max(insets.top + theme.spacing.md, spotY - 220)
      : Math.min(height - insets.bottom - 240, spotY + spotH + theme.spacing.md)
    : Math.max(insets.top + theme.spacing.xxl, height * 0.32);

  const isLastStep = currentIndex >= steps.length - 1;

  return (
    <Modal
      visible={isOpen}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={() => void stopTour()}
    >
      <View style={styles.root}>
        <Svg
          width={width}
          height={height}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Defs>
            <Mask id="albiruni-tour-mask">
              <Rect x={0} y={0} width={width} height={height} fill="white" />
              {highlightRect ? (
                <Rect
                  x={spotX}
                  y={spotY}
                  width={spotW}
                  height={spotH}
                  rx={theme.radii.lg}
                  ry={theme.radii.lg}
                  fill="black"
                />
              ) : null}
            </Mask>
          </Defs>
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="rgba(15, 23, 42, 0.72)"
            mask="url(#albiruni-tour-mask)"
          />
          {highlightRect ? (
            <Rect
              x={spotX}
              y={spotY}
              width={spotW}
              height={spotH}
              rx={theme.radii.lg}
              ry={theme.radii.lg}
              fill="transparent"
              stroke={theme.gold}
              strokeWidth={theme.borderWidths.focus}
            />
          ) : null}
        </Svg>

        <View
          style={[
            styles.tooltipCard,
            {
              top: topPosition,
              left: horizontalMargin,
              right: Math.max(theme.spacing.lg, insets.right),
              backgroundColor: theme.card,
              borderColor: theme.cardSkyBorder,
              borderWidth: theme.borderWidths.hairline,
              borderRadius: theme.radii.xl,
              padding: theme.spacing.lg,
              gap: theme.spacing.md,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <View
              style={[
                styles.stepBadge,
                {
                  backgroundColor: theme.cardSky,
                  borderRadius: theme.radii.pill,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.xxs,
                  gap: theme.spacing.xs,
                },
              ]}
            >
              <Compass size={theme.iconSize.xs} color={theme.primary} />
              <Text style={[theme.typography.caption, { color: theme.primary }]}>
                Panduan {currentIndex + 1} / {steps.length}
              </Text>
            </View>

            <Pressable
              onPress={() => void stopTour()}
              hitSlop={theme.touchTarget.hitSlop}
              accessibilityRole="button"
              accessibilityLabel="Tutup panduan layar"
              style={[
                styles.closeButton,
                {
                  minWidth: theme.touchTarget.min,
                  minHeight: theme.touchTarget.min,
                },
              ]}
            >
              <X size={theme.iconSize.sm} color={theme.textMuted} />
            </Pressable>
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <Text style={[theme.typography.sectionTitle, { color: theme.text }]}>
              {activeStep.title}
            </Text>
            <Text style={[theme.typography.body, { color: theme.textMuted }]}>
              {activeStep.description}
            </Text>
          </View>

          <View style={[styles.actionsRow, { gap: theme.spacing.sm }]}>
            {currentIndex > 0 ? (
              <AppButton
                label="Kembali"
                variant="outline"
                onPress={() => void prevStep()}
                style={styles.flexOne}
              />
            ) : (
              <AppButton
                label="Lewati"
                variant="outline"
                onPress={() => void stopTour()}
                style={styles.flexOne}
              />
            )}
            <AppButton
              label={isLastStep ? "Selesai" : "Lanjut"}
              variant="gold"
              onPress={() => void nextStep()}
              style={styles.flexOne}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tooltipCard: {
    position: "absolute",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeButton: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  actionsRow: {
    flexDirection: "row",
  },
  flexOne: {
    flex: 1,
  },
});
