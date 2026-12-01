import Feather from "@expo/vector-icons/Feather";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import {
  AvisoInline,
  BrandLoading,
  ErrorState,
  LoadingState,
} from "@/components/ui/Estados";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useAuth } from "@/lib/auth";
import { useDados } from "@/lib/data";
import {
  buscarFase,
  faseEstaDesbloqueada,
  indiceDaFase,
  proximaFase,
} from "@/lib/trilha";
import { TRILHA } from "@/lib/trilha";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, layout, type Cores } from "@/theme";

function VideoPlaceholder({
  titulo,
  subtitulo,
  larguraTotal,
}: {
  titulo: string;
  subtitulo: string;
  larguraTotal: boolean;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View
      style={[styles.video, larguraTotal && styles.videoLargo]}
      accessibilityLabel={`${titulo}, ${subtitulo}. Vídeo em breve.`}
    >
      <View style={styles.videoTopo}>
        <View style={styles.videoPlay}>
          <Feather name="play" size={18} color={colors.onSun} />
        </View>
        <View style={styles.videoSelo}>
          <Text style={styles.videoSeloTexto}>Vídeo em breve</Text>
        </View>
      </View>
      <View style={styles.videoRodape}>
        <Text style={styles.videoTitulo}>{titulo}</Text>
        <Text style={styles.videoSubtitulo}>{subtitulo}</Text>
      </View>
    </View>
  );
}

