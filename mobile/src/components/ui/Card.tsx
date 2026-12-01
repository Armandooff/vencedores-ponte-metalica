import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useEstilos } from "@/lib/theme";
import { shadowCard, spacing, type Cores } from "@/theme";

export function Card({
  children,
  style,
  dark = false,
  flat = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
  flat?: boolean;
}) {
  const styles = useEstilos(criarEstilos);

  return (
    <View
      style={[
        styles.card,
        dark ? styles.dark : styles.light,
        flat && styles.flat,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    card: {
      borderRadius: 14,
      borderWidth: 1,
      padding: spacing.lg,
    },
    light: {
      backgroundColor: colors.surface,
      borderColor: colors.line,
      ...shadowCard,
    },
    dark: {
      backgroundColor: colors.brandInk,
      borderColor: colors.lineStrong,
    },
    flat: {
      shadowOpacity: 0,
      elevation: 0,
      boxShadow: "none",
    },
  });
