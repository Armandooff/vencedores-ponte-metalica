import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { rotuloCategoriaAtleta } from "@/lib/categorias";
import { useDados } from "@/lib/data";
import { formatarHora, hojeISO, partesData } from "@/lib/format";
import type { Evento } from "@/lib/types";
import { colors, fonts, radius } from "@/theme";
import { Badge } from "./ui/Badge";
import { Card } from "./ui/Card";
import { RsvpControl } from "./ui/RsvpControl";

export function EventCard({ evento }: { evento: Evento }) {
  const { confirmados } = useDados();
  const encerrado = evento.data < hojeISO();
  const confirmado = confirmados.has(evento.id);
  const data = partesData(evento.data);
  const categoriasVisiveis = evento.categorias.slice(0, 3);
  const restantes = evento.categorias.length - categoriasVisiveis.length;

  return (
    <Card style={[styles.card, encerrado && styles.cardEncerrado]}>
      <View style={styles.topo}>
        <View
          style={[styles.data, encerrado ? styles.dataEncerrada : styles.dataAtiva]}
          accessibilityLabel={`${data.dia} de ${data.mes}`}
        >
          <Text
            style={[
              styles.semana,
              { color: encerrado ? colors.inkSoft : colors.sun },
            ]}
          >
            {data.semana}
          </Text>
          <Text
            style={[
              styles.dia,
              { color: encerrado ? colors.inkSoft : colors.white },
            ]}
          >
            {data.dia}
          </Text>
          <Text
            style={[
              styles.mes,
              { color: encerrado ? colors.inkSoft : colors.whiteMuted },
            ]}
          >
            {data.mes}
          </Text>
        </View>

        <View style={styles.tituloArea}>
          <View style={styles.badges}>
            <Badge
              tone={
                encerrado ? "neutral" : confirmado ? "success" : "sun"
              }
              dot={!encerrado}
            >
              {encerrado
                ? "Encerrado"
                : confirmado
                  ? "Confirmado"
                  : "Presença aberta"}
            </Badge>
          </View>
          <Text style={styles.titulo} accessibilityRole="header">
            {evento.titulo}
          </Text>
        </View>
      </View>

      <View style={styles.metaArea}>
        <View style={styles.meta}>
          <Feather name="clock" size={14} color={colors.sun700} />
          <Text style={styles.metaTexto}>{formatarHora(evento.hora)}</Text>
        </View>
        <View style={[styles.meta, styles.metaLocal]}>
          <Feather name="map-pin" size={14} color={colors.sun700} />
          <Text style={styles.metaTexto}>{evento.local}</Text>
        </View>
      </View>

      {evento.descricao ? (
        <Text style={styles.descricao} numberOfLines={3}>
          {evento.descricao}
        </Text>
      ) : null}

      <View style={styles.categorias}>
        {evento.categorias.length === 0 ? (
          <View style={styles.chip}>
            <Text style={styles.chipTexto}>Todas as categorias</Text>
          </View>
        ) : (
          <>
            {categoriasVisiveis.map((categoria) => (
              <View key={categoria} style={styles.chip}>
                <Text style={styles.chipTexto}>
                  {rotuloCategoriaAtleta[categoria]}
                </Text>
              </View>
            ))}
            {restantes > 0 ? (
              <View style={[styles.chip, styles.chipRestante]}>
                <Text style={styles.chipTexto}>+{restantes}</Text>
              </View>
            ) : null}
          </>
        )}
      </View>

      {encerrado ? (
        <View style={styles.encerradoAviso}>
          <Feather name="archive" size={14} color={colors.inkSoft} />
          <Text style={styles.encerradoTexto}>
            Este encontro já aconteceu. Acompanhe a agenda para não perder o
            próximo.
          </Text>
        </View>
      ) : (
        <View style={styles.rodape}>
          <Text style={styles.avisoConfirmacao}>
            A pré-confirmação avisa a coordenação. A presença no dia continua
            sendo registrada na chamada.
          </Text>
          <RsvpControl
            eventoId={evento.id}
            eventoTitulo={evento.titulo}
            confirmado={confirmado}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    gap: 14,
  },
  cardEncerrado: {
    backgroundColor: colors.cream50,
    shadowOpacity: 0,
    elevation: 0,
  },
  topo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  data: {
    width: 72,
    minHeight: 82,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  dataAtiva: {
    backgroundColor: colors.ink,
  },
  dataEncerrada: {
    backgroundColor: colors.cream200,
  },
  semana: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  dia: {
    fontFamily: fonts.display,
    fontSize: 31,
    lineHeight: 34,
  },
  mes: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.2,
  },
  tituloArea: {
    flex: 1,
    gap: 7,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 25,
    color: colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.2,
  },
  metaArea: {
    gap: 7,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  metaLocal: {
    alignItems: "flex-start",
  },
  metaTexto: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  descricao: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  categorias: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.inkLine,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  chipRestante: {
    backgroundColor: colors.cream200,
  },
  chipTexto: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.inkMuted,
  },
  rodape: {
    borderTopWidth: 1,
    borderTopColor: colors.inkLine,
    paddingTop: 13,
    gap: 10,
  },
  avisoConfirmacao: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
  },
  encerradoAviso: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: colors.inkLine,
    paddingTop: 12,
  },
  encerradoTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
  },
});
