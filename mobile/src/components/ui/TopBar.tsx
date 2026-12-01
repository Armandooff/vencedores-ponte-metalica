import { StyleSheet, View } from "react-native";

import { Logo } from "./Logo";

export function TopBar() {
  return (
    <View style={styles.linha}>
      <Logo size="sm" />
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
});
