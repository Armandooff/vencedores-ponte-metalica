import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, radius, type Cores } from "@/theme";
import { Botao } from "./Botao";
import { Card } from "./Card";
import { Logo } from "./Logo";

export function LoadingState({
  mensagem = "Carregando...",
  compacto = false,
}: {
  mensagem?: string;
  compacto?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View
      style={[styles.centro, compacto && styles.centroCompacto]}
      accessibilityRole="progressbar"
      accessibilityLabel={mensagem}
    >
      <ActivityIndicator size="small" color={colors.sun700} />
      <Text style={styles.carregando}>{mensagem}</Text>
    </View>
  );
}

export function ErrorState({
  titulo = "Não foi possível carregar",
  mensagem,
  onRetry,
}: {
  titulo?: string;
  mensagem: string;
  onRetry?: () => void;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <Card style={styles.estadoCard}>
      <View style={styles.iconeErro}>
        <Feather name="alert-triangle" size={22} color={colors.danger} />
      </View>
      <Text style={styles.estadoTitulo}>{titulo}</Text>
      <Text style={styles.estadoTexto}>{mensagem}</Text>
      {onRetry ? (
        <Botao
          variant="secondary"
          icon="refresh-cw"
          onPress={onRetry}
          style={styles.estadoBotao}
          accessibilityLabel="Tentar carregar novamente"
        >
          Tentar novamente
        </Botao>
      ) : null}
    </Card>
  );
}

export function EmptyState({
  icone = "inbox",
  titulo,
  mensagem,
  acaoLabel,
  onAcao,
}: {
  icone?: ComponentProps<typeof Feather>["name"];
  titulo: string;
  mensagem: string;
  acaoLabel?: string;
  onAcao?: () => void;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <Card style={styles.estadoCard}>
      <View style={styles.iconeVazio}>
        <Feather name={icone} size={26} color={colors.sun700} />
      </View>
      <Text style={styles.estadoTitulo}>{titulo}</Text>
      <Text style={styles.estadoTexto}>{mensagem}</Text>
      {acaoLabel && onAcao ? (
        <Botao
          variant="secondary"
          icon="arrow-right"
          iconPosition="right"
          onPress={onAcao}
          style={styles.estadoBotao}
        >
          {acaoLabel}
        </Botao>
      ) : null}
    </Card>
  );
}

export function AvisoInline({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "error";
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const cores =
    tone === "success"
      ? {
          fundo: colors.successBg,
          borda: colors.successLine,
          texto: colors.success,
          icone: "check-circle" as const,
        }
      : tone === "error"
        ? {
            fundo: colors.dangerBg,
            borda: colors.dangerLine,
            texto: colors.danger,
            icone: "alert-circle" as const,
          }
        : {
            fundo: colors.surfaceMuted,
            borda: colors.line,
            texto: colors.inkMuted,
            icone: "info" as const,
          };

  return (
    <View
      style={[
        styles.aviso,
        { backgroundColor: cores.fundo, borderColor: cores.borda },
      ]}
      accessibilityLiveRegion="polite"
    >
      <Feather name={cores.icone} size={16} color={cores.texto} />
      <Text style={[styles.avisoTexto, { color: cores.texto }]}>{children}</Text>
    </View>
  );
}

export function BrandLoading({
  mensagem = "Carregando...",
}: {
  mensagem?: string;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View style={styles.marcaFundo}>
      <Logo variant="light" size="md" />
      <ActivityIndicator
        size="small"
        color={colors.sun}
        style={styles.marcaSpinner}
      />
      <Text style={styles.marcaMensagem}>{mensagem}</Text>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    centro: {
      paddingVertical: 28,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    centroCompacto: {
      paddingVertical: 16,
    },
    carregando: {
      fontFamily: fonts.medium,
      fontSize: 12,
      color: colors.inkMuted,
    },
    estadoCard: {
      alignItems: "center",
      paddingVertical: 18,
      paddingHorizontal: 14,
      gap: 5,
    },
    iconeErro: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.dangerBg,
      alignItems: "center",
      justifyContent: "center",
    },
    iconeVazio: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.sunSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    estadoTitulo: {
      fontFamily: fonts.semibold,
      fontSize: 15,
      lineHeight: 20,
      color: colors.ink,
      textAlign: "center",
    },
    estadoTexto: {
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 18,
      color: colors.inkMuted,
      textAlign: "center",
      maxWidth: 320,
    },
    estadoBotao: {
      marginTop: 6,
    },
    aviso: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      borderWidth: 1,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 9,
    },
    avisoTexto: {
      flex: 1,
      fontFamily: fonts.medium,
      fontSize: 12,
      lineHeight: 18,
    },
    marcaFundo: {
      flex: 1,
      backgroundColor: colors.brandInk,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    marcaSpinner: {
      marginTop: 16,
    },
    marcaMensagem: {
      marginTop: 8,
      fontFamily: fonts.medium,
      fontSize: 11,
      color: colors.whiteMuted,
    },
  });
