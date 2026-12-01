import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useDados } from "@/lib/data";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, radius, type Cores } from "@/theme";
import { Botao } from "./Botao";
import { PressableFoco as Pressable } from "./PressableFoco";

export function RsvpControl({
  eventoId,
  eventoTitulo,
  confirmado,
}: {
  eventoId: string;
  eventoTitulo: string;
  confirmado: boolean;
}) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { confirmarPresenca, cancelarPresenca } = useDados();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const executar = async (acao: "confirmar" | "cancelar") => {
    if (salvando) return;
    setErro(null);
    setSalvando(true);

    const resultado =
      acao === "confirmar"
        ? await confirmarPresenca(eventoId)
        : await cancelarPresenca(eventoId);

    setSalvando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
    }
  };

  return (
    <View style={styles.area}>
      {confirmado ? (
        <View style={styles.confirmado} accessibilityLiveRegion="polite">
          {salvando ? (
            <ActivityIndicator size="small" color={colors.success} />
          ) : (
            <Feather name="check-circle" size={17} color={colors.success} />
          )}
          <Text style={styles.confirmadoTexto}>Presença confirmada</Text>
          <Pressable
            onPress={() => void executar("cancelar")}
            disabled={salvando}
            accessibilityRole="button"
            accessibilityLabel={`Cancelar presença em ${eventoTitulo}`}
            accessibilityState={{ disabled: salvando, busy: salvando }}
            style={({ pressed }) => [
              styles.cancelar,
              pressed && styles.pressionado,
              salvando && styles.desativado,
            ]}
          >
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </Pressable>
        </View>
      ) : (
        <Botao
          variant="primary"
          icon="check"
          loading={salvando}
          onPress={() => void executar("confirmar")}
          accessibilityLabel={`Confirmar presença em ${eventoTitulo}`}
          accessibilityHint="Avisa a coordenação de que você vai comparecer."
          fullWidth
        >
          Confirmar presença
        </Botao>
      )}

      {erro ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <Feather name="alert-circle" size={13} color={colors.danger} />
          <Text style={styles.feedbackTexto}>{erro}</Text>
        </View>
      ) : null}
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    area: {
      gap: 8,
      width: "100%",
    },
    confirmado: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.successBg,
      borderWidth: 1,
      borderColor: colors.successLine,
      borderRadius: radius.sm,
      paddingLeft: 12,
      paddingRight: 6,
      minHeight: 48,
    },
    confirmadoTexto: {
      flex: 1,
      fontFamily: fonts.semibold,
      fontSize: 13,
      color: colors.success,
    },
    cancelar: {
      minHeight: 44,
      minWidth: 44,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 8,
    },
    cancelarTexto: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.danger,
      textDecorationLine: "underline",
    },
    pressionado: {
      opacity: 0.6,
    },
    desativado: {
      opacity: 0.5,
    },
    feedback: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 7,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.dangerLine,
      backgroundColor: colors.dangerBg,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    feedbackTexto: {
      flex: 1,
      fontFamily: fonts.medium,
      fontSize: 11,
      lineHeight: 16,
      color: colors.danger,
    },
  });
