import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as WebBrowser from "expo-web-browser";

import { NoticiaCard } from "@/components/NoticiaCard";
import {
  AvisoInline,
  ErrorState,
  LoadingState,
} from "@/components/ui/Estados";
import { PageHeader } from "@/components/ui/PageHeader";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import { NOTICIAS_SITE_URL } from "@/lib/supabase";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

export default function Noticias() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const {
    noticias,
    carregandoNoticias,
    erroNoticias,
    recarregarNoticias,
  } = useDados();
  const [atualizando, setAtualizando] = useState(false);

  const atualizar = async () => {
    setAtualizando(true);
    await recarregarNoticias();
    setAtualizando(false);
  };

  return (
    <Screen refreshing={atualizando} onRefresh={() => void atualizar()}>
      <TopBar />
      <PageHeader titulo="Notícias" />

      {erroNoticias && noticias.length > 0 ? (
        <View style={styles.avisoArea}>
          <AvisoInline tone="error">{erroNoticias}</AvisoInline>
        </View>
      ) : null}

      {carregandoNoticias && !noticias.length ? (
        <LoadingState mensagem="Carregando notícias..." />
      ) : erroNoticias && !noticias.length ? (
        <ErrorState
          mensagem={erroNoticias}
          onRetry={() => void atualizar()}
        />
      ) : noticias.length === 0 ? (
        <View style={styles.vazio}>
          <View style={styles.vazioIcone}>
            <Feather name="file-text" size={20} color={colors.sun700} />
          </View>
          <Text style={styles.vazioTitulo}>Nenhuma notícia publicada</Text>
          <Pressable
            onPress={() => void WebBrowser.openBrowserAsync(NOTICIAS_SITE_URL)}
            accessibilityRole="link"
            accessibilityLabel="Ver no site"
            style={({ pressed }) => [
              styles.vazioLink,
              pressed && styles.pressionado,
            ]}
          >
            <Text style={styles.vazioLinkTexto}>Ver no site</Text>
            <Feather name="external-link" size={13} color={colors.sun700} />
          </Pressable>
        </View>
      ) : (
        <View style={styles.lista}>
          {noticias.map((noticia) => (
            <NoticiaCard key={noticia.id} noticia={noticia} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  avisoArea: {
    marginBottom: 10,
  },
  lista: {
    gap: 8,
  },
  vazio: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 6,
  },
  vazioIcone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sunSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  vazioTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
    textAlign: "center",
  },
  vazioLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  vazioLinkTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.sun700,
    textDecorationLine: "underline",
  },
  pressionado: {
    opacity: 0.65,
  },
  });
