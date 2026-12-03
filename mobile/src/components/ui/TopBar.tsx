import { StyleSheet, View } from "react-native";

import { Logo } from "./Logo";
import { OfflineBanner } from "./OfflineBanner";

export function TopBar() {
  return (
    <View style={styles.area}>
      <View style={styles.linha}>
        <Logo size="sm" />
      </View>
      <OfflineBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    width: "100%",
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
});
