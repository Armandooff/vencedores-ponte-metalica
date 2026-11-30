import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/theme";
import { Botao } from "./Botao";
import { Card } from "./Card";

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
      <ActivityIndicator size="large" color={colors.sun} />
      <Text style={styles.carregando}>{mensagem}</Text>
    </View>
  );
}

export function ErrorState({
  titulo = "Algo saiu do mar",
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

export function BrandLoading({ mensagem = "Abrindo o mar..." }: { mensagem?: string }) {
  return (
    <View style={styles.marcaFundo}>
      <View style={styles.marcaGlow} />
      <Text style={styles.marcaTitulo}>Vencedores</Text>
      <Text style={styles.marcaSubtitulo}>da Ponte Metálica</Text>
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
    paddingVertical: 56,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  centroCompacto: {
    paddingVertical: 28,
  },
  carregando: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  estadoCard: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 22,
    gap: 8,
  },
  iconeErro: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.dangerBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  iconeVazio: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,107,24,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  estadoTitulo: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 27,
    color: colors.ink,
    textTransform: "uppercase",
    textAlign: "center",
  },
  estadoTexto: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkMuted,
    textAlign: "center",
    maxWidth: 360,
  },
  estadoBotao: {
    marginTop: 10,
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
  marcaGlow: {
    position: "absolute",
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: "rgba(255,107,24,0.16)",
  },
  marcaTitulo: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 50,
    color: colors.white,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  marcaSubtitulo: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 3.4,
    color: colors.whiteMuted,
    textTransform: "uppercase",
  },
  marcaSpinner: {
    marginTop: 28,
  },
  marcaMensagem: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.whiteMuted,
  },
});
