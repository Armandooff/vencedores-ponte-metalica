import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme";

export function PageHeader({
  titulo,
  descricao,
}: {
  titulo: string;
  descricao?: string;
}) {
  return (
    <View style={styles.area}>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    marginTop: 4,
    marginBottom: 16,
  },
  titulo: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  descricao: {
    marginTop: 3,
    maxWidth: 560,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
  },
});
