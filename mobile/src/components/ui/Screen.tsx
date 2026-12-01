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

import { colors, layout } from "@/theme";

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
  const base = [styles.conteudo, contentStyle];

  if (!scroll) {
    return (
      <View style={[styles.tela, { paddingTop: insets.top }]}>
        <View style={[styles.limitador, { paddingBottom: insets.bottom }, base]}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tela}>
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
              progressBackgroundColor={colors.white}
            />
          ) : undefined
        }
      >
        <View
          style={[
            styles.limitador,
            {
              paddingTop:
                Platform.OS === "web" ? 14 : insets.top + 8,
              paddingBottom: 20 + insets.bottom,
            },
            base,
          ]}
        >
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
