import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export function Logo({
  variant = "dark",
  size = "md",
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}) {
  const escuro = variant === "dark";
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const dimensoes = size === "sm" ? 26 : size === "lg" ? 40 : 30;
  const titulo = size === "lg" ? 18 : size === "sm" ? 13 : 15;
  const subtitulo = size === "lg" ? 8 : 7;

  return (
    <View style={styles.linha}>
      <Image
        source={require("../../../assets/images/logo.png")}
        style={{ width: dimensoes, height: dimensoes }}
        contentFit="contain"
        alt="Logo Vencedores da Ponte Metálica"
        accessibilityLabel="Logo Vencedores da Ponte Metálica"
      />
      <View style={styles.textos}>
        <Text
          style={[
            styles.titulo,
            {
              fontSize: titulo,
              lineHeight: titulo + 3,
              color: escuro ? colors.ink : colors.white,
            },
          ]}
        >
          Vencedores
        </Text>
        <Text
          style={[
            styles.subtitulo,
            {
              fontSize: subtitulo,
              color: escuro ? colors.inkMuted : colors.whiteMuted,
            },
          ]}
        >
          da Ponte Metálica
        </Text>
      </View>
    </View>
  );
}

const criarEstilos = (_colors: Cores) =>
  StyleSheet.create({
    linha: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    textos: {
      justifyContent: "center",
    },
    titulo: {
      fontFamily: fonts.display,
      textTransform: "uppercase",
      letterSpacing: 0.4,
    },
    subtitulo: {
      fontFamily: fonts.bold,
      letterSpacing: 1.25,
      textTransform: "uppercase",
      marginTop: 1,
    },
  });
