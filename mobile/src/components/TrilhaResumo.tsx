import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useDados } from "@/lib/data";
import { useEstilos, useTheme } from "@/lib/theme";
import { TOTAL_FASES } from "@/lib/trilha";
import { fonts, radius, spacing, type Cores } from "@/theme";
import { PressableFoco as Pressable } from "./ui/PressableFoco";

export default function TrilhaResumo() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { fasesConcluidas, carregandoTrilha } = useDados();
  const concluidas = Math.min(fasesConcluidas.size, TOTAL_FASES);
  const progresso = TOTAL_FASES
    ? Math.round((concluidas / TOTAL_FASES) * 100)
    : 0;
  const comecou = concluidas > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Sua trilha: ${concluidas} de ${TOTAL_FASES} fases concluídas. ${
        comecou ? "Continuar trilha" : "Começar trilha"
      }`}
      onPress={() => router.push("/(tabs)/trilha")}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topo}>
        <View style={styles.icone}>
          <Feather name="map" size={16} color={colors.sun} />
        </View>
        <View style={styles.textos}>
          <Text style={styles.kicker}>APRENDIZADO</Text>
          <Text style={styles.titulo}>Sua trilha</Text>
        </View>
        <Text style={styles.contador}>
          {carregandoTrilha ? "…" : `${concluidas}/${TOTAL_FASES}`}
        </Text>
      </View>

      <View style={styles.trilho}>
        <View
          style={[
            styles.preenchimento,
            { width: `${carregandoTrilha ? 0 : progresso}%` },
          ]}
        />
      </View>

      <View style={styles.rodape}>
        <Text style={styles.ajuda}>
          {carregandoTrilha
            ? "Carregando..."
            : `${concluidas} de ${TOTAL_FASES} fases concluídas`}
        </Text>
        <View style={styles.acao}>
          <Text style={styles.acaoTexto}>
            {comecou ? "Continuar" : "Começar"}
          </Text>
          <Feather name="arrow-right" size={14} color={colors.sun} />
        </View>
      </View>
    </Pressable>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    card: {
      marginTop: spacing.xl,
      borderRadius: radius.lg,
      backgroundColor: colors.brandInk,
      borderWidth: 1,
      borderColor: colors.whiteSoft,
      padding: spacing.xl,
      gap: spacing.lg,
    },
    pressed: { opacity: 0.85 },
    topo: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    icone: {
      width: 34,
      height: 34,
      borderRadius: radius.md,
      backgroundColor: colors.whiteSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    textos: { flex: 1 },
    kicker: {
      fontFamily: fonts.semibold,
      fontSize: 10,
      letterSpacing: 1.4,
      color: colors.whiteMuted,
    },
    titulo: {
      marginTop: 2,
      fontFamily: fonts.semibold,
      fontSize: 18,
      color: colors.white,
    },
    contador: {
      fontFamily: fonts.bold,
      fontSize: 17,
      color: colors.sun,
    },
    trilho: {
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.whiteSoft,
      overflow: "hidden",
    },
    preenchimento: {
      height: "100%",
      borderRadius: radius.pill,
      backgroundColor: colors.sun,
    },
    rodape: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    ajuda: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.whiteMuted,
    },
    acao: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    acaoTexto: {
      fontFamily: fonts.semibold,
      fontSize: 13,
      color: colors.sun,
    },
  });
