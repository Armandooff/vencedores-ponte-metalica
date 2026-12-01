import { Modal, StyleSheet, Text, View } from "react-native";

import { useEstilos } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";
import { Botao } from "./Botao";
import { PressableFoco as Pressable } from "./PressableFoco";

export function ConfirmDialog({
  visivel,
  titulo,
  mensagem,
  confirmarLabel = "Confirmar",
  cancelarLabel = "Cancelar",
  destrutivo = false,
  carregando = false,
  onConfirmar,
  onCancelar,
}: {
  visivel: boolean;
  titulo: string;
  mensagem: string;
  confirmarLabel?: string;
  cancelarLabel?: string;
  destrutivo?: boolean;
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const styles = useEstilos(criarEstilos);

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={onCancelar}
      statusBarTranslucent
      accessibilityLabel={titulo}
      accessibilityViewIsModal
    >
      <View style={styles.fundo}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={carregando ? undefined : onCancelar}
          accessibilityRole="button"
          accessibilityLabel="Fechar diálogo"
        />
        <View style={styles.card}>
          <Text style={styles.titulo}>{titulo}</Text>
          <Text style={styles.mensagem}>{mensagem}</Text>
          <View style={styles.acoes}>
            <Botao
              variant="secondary"
              onPress={onCancelar}
              disabled={carregando}
              style={styles.botao}
            >
              {cancelarLabel}
            </Botao>
            <Botao
              variant={destrutivo ? "dangerGhost" : "primary"}
              onPress={onConfirmar}
              disabled={carregando}
              loading={carregando}
              accessibilityLabel={confirmarLabel}
              style={styles.botao}
            >
              {confirmarLabel}
            </Botao>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    fundo: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.66)",
      alignItems: "center",
      justifyContent: "center",
      padding: 22,
    },
    card: {
      width: "100%",
      maxWidth: 360,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 18,
      gap: 7,
      borderWidth: 1,
      borderColor: colors.line,
      shadowColor: colors.brandInk,
      shadowOpacity: 0.3,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
      elevation: 10,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 17,
      lineHeight: 23,
      letterSpacing: -0.2,
      color: colors.ink,
    },
    mensagem: {
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: colors.inkMuted,
      marginBottom: 8,
    },
    acoes: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 6,
      flexWrap: "wrap",
    },
    botao: {
      minWidth: 108,
    },
  });
