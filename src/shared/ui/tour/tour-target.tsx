import {
  useCallback,
  useEffect,
  useRef,
  type ComponentRef,
  type ReactNode,
} from "react";
import { Dimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useScreenScrollContext } from "@/shared/ui/screen-scroll-context";
import { useAppTheme } from "@/shared/ui/theme";
import { useProductTour } from "@/shared/ui/tour/tour-context";
import type { TourRect } from "@/shared/ui/tour/tour-types";

interface TourTargetProps {
  screenKey: string;
  stepId: string;
  fill?: boolean;
  children: ReactNode;
}

export function TourTarget({
  screenKey,
  stepId,
  fill = false,
  children,
}: TourTargetProps) {
  const theme = useAppTheme();
  const reducedMotion = useReducedMotion();
  const viewRef = useRef<ComponentRef<typeof View>>(null);
  const scrollCtx = useScreenScrollContext();
  const { activeTargetKey, registerTarget } = useProductTour();

  const isFocused = activeTargetKey === `${screenKey}:${stepId}`;
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      scale.set(1);
      return;
    }
    scale.set(
      isFocused
        ? withSpring(1.03, { damping: 14, stiffness: 220 })
        : withTiming(1, { duration: theme.motion.fast })
    );
  }, [isFocused, reducedMotion, scale, theme.motion.fast]);

  const measureRect = useCallback((): Promise<TourRect | null> => {
    return new Promise((resolve) => {
      const node = viewRef.current;
      if (!node) {
        resolve(null);
        return;
      }
      requestAnimationFrame(() => {
        node.measureInWindow((x, y, width, height) => {
          if (width <= 0 || height <= 0) {
            resolve(null);
            return;
          }
          resolve({ x, y, width, height });
        });
      });
    });
  }, []);

  const scrollIntoView = useCallback(async () => {
    if (!scrollCtx) {
      return;
    }
    const rect = await measureRect();
    if (!rect) {
      return;
    }
    const windowHeight = Dimensions.get("window").height;
    const desiredCenter = windowHeight * 0.4;
    const currentCenter = rect.y + rect.height / 2;
    const outOfView =
      rect.y < 110 || rect.y + rect.height > windowHeight - 200;

    if (!outOfView) {
      return;
    }
    const nextY = Math.max(
      0,
      scrollCtx.getScrollY() + (currentCenter - desiredCenter)
    );
    scrollCtx.scrollToY(nextY);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 280);
    });
  }, [measureRect, scrollCtx]);

  useEffect(() => {
    return registerTarget(screenKey, stepId, {
      measure: measureRect,
      scrollIntoView,
    });
  }, [measureRect, registerTarget, screenKey, scrollIntoView, stepId]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View
      style={[
        fill ? styles.fill : null,
        animatedStyle,
        isFocused
          ? {
              borderRadius: theme.radii.lg,
              borderWidth: theme.borderWidths.focus,
              borderColor: theme.gold,
            }
          : null,
      ]}
    >
      <View
        ref={viewRef}
        collapsable={false}
        style={fill ? styles.fill : null}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = {
  fill: {
    flex: 1,
  },
} as const;
