import Feather from "@expo/vector-icons/Feather";
import { Redirect, Tabs } from "expo-router";
import { Platform } from "react-native";

import { BrandLoading } from "@/components/ui/Estados";
import { useAuth } from "@/lib/auth";
import { colors, fonts, layout } from "@/theme";

export default function TabsLayout() {
  const { atleta, estado } = useAuth();

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (!atleta) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.sun700,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 10.5,
          letterSpacing: 0,
        },
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: Platform.OS === "web" ? 56 : undefined,
          paddingTop: 5,
          paddingBottom: Platform.OS === "web" ? 5 : undefined,
          ...(Platform.OS === "web"
            ? {
                width: "100%",
                maxWidth: layout.maxWidth,
                alignSelf: "center",
              }
            : null),
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarAccessibilityLabel: "Início",
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size - 2} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: "Agenda",
          tabBarAccessibilityLabel: "Agenda",
          tabBarIcon: ({ color, size }) => (
            <Feather name="calendar" size={size - 2} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="noticias"
        options={{
          title: "Notícias",
          tabBarAccessibilityLabel: "Notícias",
          tabBarIcon: ({ color, size }) => (
            <Feather name="file-text" size={size - 2} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarAccessibilityLabel: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size - 2} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="trilha"
        options={{
          title: "Trilha",
          tabBarAccessibilityLabel: "Trilha",
          tabBarIcon: ({ color, size }) => (
            <Feather name="map" size={size - 2} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
