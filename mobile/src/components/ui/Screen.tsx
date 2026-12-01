import { router, useIsFocused, usePathname } from "expo-router";
import { useRef } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  GestureDetector,
  usePanGesture,
} from "react-native-gesture-handler";

import { useEstilos, useTheme } from "@/lib/theme";
import { abaVizinha, indiceDaRota } from "@/lib/tabs";
import { layout, type Cores } from "@/theme";

export function Screen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  keyboard = false,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  keyboard?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const focado = useIsFocused();
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const base = [styles.conteudo, contentStyle];
  const deslocamento = useRef(0);
  const ativado = useRef(false);
  const temAba = indiceDaRota(pathname) >= 0;

  const swipe = usePanGesture({
    enabled: temAba,
    activeOffsetX: [-18, 18],
    failOffsetY: [-16, 16],
    runOnJS: true,
    onBegin: () => {
      deslocamento.current = 0;
      ativado.current = false;
    },
    onActivate: () => {
      ativado.current = true;
    },
    onUpdate: (evento) => {
      deslocamento.current = evento.translationX;
    },
    onFinalize: () => {
      if (!ativado.current) return;
      const dx = deslocamento.current;
      if (Math.abs(dx) < 56) return;
      const destino = abaVizinha(pathname, dx < 0 ? 1 : -1);
      if (destino) {
        router.navigate(destino.href);
      }
    },
  });

  const conteudo = !scroll ? (
    <View
      style={[styles.tela, { paddingTop: insets.top }]}
      role={focado ? "main" : undefined}
      aria-hidden={focado ? undefined : true}
    >
      <View style={[styles.limitador, { paddingBottom: insets.bottom }, base]}>
        {children}
      </View>
    </View>
  ) : (
    <View
      style={styles.tela}
      role={focado ? "main" : undefined}
      aria-hidden={focado ? undefined : true}
    >
      <ScrollView
        contentContainerStyle={styles.scrollConteudo}
        keyboardShouldPersistTaps={keyboard ? "handled" : "never"}
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.sun700}
              colors={[colors.sun]}
              progressBackgroundColor={colors.surface}
            />
          ) : undefined
        }
      >
        <View
          style={[
            styles.limitador,
            {
              paddingTop: Platform.OS === "web" ? 14 : insets.top + 8,
              paddingBottom: 20 + insets.bottom + 78,
            },
            base,
          ]}
        >
          {children}
        </View>
      </ScrollView>
    </View>
  );

  return <GestureDetector gesture={swipe}>{conteudo}</GestureDetector>;
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollConteudo: {
      flexGrow: 1,
      alignItems: "stretch",
    },
    limitador: {
      width: "100%",
      maxWidth: layout.maxWidth,
      alignSelf: "center",
      paddingHorizontal: layout.padding,
    },
    conteudo: {
      flexGrow: 1,
    },
  });
