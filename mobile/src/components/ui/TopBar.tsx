import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { useAuth } from "@/lib/auth";
import { colors } from "@/theme";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";

export function TopBar({ mostrarAvatar = true }: { mostrarAvatar?: boolean }) {
  const { atleta } = useAuth();

  return (
    <View style={styles.linha}>
      <Logo />
      {mostrarAvatar && atleta ? (
        <Pressable
          onPress={() => router.push("/(tabs)/perfil")}
          accessibilityRole="button"
          accessibilityLabel="Abrir meu perfil"
          style={({ pressed }) => [styles.avatar, pressed && styles.pressionado]}
          hitSlop={6}
        >
          <Avatar
            nome={atleta.nomeCompleto}
            foto={atleta.foto}
            size={42}
            borda
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  avatar: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "flex-end",
    justifyContent: "center",
    borderRadius: 24,
  },
  pressionado: {
    opacity: 0.7,
  },
});
