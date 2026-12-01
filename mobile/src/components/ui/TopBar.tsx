import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { useAuth } from "@/lib/auth";
import { iniciais } from "@/lib/format";
import { colors } from "@/theme";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";
import { PressableFoco as Pressable } from "./PressableFoco";

export function TopBar({ mostrarAvatar = true }: { mostrarAvatar?: boolean }) {
  const { atleta } = useAuth();

  return (
    <View style={styles.linha}>
      <Logo size="sm" />
      {mostrarAvatar && atleta ? (
        <Pressable
          onPress={() => router.push("/(tabs)/perfil")}
          accessibilityRole="button"
          accessibilityLabel={`Abrir meu perfil, ${iniciais(atleta.nomeCompleto)}`}
          style={({ pressed }) => [styles.avatar, pressed && styles.pressionado]}
          hitSlop={6}
        >
          <Avatar
            nome={atleta.nomeCompleto}
            foto={atleta.foto}
            size={36}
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
    marginBottom: 6,
  },
  avatar: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "flex-end",
    justifyContent: "center",
    borderRadius: 22,
  },
  pressionado: {
    opacity: 0.7,
  },
});
