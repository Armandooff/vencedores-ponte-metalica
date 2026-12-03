import { Modal, StyleSheet, Text, View } from "react-native";

import { useEstilos } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";
import { Botao } from "./Botao";

export function EscolhaFotoDialog({
  visivel,
  onCamera,
  onGaleria,
  onFechar,
}: {
  visivel: boolean;
  onCamera: () => void;
  onGaleria: () => void;
  onFechar: () => void;
}) {
  const styles = useEstilos(criarEstilos);

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={onFechar}
      statusBarTranslucent
      accessibilityLabel="Trocar foto"
      accessibilityViewIsModal
    >
      <View style={styles.fundo}>
        <View style={styles.card}>
          <Text style={styles.titulo} accessibilityRole="header">
            Trocar foto
          </Text>
          <Text style={styles.descricao}>
            Escolha de onde vem a nova foto de perfil.
          </Text>
          <Text style={styles.formato}>JPG, PNG ou WEBP · até 8 MB.</Text>

          <View style={styles.acoes}>
            <Botao
              variant="primary"
              icon="camera"
              onPress={onCamera}
              fullWidth
              accessibilityLabel="Tirar foto com a câmera"
            >
              Tirar foto
            </Botao>
            <Botao
              variant="secondary"
              icon="image"
              onPress={onGaleria}
              fullWidth
              accessibilityLabel="Escolher foto da galeria"
            >
              Escolher da galeria
            </Botao>
            <Botao
              variant="ghost"
              onPress={onFechar}
              fullWidth
              accessibilityLabel="Cancelar troca de foto"
            >
              Cancelar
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
      padding: 20,
    },
    card: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 18,
      padding: 18,
      gap: 5,
      shadowColor: colors.brandInk,
      shadowOpacity: 0.3,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
      elevation: 10,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.2,
      color: colors.ink,
    },
    descricao: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 19,
      color: colors.inkMuted,
    },
    formato: {
      fontFamily: fonts.medium,
      fontSize: 11,
      lineHeight: 16,
      color: colors.inkSoft,
      marginBottom: 8,
    },
    acoes: {
      gap: 8,
    },
  });
