import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Botao } from "@/components/ui/Botao";
import { Logo } from "@/components/ui/Logo";
import { colors, fonts } from "@/theme";

export default function NaoEncontrado() {
  return (
    <View style={styles.tela}>
      <Logo size="lg" />
      <Text style={styles.codigo}>404</Text>
      <Text style={styles.titulo}>Essa onda não encontramos.</Text>
      <Text style={styles.texto}>
        A página que você tentou abrir não existe ou foi movida.
      </Text>
      <Botao
        variant="primary"
        icon="arrow-left"
        onPress={() => router.replace("/")}
        accessibilityLabel="Voltar para o início"
      >
        Voltar ao início
      </Botao>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  codigo: {
    marginTop: 16,
    fontFamily: fonts.display,
    fontSize: 74,
    lineHeight: 74,
    color: colors.sun,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 34,
    textTransform: "uppercase",
    textAlign: "center",
    color: colors.ink,
  },
  texto: {
    maxWidth: 360,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    color: colors.inkMuted,
    marginBottom: 8,
  },
});
