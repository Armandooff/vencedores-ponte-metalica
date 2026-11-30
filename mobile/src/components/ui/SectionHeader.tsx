import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme";

export function SectionHeader({
  titulo,
  acaoLabel,
  onAcao,
  style,
}: {
  titulo: string;
  acaoLabel?: string;
  onAcao?: () => void;
  style?: React.ComponentProps<typeof View>["style"];
}) {
  return (
    <View style={[styles.linha, style]}>
      <View style={styles.esquerda}>
        <View style={styles.marca} />
        <Text style={styles.titulo} accessibilityRole="header">
          {titulo}
        </Text>
      </View>
      {acaoLabel && onAcao ? (
        <Pressable
          onPress={onAcao}
          accessibilityRole="button"
          accessibilityLabel={acaoLabel}
          hitSlop={8}
          style={({ pressed }) => [styles.acao, pressed && styles.acaoPressionada]}
        >
          <Text style={styles.acaoTexto}>{acaoLabel}</Text>
          <Feather name="arrow-right" size={14} color={colors.sun700} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  esquerda: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  marca: {
    width: 4,
    height: 22,
    borderRadius: 2,
    backgroundColor: colors.sun,
  },
  titulo: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 29,
    color: colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  acao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 44,
    paddingLeft: 8,
  },
  acaoPressionada: {
    opacity: 0.6,
  },
  acaoTexto: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.sun700,
  },
});
