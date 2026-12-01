import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";
import { PressableFoco as Pressable } from "./PressableFoco";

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
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View style={[styles.linha, style]}>
      <Text style={styles.titulo}>{titulo}</Text>
      {acaoLabel && onAcao ? (
        <Pressable
          onPress={onAcao}
          accessibilityRole="button"
          accessibilityLabel={acaoLabel}
          hitSlop={8}
          style={({ pressed }) => [
            styles.acao,
            pressed && styles.acaoPressionada,
          ]}
        >
          <Text style={styles.acaoTexto}>{acaoLabel}</Text>
          <Feather name="chevron-right" size={15} color={colors.sun700} />
        </Pressable>
      ) : null}
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    linha: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 8,
    },
    titulo: {
      flex: 1,
      fontFamily: fonts.semibold,
      fontSize: 15,
      lineHeight: 20,
      color: colors.ink,
      letterSpacing: -0.15,
    },
    acao: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      minHeight: 44,
      paddingLeft: 8,
    },
    acaoPressionada: {
      opacity: 0.6,
    },
    acaoTexto: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.sun700,
    },
  });
