import { Redirect } from "expo-router";

import { BrandLoading } from "@/components/ui/Estados";
import { useAuth } from "@/lib/auth";

export default function Index() {
  const { estado, atleta } = useAuth();

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (estado === "atleta" && atleta) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/login" />;
}
