export interface ColorPalette {
  isDark: boolean;
  background: string;
  surface: string;
  card: string;
  muted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  gold: string;
  goldText: string;
  teal: string;
  tealText: string;
  skyStart: string;
  skyEnd: string;
  skyText: string;
  cardSky: string;
  cardSkyBorder: string;
  cardButter: string;
  cardButterBorder: string;
  cardMint: string;
  cardMintBorder: string;
  cardRose: string;
  cardRoseBorder: string;
  amberBg: string;
  amberText: string;
  emeraldBg: string;
  emeraldText: string;
  redBg: string;
  redText: string;
  overlay: string;
  brandBadgeBg: string;
}

export const lightPalette: ColorPalette = {
  isDark: false,
  background: "#F8FAFC",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  muted: "#F1F5F9",
  border: "#CBD5E1",
  text: "#0F172A",
  textMuted: "#475569",
  primary: "#1E3A8A",
  primaryText: "#FFFFFF",
  gold: "#FACC15",
  goldText: "#0F172A",
  teal: "#0F766E",
  tealText: "#FFFFFF",
  skyStart: "#BAE6FD",
  skyEnd: "#E0F2FE",
  skyText: "#0F172A",
  cardSky: "#EAF4FF",
  cardSkyBorder: "#BFDBFE",
  cardButter: "#FEF8E7",
  cardButterBorder: "#FDE68A",
  cardMint: "#ECFDF5",
  cardMintBorder: "#A7F3D0",
  cardRose: "#FFF1F2",
  cardRoseBorder: "#FECDD3",
  amberBg: "#FEF3C7",
  amberText: "#78350F",
  emeraldBg: "#DCFCE7",
  emeraldText: "#14532D",
  redBg: "#FEE2E2",
  redText: "#7F1D1D",
  overlay: "rgba(15, 23, 42, 0.6)",
  brandBadgeBg: "#FFFFFF",
};

export const darkPalette: ColorPalette = {
  isDark: true,
  background: "#0B1120",
  surface: "#111827",
  card: "#111827",
  muted: "#1E293B",
  border: "#334155",
  text: "#F8FAFC",
  textMuted: "#CBD5E1",
  primary: "#2563EB",
  primaryText: "#FFFFFF",
  gold: "#EAB308",
  goldText: "#0B1120",
  teal: "#14B8A6",
  tealText: "#042F2E",
  skyStart: "#0F274A",
  skyEnd: "#0B1120",
  skyText: "#F8FAFC",
  cardSky: "#13233A",
  cardSkyBorder: "#1E3A5F",
  cardButter: "#29210B",
  cardButterBorder: "#5C4813",
  cardMint: "#0B2922",
  cardMintBorder: "#115E59",
  cardRose: "#2D1319",
  cardRoseBorder: "#7F1D1D",
  amberBg: "#451A03",
  amberText: "#FDE68A",
  emeraldBg: "#052E16",
  emeraldText: "#86EFAC",
  redBg: "#450A0A",
  redText: "#FCA5A5",
  overlay: "rgba(2, 6, 23, 0.78)",
  brandBadgeBg: "#FFFFFF",
};
