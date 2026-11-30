import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, shadowCard, spacing } from "@/theme";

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

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.lg,
  },
  light: {
    backgroundColor: colors.white,
    borderColor: colors.inkLine,
    ...shadowCard,
  },
  dark: {
    backgroundColor: colors.ink,
    borderColor: "rgba(255,255,255,0.10)",
  },
  flat: {
    shadowOpacity: 0,
    elevation: 0,
    boxShadow: "none",
  },
});
