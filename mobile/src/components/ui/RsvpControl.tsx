import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { useDados } from "@/lib/data";
import { colors, fonts, radius } from "@/theme";
import { Botao } from "./Botao";

export function RsvpControl({
  eventoId,
  eventoTitulo,
  confirmado,
}: {
  eventoId: string;
  eventoTitulo: string;
  confirmado: boolean;
}) {
  const { confirmarPresenca, cancelarPresenca } = useDados();
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState<{
    tom: "success" | "error";
    texto: string;
  } | null>(null);

  const executar = async (acao: "confirmar" | "cancelar") => {
    if (salvando) return;
    setFeedback(null);
    setSalvando(true);

    const resultado =
      acao === "confirmar"
        ? await confirmarPresenca(eventoId)
        : await cancelarPresenca(eventoId);

    setSalvando(false);

    if (!resultado.ok) {
      setFeedback({ tom: "error", texto: resultado.erro });
      return;
    }

    setFeedback({
      tom: "success",
      texto:
        acao === "confirmar"
          ? "Presença confirmada. A coordenação verá seu nome na lista."
          : "Presença cancelada.",
    });
  };

  return (
    <View style={styles.area}>
      {confirmado ? (
        <>
          <View style={styles.confirmado} accessibilityLiveRegion="polite">
            {salvando ? (
              <ActivityIndicator size="small" color={colors.success} />
            ) : (
              <Feather name="check-circle" size={18} color={colors.success} />
            )}
            <View style={styles.confirmadoTextoArea}>
              <Text style={styles.confirmadoTitulo}>Presença confirmada</Text>
              <Text style={styles.confirmadoTexto}>
                A coordenação já sabe que você vai.
              </Text>
            </View>
          </View>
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
            <Feather name="x" size={14} color={colors.danger} />
            <Text style={styles.cancelarTexto}>Cancelar presença</Text>
          </Pressable>
        </>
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

      {feedback ? (
        <View
          style={[
            styles.feedback,
            feedback.tom === "success" ? styles.feedbackOk : styles.feedbackErro,
          ]}
          accessibilityLiveRegion="polite"
        >
          <Feather
            name={feedback.tom === "success" ? "check" : "alert-circle"}
            size={13}
            color={
              feedback.tom === "success" ? colors.success : colors.danger
            }
          />
          <Text
            style={[
              styles.feedbackTexto,
              {
                color:
                  feedback.tom === "success" ? colors.success : colors.danger,
              },
            ]}
          >
            {feedback.texto}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    gap: 8,
    width: "100%",
    maxWidth: 420,
  },
  confirmado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: colors.successLine,
    borderRadius: radius.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
    minHeight: 48,
  },
  confirmadoTextoArea: {
    flex: 1,
  },
  confirmadoTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.success,
  },
  confirmadoTexto: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.success,
    opacity: 0.8,
  },
  cancelar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 44,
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
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  feedbackOk: {
    backgroundColor: colors.successBg,
    borderColor: colors.successLine,
  },
  feedbackErro: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.dangerLine,
  },
  feedbackTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
  },
});
