export { darkPalette, lightPalette, type ColorPalette } from "@/shared/ui/palette";

export const spacing = {
  xxs: 4,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  sectionGap: 14,
  scrollBottom: 36,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const borderWidths = {
  hairline: 1,
  focus: 1.5,
} as const;

export const touchTarget = {
  min: 48,
  input: 52,
  compactChip: 48,
  tabBar: 64,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export const iconSize = {
  xs: 16,
  sm: 18,
  md: 22,
  lg: 26,
  brandMark: 36,
  emptyState: 120,
  brandLogoWidth: 164,
  brandLogoHeight: 68,
} as const;

export const elevation = {
  ctaLight: {
    shadowColor: "#1E3A8A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaDark: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

export const motion = {
  fast: 150,
  normal: 220,
  slow: 320,
  pressScale: 0.97,
  pressOpacity: 0.86,
  disabledOpacity: 0.55,
} as const;

export const fontFamily = {
  displayMedium: "Fredoka_500Medium",
  displaySemiBold: "Fredoka_600SemiBold",
  sansRegular: "PlusJakartaSans_400Regular",
  sansMedium: "PlusJakartaSans_500Medium",
  sansSemiBold: "PlusJakartaSans_600SemiBold",
  sansBold: "PlusJakartaSans_700Bold",
} as const;

export const typography = {
  eyebrow: {
    fontFamily: fontFamily.sansBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 26,
    lineHeight: 32,
  },
  screenTitle: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
  },
  sectionTitle: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  cardTitle: {
    fontFamily: fontFamily.displayMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    fontFamily: fontFamily.sansRegular,
    fontSize: 14,
    lineHeight: 21,
  },
  bodyStrong: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: 14,
    lineHeight: 21,
  },
  label: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  button: {
    fontFamily: fontFamily.sansBold,
    fontSize: 15,
    lineHeight: 20,
  },
  statValue: {
    fontFamily: fontFamily.sansBold,
    fontSize: 22,
    lineHeight: 28,
    fontVariant: ["tabular-nums"] as ("tabular-nums")[],
  },
  tabular: {
    fontVariant: ["tabular-nums"] as ("tabular-nums")[],
  },
} as const;

export const layoutBounds = {
  minViewportWidth: 320,
  compactMaxWidth: 360,
  mediumMaxWidth: 600,
  contentMaxWidth: 680,
  skyHeaderMinHeight: 112,
  skyHeaderMaxHeight: 152,
  skyHeaderRatio: 0.28,
  compactHeaderScale: 0.72,
  cloudWaveHeight: 36,
  cloudBackOpacity: 0.48,
  authMascotMinHeight: 118,
  authMascotMaxHeight: 156,
  authMascotRatio: 0.34,
  authMascotAspect: 1.5,
  heroPeekWidthCompact: 84,
  heroPeekWidthRegular: 102,
  heroPeekWidthExpanded: 120,
  heroPeekAspect: 1.86,
  loginSceneMinHeight: 132,
  loginSceneMaxHeight: 184,
  loginSceneRatio: 0.4,
  cardIllustrationCompact: 88,
  cardIllustrationRegular: 104,
  cardIllustrationExpanded: 120,
  reportPhotoHeight: 210,
  lessonPlanPhotoHeight: 180,
  progressTrackHeight: 8,
} as const;
