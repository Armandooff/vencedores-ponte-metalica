import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { useDados } from "@/lib/data";
import { formatarHora, hojeISO, partesData } from "@/lib/format";
import { useEstilos, useTheme } from "@/lib/theme";
import type { Evento } from "@/lib/types";
import { fonts, type Cores } from "@/theme";
import { Badge } from "./ui/Badge";
import { Card } from "./ui/Card";
import { RsvpControl } from "./ui/RsvpControl";

export function EventCard({ evento }: { evento: Evento }) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { confirmados } = useDados();
  const hoje = hojeISO();
  const encerrado = evento.data < hoje;
  const confirmado = confirmados.has(evento.id);
  const data = partesData(evento.data);
  const rotuloSemana = evento.data === hoje ? "HOJE" : data.semana;

  return (
    <Card style={[styles.card, encerrado && styles.cardEncerrado]}>
      <View style={styles.topo}>
        <View
          style={[styles.data, encerrado && styles.dataEncerrada]}
          accessibilityLabel={
            evento.data === hoje ? "Hoje" : `${data.dia} de ${data.mes}`
          }
        >
          <Text
            style={[
              styles.semana,
              { color: encerrado ? colors.inkSoft : colors.inkMuted },
            ]}
          >
            {rotuloSemana}
          </Text>
          <Text
            style={[
              styles.dia,
              { color: encerrado ? colors.inkSoft : colors.sun700 },
            ]}
          >
            {data.dia}
          </Text>
          <Text
            style={[
              styles.mes,
              { color: encerrado ? colors.inkSoft : colors.inkMuted },
            ]}
          >
            {data.mes}
          </Text>
        </View>

        <View style={styles.informacoes}>
          <Text style={styles.titulo}>{evento.titulo}</Text>

          <View style={styles.metaLinha}>
            <Feather name="clock" size={13} color={colors.inkSoft} />
            <Text style={styles.metaTexto}>{formatarHora(evento.hora)}</Text>
          </View>

          <View style={styles.metaLinha}>
            <Feather name="map-pin" size={13} color={colors.inkSoft} />
            <Text style={styles.metaTexto} numberOfLines={2}>
              {evento.local}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.acao}>
        {encerrado ? (
          <Badge tone="neutral">Encerrado</Badge>
        ) : (
          <RsvpControl
            eventoId={evento.id}
            eventoTitulo={evento.titulo}
            confirmado={confirmado}
          />
        )}
      </View>
    </Card>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    card: {
      padding: 12,
      gap: 10,
    },
    cardEncerrado: {
      backgroundColor: colors.surfaceMuted,
      shadowOpacity: 0,
      elevation: 0,
    },
    topo: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },
    data: {
      width: 52,
      minHeight: 60,
      borderRadius: 10,
      backgroundColor: colors.surfaceMuted,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 5,
    },
    dataEncerrada: {
      backgroundColor: colors.surface,
    },
    semana: {
      fontFamily: fonts.semibold,
      fontSize: 9,
      letterSpacing: 0.6,
    },
    dia: {
      fontFamily: fonts.semibold,
      fontSize: 20,
      lineHeight: 24,
      letterSpacing: -0.3,
    },
    mes: {
      fontFamily: fonts.semibold,
      fontSize: 9,
      letterSpacing: 0.6,
    },
    informacoes: {
      flex: 1,
      gap: 4,
      paddingTop: 1,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 15,
      lineHeight: 20,
      letterSpacing: -0.15,
      color: colors.ink,
    },
    metaLinha: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 6,
    },
    metaTexto: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 17,
      color: colors.inkMuted,
    },
    acao: {
      borderTopWidth: 1,
      borderTopColor: colors.line,
      paddingTop: 10,
    },
  });
