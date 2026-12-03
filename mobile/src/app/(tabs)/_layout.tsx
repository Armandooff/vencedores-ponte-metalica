import { Redirect, Tabs } from "expo-router";

import { AppTabBar } from "@/components/navigation/AppTabBar";
import { OnboardingIntro } from "@/components/Onboarding";
import { BrandLoading } from "@/components/ui/Estados";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function TabsLayout() {
  const { atleta, estado } = useAuth();
  const { colors } = useTheme();

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (!atleta) {
    return <Redirect href="/login" />;
  }

  return (
    <>
      <Tabs
        backBehavior="history"
        tabBar={(props) => <AppTabBar {...props} />}
        screenOptions={{
          headerShown: false,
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
          }}
        />
        <Tabs.Screen
          name="agenda"
          options={{
            title: "Agenda",
            tabBarAccessibilityLabel: "Agenda",
          }}
        />
        <Tabs.Screen
          name="noticias"
          options={{
            title: "Notícias",
            tabBarAccessibilityLabel: "Notícias",
          }}
        />
        <Tabs.Screen
          name="trilha"
          options={{
            title: "Trilha",
            tabBarAccessibilityLabel: "Trilha",
          }}
        />
        <Tabs.Screen
          name="configuracoes"
          options={{
            title: "Configurações",
            tabBarAccessibilityLabel: "Configurações",
          }}
        />
      </Tabs>
      <OnboardingIntro />
    </>
  );
}
