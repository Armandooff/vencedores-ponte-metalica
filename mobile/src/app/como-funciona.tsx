import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PassosComoFunciona } from "@/components/Onboarding";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, layout, type Cores } from "@/theme";

export default function ComoFunciona() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const insets = useSafeAreaInsets();

  const voltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/configuracoes");
    }
  };

  return (
    <View style={styles.tela} role="main">
      <View
        style={[
          styles.barra,
          { paddingTop: Platform.OS === "web" ? 10 : insets.top + 6 },
        ]}
      >
        <View style={styles.barraConteudo}>
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar para configurações"
            hitSlop={8}
            style={({ pressed }) => [
              styles.voltar,
              pressed && styles.pressionado,
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.barraTitulo} accessibilityRole="header">
            Como funciona
          </Text>
          <View style={styles.barraEspaco} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.conteudo}>
          <Text style={styles.descricao}>
            Três passos para acompanhar os encontros e a sua evolução.
          </Text>
          <PassosComoFunciona />
        </View>
      </ScrollView>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: colors.background,
    },
    barra: {
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
      paddingBottom: 8,
    },
    barraConteudo: {
      width: "100%",
      maxWidth: 720,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 14,
    },
    voltar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    pressionado: {
      opacity: 0.65,
    },
    barraTitulo: {
      fontFamily: fonts.semibold,
      fontSize: 15,
      color: colors.ink,
    },
    barraEspaco: {
      width: 44,
      height: 44,
    },
    scroll: {
      flexGrow: 1,
    },
    conteudo: {
      width: "100%",
      maxWidth: 680,
      alignSelf: "center",
      paddingHorizontal: layout.padding,
      paddingTop: 16,
      gap: 14,
    },
    descricao: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 19,
      color: colors.inkMuted,
    },
  });
