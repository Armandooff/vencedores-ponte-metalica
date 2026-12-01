import Feather from "@expo/vector-icons/Feather";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useEstilos, useTheme } from "@/lib/theme";
import { ABAS } from "@/lib/tabs";
import { fonts, layout, type Cores } from "@/theme";

export function AppTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View
      style={[
        styles.barra,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
      role="navigation"
      accessibilityLabel="Navegação principal"
    >
      <View
        style={styles.conteudo}
        accessibilityRole="tablist"
        accessibilityLabel="Abas principais"
      >
        {ABAS.map((aba) => {
          const rota = state.routes.find(
            (item) => item.name === aba.id,
          );
          if (!rota) return null;

          const indice = state.routes.indexOf(rota);
          const focado = state.index === indice;
          const opcoes = descriptors[rota.key]?.options;
          const rotulo = opcoes?.tabBarAccessibilityLabel ?? aba.label;
          const centro = aba.id === "index";

          const aoPressionar = () => {
            const evento = emitter.emit({
              type: "tabPress",
              target: rota.key,
              canPreventDefault: true,
            });
            if (!focado && !evento.defaultPrevented) {
              navigateToTab(rota.key);
            }
          };

          const aoSegurar = () => {
            emitter.emit({ type: "tabLongPress", target: rota.key });
          };

          return (
            <Pressable
              key={aba.id}
              onPress={aoPressionar}
              onLongPress={aoSegurar}
              accessibilityRole="tab"
              accessibilityLabel={rotulo}
              accessibilityState={{ selected: focado }}
              aria-selected={focado}
              style={({ pressed }) => [
                styles.item,
                centro && styles.itemCentro,
                pressed && styles.pressionado,
              ]}
            >
              {centro ? (
                <View style={styles.centroCirculo}>
                  <Feather
                    name={aba.icon}
                    size={21}
                    color={colors.onSun}
                  />
                </View>
              ) : (
                <Feather
                  name={aba.icon}
                  size={19}
                  color={focado ? colors.sun700 : colors.inkSoft}
                />
              )}
              <Text
                style={[
                  styles.rotulo,
                  centro && styles.rotuloCentro,
                  {
                    color: focado ? colors.sun700 : colors.inkMuted,
                  },
                ]}
                numberOfLines={1}
              >
                {aba.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    barra: {
      width: "100%",
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    conteudo: {
      width: "100%",
      maxWidth: layout.maxWidth,
      alignSelf: "center",
      height: 58,
      flexDirection: "row",
      alignItems: "stretch",
    },
    item: {
      flex: 1,
      minWidth: 0,
      minHeight: 44,
      alignItems: "center",
      paddingTop: 8,
      gap: 4,
    },
    itemCentro: {
      paddingTop: 8,
    },
    centroCirculo: {
      width: 42,
      height: 42,
      marginTop: -12,
      borderRadius: 21,
      backgroundColor: colors.sun,
      borderWidth: 3,
      borderColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.brandInk,
      shadowOpacity: 0.18,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      elevation: 4,
    },
    rotulo: {
      fontFamily: fonts.medium,
      fontSize: 9.5,
      lineHeight: 13,
      textAlign: "center",
    },
    rotuloCentro: {
      fontFamily: fonts.semibold,
    },
    pressionado: {
      opacity: 0.65,
    },
  });
