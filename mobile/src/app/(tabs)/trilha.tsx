import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AvisoInline, ErrorState, LoadingState } from "@/components/ui/Estados";
import { PageHeader } from "@/components/ui/PageHeader";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import {
  TRILHA,
  TOTAL_FASES,
  contarFasesConcluidas,
  faseAtual,
  faseEstaDesbloqueada,
} from "@/lib/trilha";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export default function Trilha() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const {
    fasesConcluidas,
    carregandoTrilha,
    erroTrilha,
    recarregarTrilha,
  } = useDados();
  const [atualizando, setAtualizando] = useState(false);

  const concluidas = contarFasesConcluidas(fasesConcluidas);
  const percentual = Math.round((concluidas / TOTAL_FASES) * 100);
  const atual = faseAtual(fasesConcluidas);

  const atualizar = async () => {
    setAtualizando(true);
    await recarregarTrilha();
    setAtualizando(false);
  };

  return (
    <Screen refreshing={atualizando} onRefresh={() => void atualizar()}>
      <TopBar />
      <PageHeader titulo="Trilha" />

      {erroTrilha ? (
        <>
          <View style={styles.aviso}>
            <AvisoInline tone="error">{erroTrilha}</AvisoInline>
          </View>
          <ErrorState
            titulo="Progresso indisponível"
            mensagem="Não foi possível carregar sua trilha. Tente novamente."
            onRetry={() => void atualizar()}
          />
        </>
      ) : carregandoTrilha ? (
        <LoadingState mensagem="Carregando sua trilha..." />
      ) : (
        <>
          <View style={styles.progresso}>
            <View style={styles.progressoTopo}>
              <Text style={styles.progressoRotulo}>Progresso</Text>
              <Text style={styles.progressoValor}>
                {concluidas} de {TOTAL_FASES} fases
              </Text>
            </View>
            <View
              style={styles.barra}
              accessibilityRole="progressbar"
              accessibilityLabel="Progresso da trilha"
              accessibilityValue={{
                min: 0,
                max: TOTAL_FASES,
                now: concluidas,
                text: `${concluidas} de ${TOTAL_FASES} fases`,
              }}
            >
              <View
                style={[
                  styles.barraPreenchida,
                  { width: `${percentual}%` },
                ]}
              />
            </View>
            <View style={styles.progressoRodape}>
              <Feather
                name={atual ? "map" : "check-circle"}
                size={13}
                color={atual ? colors.sun700 : colors.success}
              />
              <Text style={styles.progressoAtual} numberOfLines={1}>
                {atual
                  ? `Fase atual: ${atual.nome}`
                  : "Todas as fases concluídas"}
              </Text>
            </View>
          </View>

          <View style={styles.lista}>
            {TRILHA.map((fase, indice) => {
              const concluida = fasesConcluidas.has(fase.id);
              const desbloqueada = faseEstaDesbloqueada(
                fase.id,
                fasesConcluidas,
              );
              const bloqueada = !concluida && !desbloqueada;
              const emAndamento = atual?.id === fase.id;
              const anteriorConcluida =
                indice > 0 && fasesConcluidas.has(TRILHA[indice - 1].id);
              const status = concluida
                ? "Concluída"
                : bloqueada
                  ? "Bloqueada"
                  : emAndamento
                    ? "Fase atual"
                    : "Disponível";

              return (
                <View key={fase.id} style={styles.item}>
                  <View style={styles.trilho} accessible={false}>
                    {indice > 0 ? (
                      <View
                        style={[
                          styles.linha,
                          styles.linhaTopo,
                          {
                            backgroundColor: anteriorConcluida
                              ? colors.sun
                              : colors.line,
                          },
                        ]}
                      />
                    ) : null}
                    <View
                      style={[
                        styles.no,
                        concluida && styles.noConcluido,
                        emAndamento && styles.noAtual,
                        bloqueada && styles.noBloqueado,
                      ]}
                    >
                      {concluida ? (
                        <Feather
                          name="check"
                          size={15}
                          color={colors.onSun}
                        />
                      ) : bloqueada ? (
                        <Feather
                          name="lock"
                          size={13}
                          color={colors.inkSoft}
                        />
                      ) : (
                        <Text style={styles.noNumero}>
                          {String(fase.numero).padStart(2, "0")}
                        </Text>
                      )}
                    </View>
                    {indice < TRILHA.length - 1 ? (
                      <View
                        style={[
                          styles.linha,
                          styles.linhaBase,
                          {
                            backgroundColor: concluida
                              ? colors.sun
                              : colors.line,
                          },
                        ]}
                      />
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: "/trilha/[id]",
                        params: { id: fase.id },
                      })
                    }
                    accessibilityRole="button"
                    accessibilityHint={
                      bloqueada
                        ? "Fase bloqueada. Conclua a fase anterior para liberar."
                        : `Abrir a fase ${fase.nome}.`
                    }
                    style={({ pressed }) => [
                      styles.fase,
                      emAndamento && styles.faseAtual,
                      bloqueada && styles.faseBloqueada,
                      pressed && styles.pressionado,
                    ]}
                  >
                    <View style={styles.faseTexto}>
                      <Text style={styles.faseKicker}>
                        FASE {String(fase.numero).padStart(2, "0")} ·{" "}
                        {fase.bloco.toUpperCase()}
                      </Text>
                      <Text
                        style={[
                          styles.faseNome,
                          bloqueada && styles.faseNomeBloqueada,
                        ]}
                        numberOfLines={2}
                      >
                        {fase.nome}
                      </Text>
                      <Text style={styles.faseStatus}>{status}</Text>
                    </View>
                    <View style={styles.faseIcone}>
                      <Feather
                        name={
                          concluida
                            ? "check-circle"
                            : bloqueada
                              ? "lock"
                              : "chevron-right"
                        }
                        size={17}
                        color={
                          concluida
                            ? colors.sun700
                            : bloqueada
                              ? colors.inkSoft
                              : colors.sun700
                        }
                      />
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  aviso: {
    marginBottom: 10,
  },
  progresso: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 14,
  },
  progressoTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  progressoRotulo: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.inkMuted,
  },
  progressoValor: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.ink,
  },
  barra: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
  },
  barraPreenchida: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.sun,
  },
  progressoRodape: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  progressoAtual: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkMuted,
  },
  lista: {
    gap: 0,
  },
  item: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 10,
  },
  trilho: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  linha: {
    position: "absolute",
    width: 2,
    backgroundColor: colors.line,
  },
  linhaTopo: {
    top: 0,
    height: "50%",
  },
  linhaBase: {
    top: "50%",
    bottom: 0,
  },
  no: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  noConcluido: {
    backgroundColor: colors.sun,
    borderColor: colors.sun,
  },
  noAtual: {
    borderWidth: 2,
    borderColor: colors.sun,
    backgroundColor: colors.surface,
  },
  noBloqueado: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.line,
  },
  noNumero: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.sun700,
  },
  fase: {
    flex: 1,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 8,
  },
  faseAtual: {
    borderColor: colors.sun,
  },
  faseBloqueada: {
    backgroundColor: colors.surfaceMuted,
  },
  pressionado: {
    opacity: 0.75,
  },
  faseTexto: {
    flex: 1,
    gap: 1,
  },
  faseKicker: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.inkSoft,
  },
  faseNome: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: -0.1,
    color: colors.ink,
  },
  faseNomeBloqueada: {
    color: colors.inkMuted,
  },
  faseStatus: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.inkMuted,
  },
  faseIcone: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  });
