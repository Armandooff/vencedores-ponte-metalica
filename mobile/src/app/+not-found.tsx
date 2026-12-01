import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Botao } from "@/components/ui/Botao";
import { Logo } from "@/components/ui/Logo";
import { useEstilos } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export default function NaoEncontrado() {
  const styles = useEstilos(criarEstilos);

  return (
    <View style={styles.tela} role="main">
      <Logo size="md" />
      <Text style={styles.codigo}>404</Text>
      <Text style={styles.titulo} accessibilityRole="header">
        Página não encontrada
      </Text>
      <Text style={styles.texto}>
        O endereço não existe ou foi movido.
      </Text>
      <Botao
        variant="primary"
        onPress={() => router.replace("/")}
        accessibilityLabel="Voltar para o início"
      >
        Voltar ao início
      </Botao>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10,
  },
  codigo: {
    marginTop: 12,
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.sun700,
  },
  titulo: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
    textAlign: "center",
    color: colors.ink,
  },
  texto: {
    maxWidth: 320,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    color: colors.inkMuted,
    marginBottom: 6,
  },
  });
