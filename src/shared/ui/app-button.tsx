import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "@/shared/ui/theme";

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "gold" | "teal" | "outline" | "danger";
  pill?: boolean;
  elevated?: boolean;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  label,
  onPress,
  variant = "primary",
  pill = false,
  elevated = false,
  icon,
  loading = false,
  disabled = false,
  style,
}: AppButtonProps) {
  const theme = useAppTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const backgroundColor =
    variant === "primary"
      ? theme.primary
      : variant === "gold"
        ? theme.gold
        : variant === "teal"
          ? theme.teal
          : variant === "danger"
            ? theme.redBg
            : theme.surface;

  const textColor =
    variant === "primary"
      ? theme.primaryText
      : variant === "gold"
        ? theme.goldText
        : variant === "teal"
          ? theme.tealText
          : variant === "danger"
            ? theme.redText
            : theme.text;

  const borderColor =
    variant === "outline"
      ? theme.border
      : variant === "danger"
        ? theme.redText
        : backgroundColor;

  const handlePressIn = () => {
    if (isDisabled || reducedMotion) {
      return;
    }
    scale.set(
      withTiming(theme.motion.pressScale, {
        duration: theme.motion.fast,
      })
    );
  };

  const handlePressOut = () => {
    if (reducedMotion) {
      return;
    }
    scale.set(withTiming(1, { duration: theme.motion.fast }));
  };

  const handlePress = () => {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
        () => undefined
      );
    }
    onPress();
  };

  return (
    <Animated.View
      style={[
        animatedStyle,
        elevated && !isDisabled ? theme.ctaElevation : undefined,
        style,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.button,
          {
            minHeight: theme.touchTarget.min,
            borderRadius: pill ? theme.radii.pill : theme.radii.md,
            borderWidth: theme.borderWidths.hairline,
            paddingHorizontal: theme.spacing.lg,
            backgroundColor,
            borderColor,
            opacity: isDisabled
              ? theme.motion.disabledOpacity
              : pressed
                ? theme.motion.pressOpacity
                : 1,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} size="small" />
        ) : (
          <View style={[styles.content, { gap: theme.spacing.xs }]}>
            {icon}
            <Text style={[theme.typography.button, { color: textColor }]}>
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
