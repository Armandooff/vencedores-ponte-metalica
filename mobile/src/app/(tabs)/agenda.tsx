import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { EventCard } from "@/components/EventCard";
import { AvisoInline, EmptyState, ErrorState, LoadingState } from "@/components/ui/Estados";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import { hojeISO } from "@/lib/format";
import { colors, fonts, radius } from "@/theme";

type Filtro = "proximos" | "encerrados";

export default function Agenda() {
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
      <PageHeader
        sobretitulo="Minha agenda"
        titulo="Agenda"
        descricao="Treinos, competições e encontros do projeto. Confirme sua presença para ajudar a coordenação a se preparar."
      />

      <View style={styles.segmentado} accessibilityRole="tablist">
        <Pressable
          onPress={() => setFiltro("proximos")}
          accessibilityRole="tab"
          accessibilityState={{ selected: filtro === "proximos" }}
          accessibilityLabel={`Próximos, ${proximos.length} eventos`}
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
            Próximos
          </Text>
          <View
            style={[
              styles.contador,
              filtro === "proximos" && styles.contadorAtivo,
            ]}
          >
            <Text
              style={[
                styles.contadorTexto,
                filtro === "proximos" && styles.contadorTextoAtivo,
              ]}
            >
              {proximos.length}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setFiltro("encerrados")}
          accessibilityRole="tab"
          accessibilityState={{ selected: filtro === "encerrados" }}
          accessibilityLabel={`Encerrados, ${encerrados.length} eventos`}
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
            Encerrados
          </Text>
          <View
            style={[
              styles.contador,
              filtro === "encerrados" && styles.contadorAtivo,
            ]}
          >
            <Text
              style={[
                styles.contadorTexto,
                filtro === "encerrados" && styles.contadorTextoAtivo,
              ]}
            >
              {encerrados.length}
            </Text>
          </View>
        </Pressable>
      </View>

      {erroAgenda && eventos.length > 0 ? (
        <View style={styles.avisoArea}>
          <AvisoInline tone="error">{erroAgenda}</AvisoInline>
        </View>
      ) : null}

      {carregandoAgenda && !eventos.length ? (
        <LoadingState mensagem="Montando a agenda..." />
      ) : erroAgenda && !eventos.length ? (
        <ErrorState
          mensagem={erroAgenda}
          onRetry={() => void atualizar()}
        />
      ) : lista.length === 0 ? (
        <EmptyState
          icone={filtro === "proximos" ? "calendar" : "archive"}
          titulo={
            filtro === "proximos"
              ? "Nada marcado por enquanto."
              : "Nenhum encontro encerrado."
          }
          mensagem={
            filtro === "proximos"
              ? "Quando a coordenação publicar um novo treino ou competição, ele aparece aqui."
              : "Quando os encontros passarem, eles ficam guardados nesta aba como histórico."
          }
        />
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

      <View style={styles.nota}>
        <Feather name="info" size={15} color={colors.sun700} />
        <Text style={styles.notaTexto}>
          A pré-confirmação é um aviso para a coordenação. A presença oficial
          continua sendo registrada na chamada do dia do evento.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentado: {
    flexDirection: "row",
    backgroundColor: colors.cream200,
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  segmento: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 44,
    borderRadius: radius.pill,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  segmentoAtivo: {
    backgroundColor: colors.ink,
  },
  pressionado: {
    opacity: 0.75,
  },
  segmentoTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.inkMuted,
  },
  segmentoTextoAtivo: {
    color: colors.white,
  },
  contador: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(10,10,11,0.08)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  contadorAtivo: {
    backgroundColor: colors.sun,
  },
  contadorTexto: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.inkMuted,
  },
  contadorTextoAtivo: {
    color: colors.ink,
  },
  avisoArea: {
    marginBottom: 14,
  },
  lista: {
    gap: 14,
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
  nota: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.inkLine,
    paddingTop: 15,
  },
  notaTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 17,
    color: colors.inkSoft,
  },
});
