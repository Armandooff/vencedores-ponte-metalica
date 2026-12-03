import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useAuth } from "@/lib/auth";
import { useDados } from "@/lib/data";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export function OfflineBanner() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { offline, recarregarTudo } = useDados();
  const { offlinePerfil, recarregarAtleta } = useAuth();
  const [tentando, setTentando] = useState(false);

  if (!offline && !offlinePerfil) return null;

  const tentarNovamente = async () => {
    if (tentando) return;
    setTentando(true);
    await Promise.all([recarregarTudo(), recarregarAtleta()]);
    setTentando(false);
  };

  return (
    <View style={styles.aviso} accessibilityLiveRegion="polite">
      <Feather name="wifi-off" size={15} color={colors.warning} />
      <Text style={styles.texto}>
        Sem conexão — mostrando dados salvos
      </Text>
      <Pressable
        onPress={() => void tentarNovamente()}
        disabled={tentando}
        accessibilityRole="button"
        accessibilityLabel="Tentar carregar dados novamente"
        accessibilityState={{ disabled: tentando, busy: tentando }}
        style={({ pressed }) => [
          styles.acao,
          pressed && styles.pressionado,
          tentando && styles.desativado,
        ]}
      >
        {tentando ? (
          <ActivityIndicator size="small" color={colors.sun700} />
        ) : (
          <Text style={styles.acaoTexto}>Tentar novamente</Text>
        )}
      </Pressable>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    aviso: {
      marginTop: 2,
      marginBottom: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      borderWidth: 1,
      borderColor: colors.warningLine,
      backgroundColor: colors.warningBg,
      borderRadius: 10,
      paddingLeft: 10,
      paddingRight: 4,
      minHeight: 44,
    },
    texto: {
      flex: 1,
      fontFamily: fonts.medium,
      fontSize: 11,
      lineHeight: 15,
      color: colors.warning,
    },
    acao: {
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: 8,
    },
    acaoTexto: {
      fontFamily: fonts.semibold,
      fontSize: 11,
      color: colors.sun700,
      textDecorationLine: "underline",
    },
    pressionado: {
      opacity: 0.65,
    },
    desativado: {
      opacity: 0.6,
    },
  });
