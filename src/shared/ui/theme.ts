import { useColorScheme } from "react-native";
import {
  borderWidths,
  darkPalette,
  elevation,
  fontFamily,
  iconSize,
  lightPalette,
  motion,
  radii,
  spacing,
  touchTarget,
  typography,
  type ColorPalette,
} from "@/shared/ui/tokens";

export interface AppTheme extends ColorPalette {
  spacing: typeof spacing;
  radii: typeof radii;
  borderWidths: typeof borderWidths;
  touchTarget: typeof touchTarget;
  iconSize: typeof iconSize;
  motion: typeof motion;
  fontFamily: typeof fontFamily;
  typography: typeof typography;
  ctaElevation: typeof elevation.ctaLight | typeof elevation.ctaDark;
}

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  const palette = scheme === "dark" ? darkPalette : lightPalette;

  return {
    ...palette,
    spacing,
    radii,
    borderWidths,
    touchTarget,
    iconSize,
    motion,
    fontFamily,
    typography,
    ctaElevation: palette.isDark ? elevation.ctaDark : elevation.ctaLight,
  };
}
