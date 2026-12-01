import { StyleSheet, Text, View } from "react-native";

import { useEstilos } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export function PageHeader({
  titulo,
  descricao,
}: {
  titulo: string;
  descricao?: string;
}) {
  const styles = useEstilos(criarEstilos);

  return (
    <View style={styles.area}>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    area: {
      marginTop: 2,
      marginBottom: 12,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 22,
      lineHeight: 28,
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
