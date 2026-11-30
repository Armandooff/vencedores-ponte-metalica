import { Platform, type TextStyle, type ViewStyle } from "react-native";

/**
 * Identidade visual do projeto Vencedores da Ponte Metálica.
 * Ink = preto profundo, Sun = laranja do pôr do sol, Cream = areia.
 */
export const colors = {
  ink: "#0A0A0B",
  ink800: "#111114",
  ink700: "#1A1A1E",
  inkLine: "rgba(10, 10, 11, 0.10)",
  inkLineStrong: "rgba(10, 10, 11, 0.18)",
  inkMuted: "rgba(10, 10, 11, 0.64)",
  inkSoft: "rgba(10, 10, 11, 0.58)",
  sun: "#FF6B18",
  sun400: "#FF8C42",
  sun700: "#B33D00",
  cream: "#F6F0E6",
  cream50: "#FBF8F2",
  cream100: "#F6F0E6",
  cream200: "#EBE1D1",
  sand: "#D8C6AE",
  white: "#FFFFFF",
  whiteMuted: "rgba(255, 255, 255, 0.62)",
  whiteSoft: "rgba(255, 255, 255, 0.12)",
  success: "#1C6B45",
  successBg: "#E7F4EC",
  successLine: "#B9DFC8",
  warning: "#8A5A00",
  warningBg: "#FFF2D6",
  warningLine: "#F0D49B",
  danger: "#A9291D",
  dangerBg: "#FCEDEA",
  dangerLine: "#F3C5BE",
  sky: "#1F5F8B",
  skyBg: "#E8F2F8",
  skyLine: "#C3DCEA",
} as const;

export const fonts = {
  display: "Anton_400Regular",
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 32,
} as const;

export const layout = {
  maxWidth: 920,
  padding: 20,
} as const;

export const shadowCard: ViewStyle = Platform.select({
  web: {
    boxShadow: "0 22px 48px -32px rgba(10, 10, 11, 0.35)",
  },
  default: {
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
}) as ViewStyle;

export const textStyles: Record<string, TextStyle> = {
  display: {
    fontFamily: fonts.display,
    color: colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    lineHeight: 44,
    fontSize: 40,
  },
  displaySmall: {
    fontFamily: fonts.display,
    color: colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    lineHeight: 30,
    fontSize: 27,
  },
  displayTiny: {
    fontFamily: fonts.display,
    color: colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    lineHeight: 20,
    fontSize: 18,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: "uppercase",
    color: colors.sun700,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
    color: colors.inkMuted,
  },
  bodySmall: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  button: {
    fontFamily: fonts.bold,
    fontSize: 13,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
};

export const MAX_CONTENT_WIDTH = layout.maxWidth;
