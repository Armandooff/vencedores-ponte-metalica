import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, radius, type Cores } from "@/theme";
import { PressableFoco as Pressable } from "./PressableFoco";

export type BotaoVariante =
  | "primary"
  | "secondary"
  | "dark"
  | "ghost"
  | "success"
  | "dangerGhost";

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: BotaoVariante;
  icon?: ComponentProps<typeof Feather>["name"];
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

function criarVariantes(colors: Cores): Record<
  BotaoVariante,
  { fundo: string; borda: string; texto: string; icone: string }
> {
  return {
    primary: {
      fundo: colors.sun,
      borda: colors.sun,
      texto: colors.onSun,
      icone: colors.onSun,
    },
    secondary: {
      fundo: colors.surface,
      borda: colors.lineStrong,
      texto: colors.ink,
      icone: colors.ink,
    },
    dark: {
      fundo: colors.brandInk,
      borda: colors.brandInk,
      texto: colors.white,
      icone: colors.sun,
    },
    ghost: {
      fundo: "transparent",
      borda: colors.line,
      texto: colors.ink,
      icone: colors.ink,
    },
    success: {
      fundo: colors.successBg,
      borda: colors.successLine,
      texto: colors.success,
      icone: colors.success,
    },
    dangerGhost: {
      fundo: "transparent",
      borda: colors.dangerLine,
      texto: colors.danger,
      icone: colors.danger,
    },
  };
}

export function Botao({
  children,
  onPress,
  variant = "primary",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: Props) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const cores = criarVariantes(colors)[variant];
  const inativo = disabled || loading;
  const rotulo =
    accessibilityLabel ??
    (typeof children === "string" ? children : undefined);

  const conteudo = (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={cores.icone} />
      ) : icon && iconPosition === "left" ? (
        <Feather name={icon} size={16} color={cores.icone} />
      ) : null}
      <Text style={[styles.texto, { color: cores.texto }]}>{children}</Text>
      {!loading && icon && iconPosition === "right" ? (
        <Feather name={icon} size={16} color={cores.icone} />
      ) : null}
    </>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inativo, busy: loading }}
      android_ripple={{ color: "rgba(10,10,11,0.10)" }}
      style={({ pressed }) => [
        styles.botao,
        {
          backgroundColor: cores.fundo,
          borderColor: cores.borda,
          opacity: inativo ? 0.55 : pressed ? 0.82 : 1,
        },
        fullWidth && styles.larguraTotal,
        style,
      ]}
    >
      <View style={styles.conteudo}>{conteudo}</View>
    </Pressable>
  );
}

const criarEstilos = (_colors: Cores) =>
  StyleSheet.create({
    botao: {
      minHeight: 46,
      minWidth: 44,
      borderRadius: radius.md,
      borderWidth: 1,
      paddingHorizontal: 16,
      paddingVertical: 9,
      alignItems: "center",
      justifyContent: "center",
    },
    larguraTotal: {
      width: "100%",
    },
    conteudo: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
    },
    texto: {
      fontFamily: fonts.semibold,
      fontSize: 14,
      letterSpacing: 0,
      textAlign: "center",
    },
  });
