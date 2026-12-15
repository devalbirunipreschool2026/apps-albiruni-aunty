import { useWindowDimensions } from "react-native";
import { layoutBounds, spacing } from "@/shared/ui/tokens";

export type ScreenBreakpoint = "compact" | "medium" | "expanded";

export interface ResponsiveLayout {
  width: number;
  height: number;
  breakpoint: ScreenBreakpoint;
  isCompact: boolean;
  isExpanded: boolean;
  contentMaxWidth: number;
  gutter: number;
  skyHeaderHeight: number;
  cloudWaveHeight: number;
  authMascotHeight: number;
  authMascotWidth: number;
  heroPeekWidth: number;
  heroPeekHeight: number;
  loginSceneHeight: number;
  cardIllustrationSize: number;
  gridColumns: 1 | 2;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();

  const breakpoint: ScreenBreakpoint =
    width < layoutBounds.compactMaxWidth
      ? "compact"
      : width < layoutBounds.mediumMaxWidth
        ? "medium"
        : "expanded";

  const isCompact = breakpoint === "compact";
  const isExpanded = breakpoint === "expanded";
  const gutter = isCompact ? spacing.md : isExpanded ? spacing.xxl : spacing.lg;

  const skyHeaderHeight = Math.round(
    clampNumber(
      width * layoutBounds.skyHeaderRatio,
      layoutBounds.skyHeaderMinHeight,
      layoutBounds.skyHeaderMaxHeight
    )
  );

  const authMascotHeight = Math.round(
    clampNumber(
      width * layoutBounds.authMascotRatio,
      layoutBounds.authMascotMinHeight,
      layoutBounds.authMascotMaxHeight
    )
  );
  const authMascotWidth = Math.round(
    authMascotHeight * layoutBounds.authMascotAspect
  );

  const heroPeekWidth = isCompact
    ? layoutBounds.heroPeekWidthCompact
    : isExpanded
      ? layoutBounds.heroPeekWidthExpanded
      : layoutBounds.heroPeekWidthRegular;
  const heroPeekHeight = Math.round(
    heroPeekWidth * layoutBounds.heroPeekAspect
  );

  const loginSceneHeight = Math.round(
    clampNumber(
      width * layoutBounds.loginSceneRatio,
      layoutBounds.loginSceneMinHeight,
      layoutBounds.loginSceneMaxHeight
    )
  );

  const cardIllustrationSize = isCompact
    ? layoutBounds.cardIllustrationCompact
    : isExpanded
      ? layoutBounds.cardIllustrationExpanded
      : layoutBounds.cardIllustrationRegular;

  return {
    width,
    height,
    breakpoint,
    isCompact,
    isExpanded,
    contentMaxWidth: layoutBounds.contentMaxWidth,
    gutter,
    skyHeaderHeight,
    cloudWaveHeight: layoutBounds.cloudWaveHeight,
    authMascotHeight,
    authMascotWidth,
    heroPeekWidth,
    heroPeekHeight,
    loginSceneHeight,
    cardIllustrationSize,
    gridColumns: isExpanded ? 2 : 1,
  };
}
