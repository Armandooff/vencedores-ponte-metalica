import { StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/theme";

export type TomBadge =
  | "neutral"
  | "sun"
  | "dark"
  | "success"
  | "warning"
  | "danger"
  | "sky";

const TONS: Record<
  TomBadge,
  { fundo: string; borda: string; texto: string; ponto: string }
> = {
  neutral: {
    fundo: colors.cream50,
    borda: colors.inkLine,
    texto: colors.inkMuted,
    ponto: colors.inkSoft,
  },
  sun: {
    fundo: colors.sun,
    borda: colors.sun,
    texto: colors.ink,
    ponto: colors.ink,
  },
  dark: {
    fundo: colors.ink,
    borda: colors.ink,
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
  const cores = TONS[tone];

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

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  ponto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  texto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
});