export default function FaseTrilha() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { atleta, estado } = useAuth();
  const {
    fasesConcluidas,
    carregandoTrilha,
    erroTrilha,
    recarregarTrilha,
    concluirFase,
  } = useDados();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const largo = width >= 720;
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (!atleta) {
    return <Redirect href="/login" />;
  }

  const fase = id ? buscarFase(id) : null;
  const indice = fase ? indiceDaFase(fase.id) : -1;
  const anterior = indice > 0 ? TRILHA[indice - 1] : null;
  const seguinte = fase ? proximaFase(fase.id) : null;
  const concluida = fase ? fasesConcluidas.has(fase.id) : false;
  const desbloqueada = fase
    ? faseEstaDesbloqueada(fase.id, fasesConcluidas)
    : false;
  const bloqueada = Boolean(fase) && !concluida && !desbloqueada;

  const voltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/trilha");
    }
  };

  const abrirFase = (faseId: string) => {
    router.push({ pathname: "/trilha/[id]", params: { id: faseId } });
  };

  const marcarConcluida = async () => {
    if (!fase || salvando) return;
    setErro(null);
    setSalvando(true);
    const resultado = await concluirFase(fase.id);
    setSalvando(false);
    if (!resultado.ok) {
      setErro(resultado.erro);
    }
  };

  return (
    <View style={styles.tela} role="main">
      <View
        style={[
          styles.barra,
          { paddingTop: Platform.OS === "web" ? 12 : insets.top + 6 },
        ]}
      >
        <View style={styles.barraConteudo}>
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar para a trilha"
            hitSlop={8}
            style={({ pressed }) => [
              styles.voltar,
              pressed && styles.pressionado,
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.barraTitulo}>Trilha</Text>
          <View style={styles.barraEspaco} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.conteudo}>
          {erroTrilha ? (
            <ErrorState
              titulo="Progresso indisponível"
              mensagem={erroTrilha}
              onRetry={() => void recarregarTrilha()}
            />
          ) : carregandoTrilha ? (
            <LoadingState mensagem="Carregando fase..." />
          ) : !fase ? (
            <ErrorState
              titulo="Fase não encontrada"
              mensagem="Esta fase não existe ou foi removida."
              onRetry={voltar}
            />
          ) : (
            <>
              <View style={styles.cabecalho}>
                <View style={styles.cabecalhoTopo}>
                  <Text style={styles.kicker}>
                    FASE {String(fase.numero).padStart(2, "0")} ·{" "}
                    {fase.bloco.toUpperCase()}
                  </Text>
                  <Badge
                    tone={
                      concluida
                        ? "success"
                        : bloqueada
                          ? "neutral"
                          : "sun"
                    }
                    dot={!bloqueada}
                  >
                    {concluida
                      ? "Concluída"
                      : bloqueada
                        ? "Bloqueada"
                        : "Disponível"}
                  </Badge>
                </View>
                <Text style={styles.titulo}>{fase.nome}</Text>
                <Text style={styles.termo}>{fase.termo}</Text>
                <Text style={styles.descricao}>{fase.descricao}</Text>
              </View>

              <View style={[styles.videos, largo && styles.videosLargos]}>
                <VideoPlaceholder
                  titulo="Treino na areia"
                  subtitulo="Explicação"
                  larguraTotal={largo}
                />
                <VideoPlaceholder
                  titulo="Na água"
                  subtitulo="Execução"
                  larguraTotal={largo}
                />
              </View>

              <View style={styles.acaoArea}>
                {bloqueada ? (
                  <View style={styles.bloqueio}>
                    <View style={styles.bloqueioTopo}>
                      <Feather
                        name="lock"
                        size={16}
                        color={colors.inkMuted}
                      />
                      <Text style={styles.bloqueioTitulo}>
                        Fase bloqueada
                      </Text>
                    </View>
                    <Text style={styles.bloqueioTexto}>
                      Conclua a fase anterior para liberar esta fase.
                    </Text>
                    {anterior ? (
                      <Pressable
                        onPress={() => abrirFase(anterior.id)}
                        accessibilityRole="link"
                        accessibilityLabel={`Fase anterior: ${anterior.nome}`}
                        style={({ pressed }) => [
                          styles.link,
                          pressed && styles.pressionado,
                        ]}
                      >
                        <Text style={styles.linkTexto}>
                          Fase anterior: {anterior.nome}
                        </Text>
                        <Feather
                          name="chevron-right"
                          size={14}
                          color={colors.sun700}
                        />
                      </Pressable>
                    ) : null}
                  </View>
                ) : concluida ? (
                  <View style={styles.concluidaArea}>
                    <View
                      style={styles.concluidaLinha}
                      accessibilityLiveRegion="polite"
                    >
                      <Feather
                        name="check-circle"
                        size={17}
                        color={colors.success}
                      />
                      <Text style={styles.concluidaTexto}>
                        Fase concluída
                      </Text>
                    </View>
                    {seguinte ? (
                      <Pressable
                        onPress={() => abrirFase(seguinte.id)}
                        accessibilityRole="link"
                        accessibilityLabel={`Próxima fase: ${seguinte.nome}`}
                        style={({ pressed }) => [
                          styles.link,
                          pressed && styles.pressionado,
                        ]}
                      >
                        <Text style={styles.linkTexto}>
                          Próxima fase: {seguinte.nome}
                        </Text>
                        <Feather
                          name="arrow-right"
                          size={14}
                          color={colors.sun700}
                        />
                      </Pressable>
                    ) : (
                      <Text style={styles.fimTexto}>
                        Você concluiu todas as fases da trilha.
                      </Text>
                    )}
                  </View>
                ) : (
                  <View style={styles.acao}>
                    <Botao
                      variant="primary"
                      icon="check"
                      loading={salvando}
                      onPress={() => void marcarConcluida()}
                      fullWidth
                      accessibilityLabel={`Marcar como concluída: ${fase.nome}`}
                    >
                      Marcar como concluída
                    </Botao>
                    <Text style={styles.autoavaliacao}>
                      Autoavaliação no protótipo. A coordenação não valida esta
                      marcação.
                    </Text>
                  </View>
                )}

                {erro ? (
                  <AvisoInline tone="error">{erro}</AvisoInline>
                ) : null}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.background,
  },
  barra: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 6,
  },
  barraConteudo: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  voltar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  pressionado: {
    opacity: 0.65,
  },
  barraTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
  },
  barraEspaco: {
    width: 44,
    height: 44,
  },
  scroll: {
    flexGrow: 1,
  },
  conteudo: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: layout.padding,
    paddingTop: 14,
    gap: 14,
  },
  cabecalho: {
    gap: 4,
  },
  cabecalhoTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 2,
  },
  kicker: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.sun700,
  },
  titulo: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  termo: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  descricao: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  videos: {
    gap: 10,
  },
  videosLargos: {
    flexDirection: "row",
  },
  video: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: colors.brandInk,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    padding: 12,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  videoLargo: {
    flex: 1,
  },
  videoTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  videoPlay: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.sun,
    alignItems: "center",
    justifyContent: "center",
  },
  videoSelo: {
    borderRadius: 999,
    backgroundColor: colors.whiteSoft,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  videoSeloTexto: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.4,
    color: colors.white,
  },
  videoRodape: {
    gap: 1,
  },
  videoTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.white,
  },
  videoSubtitulo: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.whiteMuted,
  },
  acaoArea: {
    gap: 10,
  },
  acao: {
    gap: 8,
  },
  autoavaliacao: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkMuted,
    textAlign: "center",
  },
  bloqueio: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bloqueioTopo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  bloqueioTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.ink,
  },
  bloqueioTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    minHeight: 44,
  },
  linkTexto: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.sun700,
  },
  concluidaArea: {
    gap: 4,
  },
  concluidaLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.successLine,
    backgroundColor: colors.successBg,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  concluidaTexto: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.success,
  },
  fimTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
  },
  });
