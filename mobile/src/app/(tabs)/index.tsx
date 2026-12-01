import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { EventCard } from "@/components/EventCard";
import { NoticiaCard } from "@/components/NoticiaCard";
import { Badge, tomDoStatus } from "@/components/ui/Badge";
import { AvisoInline, LoadingState } from "@/components/ui/Estados";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopBar } from "@/components/ui/TopBar";
import { useAuth } from "@/lib/auth";
import TrilhaResumo from "@/components/TrilhaResumo";
import { rotuloCategoriaOuPendente, rotuloStatus } from "@/lib/categorias";
import { useDados } from "@/lib/data";
import { hojeISO, primeiroNome } from "@/lib/format";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export default function Inicio() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { atleta } = useAuth();
  const {
    eventos,
    noticias,
    carregandoAgenda,
    carregandoNoticias,
    erroAgenda,
    erroNoticias,
    recarregarAgenda,
    recarregarNoticias,
  } = useDados();
  const [atualizando, setAtualizando] = useState(false);
  const { width } = useWindowDimensions();
  const largo = width >= 820;

  if (!atleta) return null;

  const hoje = hojeISO();
  const proximo = eventos
    .filter((evento) => evento.data >= hoje)
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`))[0];

  const ultimasNoticias = noticias.slice(0, 2);
  const erroVisivel =
    (!eventos.length && erroAgenda) || (!noticias.length && erroNoticias)
      ? erroAgenda ?? erroNoticias
      : null;

  const atualizar = async () => {
    setAtualizando(true);
    await Promise.all([recarregarAgenda(), recarregarNoticias()]);
    setAtualizando(false);
  };

  return (
    <Screen refreshing={atualizando} onRefresh={() => void atualizar()}>
      <TopBar />

      <View style={styles.cabecalho}>
        <Text style={styles.ola} accessibilityRole="header">
          Olá, {primeiroNome(atleta.nomeCompleto)}
        </Text>
        <View style={styles.chips}>
          <Badge tone={tomDoStatus(atleta.status)} dot>
            {rotuloStatus[atleta.status]}
          </Badge>
          <Badge tone="neutral">
            {rotuloCategoriaOuPendente(atleta.categoria)}
          </Badge>
        </View>
      </View>

      {erroVisivel ? (
        <View style={styles.aviso}>
          <AvisoInline tone="error">{erroVisivel}</AvisoInline>
        </View>
      ) : null}

      <View style={[styles.grade, largo && styles.gradeLarga]}>
        <View style={[styles.coluna, largo && styles.colunaLarga]}>
          <SectionHeader
            titulo="Próximo encontro"
            acaoLabel="Ver agenda"
            onAcao={() => router.push("/(tabs)/agenda")}
          />

          {carregandoAgenda && !eventos.length ? (
            <LoadingState mensagem="Carregando agenda..." compacto />
          ) : proximo ? (
            <EventCard evento={proximo} />
          ) : (
            <View style={styles.vazio}>
              <Feather name="calendar" size={18} color={colors.sun700} />
              <Text style={styles.vazioTitulo}>Nenhum encontro agendado</Text>
            </View>
          )}
        </View>

        <View style={[styles.coluna, largo && styles.colunaLarga]}>
          <SectionHeader
            titulo="Últimas notícias"
            acaoLabel="Ver todas"
            onAcao={() => router.push("/(tabs)/noticias")}
          />

          {carregandoNoticias && !noticias.length ? (
            <LoadingState mensagem="Carregando notícias..." compacto />
          ) : ultimasNoticias.length ? (
            <View style={styles.listaNoticias}>
              {ultimasNoticias.map((noticia) => (
                <NoticiaCard key={noticia.id} noticia={noticia} />
              ))}
            </View>
          ) : (
            <View style={styles.vazio}>
              <Feather name="file-text" size={18} color={colors.sun700} />
              <Text style={styles.vazioTitulo}>Nenhuma notícia publicada</Text>
            </View>
          )}
        </View>
      </View>
      <TrilhaResumo />
    </Screen>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  cabecalho: {
    gap: 5,
    marginTop: 2,
  },
  ola: {
    fontFamily: fonts.semibold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  aviso: {
    marginTop: 10,
  },
  grade: {
    marginTop: 14,
    gap: 16,
  },
  gradeLarga: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
  },
  coluna: {
    minWidth: 0,
  },
  colunaLarga: {
    flex: 1,
  },
  listaNoticias: {
    gap: 8,
  },
  vazio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  vazioTitulo: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  });
