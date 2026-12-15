import {
  borderWidths,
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
  ctaElevation: typeof elevation.ctaLight;
}

const lightThemeValue: AppTheme = {
  ...lightPalette,
  spacing,
  radii,
  borderWidths,
  touchTarget,
  iconSize,
  motion,
  fontFamily,
  typography,
  ctaElevation: elevation.ctaLight,
};

export function useAppTheme(): AppTheme {
  return lightThemeValue;
}
