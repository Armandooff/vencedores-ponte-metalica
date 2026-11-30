import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/theme";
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
            fundo: colors.cream50,
            borda: colors.inkLine,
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

export function BrandLoading({ mensagem = "Carregando..." }: { mensagem?: string }) {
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

const styles = StyleSheet.create({
  centro: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  centroCompacto: {
    paddingVertical: 20,
  },
  carregando: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  estadoCard: {
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 18,
    gap: 6,
  },
  iconeErro: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.dangerBg,
    alignItems: "center",
    justifyContent: "center",
  },
  iconeVazio: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,107,24,0.11)",
    alignItems: "center",
    justifyContent: "center",
  },
  estadoTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
    textAlign: "center",
  },
  estadoTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
    textAlign: "center",
    maxWidth: 340,
  },
  estadoBotao: {
    marginTop: 8,
  },
  aviso: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  avisoTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
  },
  marcaFundo: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  marcaSpinner: {
    marginTop: 22,
  },
  marcaMensagem: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.whiteMuted,
  },
});
