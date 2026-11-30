import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme";

export function Logo({
  variant = "dark",
  size = "md",
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}) {
  const escuro = variant === "dark";
  const dimensoes = size === "sm" ? 34 : size === "lg" ? 58 : 44;
  const titulo = size === "lg" ? 24 : size === "sm" ? 16 : 19;

  return (
    <View style={styles.linha} accessibilityRole="header">
      <Image
        source={require("../../../assets/images/logo.png")}
        style={{ width: dimensoes, height: dimensoes }}
        contentFit="contain"
        accessibilityLabel="Logo Vencedores da Ponte Metálica"
      />
      <View style={styles.textos}>
        <Text
          style={[
            styles.titulo,
            { fontSize: titulo, color: escuro ? colors.ink : colors.white },
          ]}
        >
          Vencedores
        </Text>
        <Text
          style={[
            styles.subtitulo,
            { color: escuro ? colors.inkMuted : colors.whiteMuted },
          ]}
        >
          da Ponte Metálica
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  textos: {
    justifyContent: "center",
  },
  titulo: {
    fontFamily: fonts.display,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    lineHeight: 24,
  },
  subtitulo: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.9,
    textTransform: "uppercase",
    marginTop: 1,
  },
});
