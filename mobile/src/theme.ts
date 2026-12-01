import { Platform, type ViewStyle } from "react-native";

/**
 * Identidade visual do projeto Vencedores da Ponte Metálica.
 * Ink = preto de marca, Sun = laranja, fundos neutros sem bege.
 * `ink` é a cor de texto principal e se adapta ao tema.
 */
export type TemaModo = "light" | "dark";

export type Cores = {
  ink: string;
  inkMuted: string;
  inkSoft: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  line: string;
  lineStrong: string;
  sun: string;
  sun700: string;
  sunSoft: string;
  brandInk: string;
  onSun: string;
  white: string;
  whiteMuted: string;
  whiteSoft: string;
  success: string;
  successBg: string;
  successLine: string;
  warning: string;
  warningBg: string;
  warningLine: string;
  danger: string;
  dangerBg: string;
  dangerLine: string;
  sky: string;
  skyBg: string;
  skyLine: string;
};

export const lightColors: Cores = {
  ink: "#0A0A0B",
  inkMuted: "rgba(10, 10, 11, 0.68)",
  inkSoft: "rgba(10, 10, 11, 0.62)",
  background: "#F2F2F4",
  surface: "#FFFFFF",
  surfaceMuted: "#E9EAED",
  line: "#DDE0E5",
  lineStrong: "#C7CBD3",
  sun: "#FF6B18",
  sun700: "#A93600",
  sunSoft: "rgba(255, 107, 24, 0.12)",
  brandInk: "#0A0A0B",
  onSun: "#0A0A0B",
  white: "#FFFFFF",
  whiteMuted: "rgba(255, 255, 255, 0.68)",
  whiteSoft: "rgba(255, 255, 255, 0.14)",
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
};

export const darkColors: Cores = {
  ink: "#F5F5F7",
  inkMuted: "rgba(245, 245, 247, 0.68)",
  inkSoft: "rgba(245, 245, 247, 0.50)",
  background: "#0B0B0D",
  surface: "#151518",
  surfaceMuted: "#1E1E22",
  line: "#2B2B31",
  lineStrong: "#3C3C44",
  sun: "#FF6B18",
  sun700: "#FF9A5C",
  sunSoft: "rgba(255, 107, 24, 0.16)",
  brandInk: "#0A0A0B",
  onSun: "#0A0A0B",
  white: "#FFFFFF",
  whiteMuted: "rgba(255, 255, 255, 0.68)",
  whiteSoft: "rgba(255, 255, 255, 0.14)",
  success: "#8FE3B0",
  successBg: "rgba(28, 107, 69, 0.22)",
  successLine: "rgba(143, 227, 176, 0.32)",
  warning: "#FFD27A",
  warningBg: "rgba(138, 90, 0, 0.24)",
  warningLine: "rgba(255, 210, 122, 0.35)",
  danger: "#FF9F94",
  dangerBg: "rgba(169, 41, 29, 0.28)",
  dangerLine: "rgba(255, 159, 148, 0.35)",
  sky: "#9BD0F0",
  skyBg: "rgba(31, 95, 139, 0.28)",
  skyLine: "rgba(155, 208, 240, 0.35)",
};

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
    boxShadow: "0 1px 2px rgba(10, 10, 11, 0.06)",
  },
  default: {
    shadowColor: lightColors.brandInk,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
}) as ViewStyle;

export const MAX_CONTENT_WIDTH = layout.maxWidth;
