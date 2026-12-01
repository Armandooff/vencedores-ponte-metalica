import { StyleSheet, Text, View } from "react-native";

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, radius, type Cores } from "@/theme";

export type TomBadge =
  | "neutral"
  | "sun"
  | "dark"
  | "success"
  | "warning"
  | "danger"
  | "sky";

function criarTons(colors: Cores): Record<
  TomBadge,
  { fundo: string; borda: string; texto: string; ponto: string }
> {
  return {
    neutral: {
      fundo: colors.surfaceMuted,
      borda: colors.line,
      texto: colors.inkMuted,
      ponto: colors.inkSoft,
    },
    sun: {
      fundo: colors.sun,
      borda: colors.sun,
      texto: colors.onSun,
      ponto: colors.onSun,
    },
    dark: {
      fundo: colors.brandInk,
      borda: colors.brandInk,
      texto: colors.sun,
      ponto: colors.sun,
    },
    success: {
      fundo: colors.successBg,
      borda: colors.successLine,
      texto: colors.success,
      ponto: colors.success,
    },
    warning: {
      fundo: colors.warningBg,
      borda: colors.warningLine,
      texto: colors.warning,
      ponto: colors.warning,
    },
    danger: {
      fundo: colors.dangerBg,
      borda: colors.dangerLine,
      texto: colors.danger,
      ponto: colors.danger,
    },
    sky: {
      fundo: colors.skyBg,
      borda: colors.skyLine,
      texto: colors.sky,
      ponto: colors.sky,
    },
  };
}

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  style,
}: {
  children: React.ReactNode;
  tone?: TomBadge;
  dot?: boolean;
  style?: React.ComponentProps<typeof View>["style"];
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const cores = criarTons(colors)[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cores.fundo, borderColor: cores.borda },
        style,
      ]}
    >
      {dot ? (
        <View style={[styles.ponto, { backgroundColor: cores.ponto }]} />
      ) : null}
      <Text style={[styles.texto, { color: cores.texto }]}>{children}</Text>
    </View>
  );
}

export function tomDoStatus(status: "aprovado" | "pendente" | "reprovado") {
  if (status === "aprovado") return "success" as const;
  if (status === "reprovado") return "danger" as const;
  return "warning" as const;
}

export function tomDaCategoriaNoticia(categoria: string): TomBadge {
  switch (categoria) {
    case "Competição":
      return "sun";
    case "Treino":
      return "sky";
    case "Aviso":
      return "warning";
    case "Comunidade":
      return "success";
    default:
      return "neutral";
  }
}

const criarEstilos = (_colors: Cores) =>
  StyleSheet.create({
    badge: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      borderRadius: radius.pill,
      borderWidth: 1,
      paddingHorizontal: 7,
      paddingVertical: 3,
    },
    ponto: {
      width: 5,
      height: 5,
      borderRadius: 3,
    },
    texto: {
      fontFamily: fonts.semibold,
      fontSize: 10.5,
      lineHeight: 14,
      letterSpacing: 0.1,
    },
  });
