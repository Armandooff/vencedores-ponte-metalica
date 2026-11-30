import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme";

export function PageHeader({
  sobretitulo,
  titulo,
  descricao,
}: {
  sobretitulo: string;
  titulo: string;
  descricao?: string;
}) {
  return (
    <View style={styles.area}>
      <View style={styles.kickerLinha}>
        <View style={styles.ponto} />
        <Text style={styles.kicker}>{sobretitulo}</Text>
      </View>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    marginBottom: 22,
  },
  kickerLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 9,
  },
  ponto: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.sun,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 2.1,
    textTransform: "uppercase",
    color: colors.sun700,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 44,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: colors.ink,
  },
  descricao: {
    marginTop: 7,
    maxWidth: 560,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
});
