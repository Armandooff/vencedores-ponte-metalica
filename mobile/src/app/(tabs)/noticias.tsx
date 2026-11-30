import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  Pressable,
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
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import { NOTICIAS_SITE_URL } from "@/lib/supabase";
import { colors, fonts } from "@/theme";

export default function Noticias() {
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

const styles = StyleSheet.create({
  avisoArea: {
    marginBottom: 12,
  },
  lista: {
    gap: 10,
  },
  vazio: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inkLine,
    borderRadius: 14,
    paddingVertical: 30,
    paddingHorizontal: 20,
    gap: 8,
  },
  vazioIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,107,24,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  vazioTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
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
