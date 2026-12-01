import { Platform, type TextStyle, type ViewStyle } from "react-native";

/**
 * Identidade visual do projeto Vencedores da Ponte Metálica.
 * Ink = preto profundo, Sun = laranja do pôr do sol, Background = cinza muito claro, Surface = branco.
 */
export const colors = {
  ink: "#0A0A0B",
  ink800: "#111114",
  ink700: "#1A1A1E",
  inkLine: "#E4E6EA",
  inkLineStrong: "#CDD1D8",
  inkMuted: "rgba(10, 10, 11, 0.64)",
  inkSoft: "rgba(10, 10, 11, 0.58)",
  sun: "#FF6B18",
  sun400: "#FF8C42",
  sun700: "#B33D00",
  background: "#F7F7F8",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F2F4",
  line: "#E4E6EA",
  lineStrong: "#CDD1D8",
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
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 10,
  lg: 14,
  xl: 16,
  xxl: 20,
  section: 24,
} as const;

export const layout = {
  maxWidth: 780,
  padding: 14,
} as const;

export const shadowCard: ViewStyle = Platform.select({
  web: {
    boxShadow: "0 1px 2px rgba(10, 10, 11, 0.04)",
  },
  default: {
    shadowColor: colors.ink,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
}) as ViewStyle;

export const textStyles: Record<string, TextStyle> = {
  display: {
    fontFamily: fonts.semibold,
    color: colors.ink,
    letterSpacing: -0.3,
    lineHeight: 28,
    fontSize: 22,
  },
  displaySmall: {
    fontFamily: fonts.semibold,
    color: colors.ink,
    letterSpacing: -0.2,
    lineHeight: 24,
    fontSize: 18,
  },
  displayTiny: {
    fontFamily: fonts.semibold,
    color: colors.ink,
    letterSpacing: -0.1,
    lineHeight: 20,
    fontSize: 15,
  },
  kicker: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.2,
    color: colors.inkMuted,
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
    fontFamily: fonts.semibold,
    fontSize: 14,
    letterSpacing: 0,
  },
};

export const MAX_CONTENT_WIDTH = layout.maxWidth;
