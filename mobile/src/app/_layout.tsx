import { Anton_400Regular } from "@expo-google-fonts/anton/400Regular";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/lib/auth";
import { DataProvider } from "@/lib/data";
import { ThemeProvider, useTheme } from "@/lib/theme";
import "@/lib/webStyles";

SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: 320, fade: true });

export default function RootLayout() {
  const [fontesCarregadas, erroFontes] = useFonts({
    Anton_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontesCarregadas && !erroFontes) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <AppShell />
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { carregado, colors, modo } = useTheme();

  useEffect(() => {
    if (carregado) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [carregado]);

  if (!carregado) {
    return null;
  }

  return (
    <>
      <StatusBar style={modo === "dark" ? "light" : "dark"} />
      <AuthProvider>
        <DataProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen name="index" options={{ animation: "none" }} />
            <Stack.Screen name="login" options={{ animation: "fade" }} />
            <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
            <Stack.Screen name="noticia/[id]" />
            <Stack.Screen name="trilha/[id]" />
            <Stack.Screen name="editar-perfil" />
            <Stack.Screen name="como-funciona" />
            <Stack.Screen name="+not-found" options={{ animation: "fade" }} />
          </Stack>
        </DataProvider>
      </AuthProvider>
    </>
  );
}
