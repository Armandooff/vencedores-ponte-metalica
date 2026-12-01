import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { EventCard } from "@/components/EventCard";
import { AvisoInline, ErrorState, LoadingState } from "@/components/ui/Estados";
import { PageHeader } from "@/components/ui/PageHeader";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import { hojeISO } from "@/lib/format";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

type Filtro = "proximos" | "encerrados";

export default function Agenda() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const {
    eventos,
    carregandoAgenda,
    erroAgenda,
    recarregarAgenda,
  } = useDados();
  const [filtro, setFiltro] = useState<Filtro>("proximos");
  const [atualizando, setAtualizando] = useState(false);
  const { width } = useWindowDimensions();
  const largo = width >= 760;

  const hoje = hojeISO();
  const proximos = eventos
    .filter((evento) => evento.data >= hoje)
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`));
  const encerrados = eventos
    .filter((evento) => evento.data < hoje)
    .sort((a, b) => `${b.data}${b.hora}`.localeCompare(`${a.data}${a.hora}`));

  const lista = filtro === "proximos" ? proximos : encerrados;

  const atualizar = async () => {
    setAtualizando(true);
    await recarregarAgenda();
    setAtualizando(false);
  };

  return (
    <Screen refreshing={atualizando} onRefresh={() => void atualizar()}>
      <TopBar />
      <PageHeader titulo="Agenda" />

      <View style={styles.segmentado} accessibilityRole="tablist">
        <Pressable
          onPress={() => setFiltro("proximos")}
          accessibilityRole="tab"
          accessibilityState={{ selected: filtro === "proximos" }}
          aria-selected={filtro === "proximos"}
          accessibilityLabel={`Próximos ${proximos.length}`}
          style={({ pressed }) => [
            styles.segmento,
            filtro === "proximos" && styles.segmentoAtivo,
            pressed && styles.pressionado,
          ]}
        >
          <Text
            style={[
              styles.segmentoTexto,
              filtro === "proximos" && styles.segmentoTextoAtivo,
            ]}
          >
            Próximos{" "}
            <Text
              style={[
                styles.contador,
                filtro === "proximos" && styles.contadorAtivo,
              ]}
            >
              {proximos.length}
            </Text>
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFiltro("encerrados")}
          accessibilityRole="tab"
          accessibilityState={{ selected: filtro === "encerrados" }}
          aria-selected={filtro === "encerrados"}
          accessibilityLabel={`Encerrados ${encerrados.length}`}
          style={({ pressed }) => [
            styles.segmento,
            filtro === "encerrados" && styles.segmentoAtivo,
            pressed && styles.pressionado,
          ]}
        >
          <Text
            style={[
              styles.segmentoTexto,
              filtro === "encerrados" && styles.segmentoTextoAtivo,
            ]}
          >
            Encerrados{" "}
            <Text
              style={[
                styles.contador,
                filtro === "encerrados" && styles.contadorAtivo,
              ]}
            >
              {encerrados.length}
            </Text>
          </Text>
        </Pressable>
      </View>

      {erroAgenda && eventos.length > 0 ? (
        <View style={styles.avisoArea}>
          <AvisoInline tone="error">{erroAgenda}</AvisoInline>
        </View>
      ) : null}

      {carregandoAgenda && !eventos.length ? (
        <LoadingState mensagem="Carregando agenda..." />
      ) : erroAgenda && !eventos.length ? (
        <ErrorState
          mensagem={erroAgenda}
          onRetry={() => void atualizar()}
        />
      ) : lista.length === 0 ? (
        <View style={styles.vazio}>
          <Feather
            name={filtro === "proximos" ? "calendar" : "archive"}
            size={18}
            color={colors.sun700}
          />
          <Text style={styles.vazioTitulo}>
            {filtro === "proximos"
              ? "Nenhum encontro agendado"
              : "Nenhum encontro encerrado"}
          </Text>
        </View>
      ) : (
        <View style={[styles.lista, largo && styles.listaLarga]}>
          {lista.map((evento) => (
            <View
              key={evento.id}
              style={largo ? styles.coluna : styles.colunaMobile}
            >
              <EventCard evento={evento} />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  segmentado: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    padding: 3,
    gap: 3,
    marginBottom: 12,
  },
  segmento: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    borderRadius: 9,
    paddingHorizontal: 10,
  },
  segmentoAtivo: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pressionado: {
    opacity: 0.75,
  },
  segmentoTexto: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  segmentoTextoAtivo: {
    fontFamily: fonts.semibold,
    color: colors.ink,
  },
  contador: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.inkSoft,
  },
  contadorAtivo: {
    fontFamily: fonts.semibold,
    color: colors.sun700,
  },
  avisoArea: {
    marginBottom: 10,
  },
  lista: {
    gap: 10,
  },
  listaLarga: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  coluna: {
    width: "48.8%",
  },
  colunaMobile: {
    width: "100%",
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
