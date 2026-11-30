import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import * as WebBrowser from "expo-web-browser";

import { NoticiaCard } from "@/components/NoticiaCard";
import { Botao } from "@/components/ui/Botao";
import {
  AvisoInline,
  ErrorState,
  LoadingState,
} from "@/components/ui/Estados";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { TopBar } from "@/components/ui/TopBar";
import { useDados } from "@/lib/data";
import { INSTAGRAM_URL, NOTICIAS_SITE_URL } from "@/lib/supabase";
import { colors, fonts, radius } from "@/theme";

export default function Noticias() {
  const {
    noticias,
    carregandoNoticias,
    erroNoticias,
    recarregarNoticias,
  } = useDados();
  const [atualizando, setAtualizando] = useState(false);
  const { width } = useWindowDimensions();
  const largo = width >= 760;

  const atualizar = async () => {
    setAtualizando(true);
    await recarregarNoticias();
    setAtualizando(false);
  };

  return (
    <Screen refreshing={atualizando} onRefresh={() => void atualizar()}>
      <TopBar />
      <PageHeader
        sobretitulo="Fique por dentro"
        titulo="Notícias"
        descricao="Conquistas, treinos e avisos da coordenação. Tudo o que acontece no projeto, em um só lugar."
      />

      {erroNoticias && noticias.length > 0 ? (
        <View style={styles.avisoArea}>
          <AvisoInline tone="error">{erroNoticias}</AvisoInline>
        </View>
      ) : null}

      {carregandoNoticias && !noticias.length ? (
        <LoadingState mensagem="Buscando as novidades..." />
      ) : erroNoticias && !noticias.length ? (
        <ErrorState
          mensagem={erroNoticias}
          onRetry={() => void atualizar()}
        />
      ) : noticias.length === 0 ? (
        <View style={styles.vazio}>
          <View style={styles.circuloExterno}>
            <View style={styles.circuloInterno}>
              <Feather name="file-text" size={30} color={colors.sun700} />
            </View>
          </View>
          <Text style={styles.vazioKicker}>Mural do projeto</Text>
          <Text style={styles.vazioTitulo}>A maré está calma por aqui.</Text>
          <Text style={styles.vazioTexto}>
            Ainda não há notícias publicadas. Assim que a coordenação publicar
            uma conquista, um treino ou um aviso, ela aparece nesta aba.
          </Text>
          <Botao
            variant="secondary"
            icon="external-link"
            onPress={() => void WebBrowser.openBrowserAsync(NOTICIAS_SITE_URL)}
            accessibilityLabel="Ver notícias no site oficial"
            style={styles.vazioBotao}
          >
            Ver no site
          </Botao>
          <Pressable
            onPress={() => void WebBrowser.openBrowserAsync(INSTAGRAM_URL)}
            accessibilityRole="link"
            accessibilityLabel="Abrir Instagram do projeto"
            style={({ pressed }) => [
              styles.instagram,
              pressed && styles.pressionado,
            ]}
          >
            <Feather name="instagram" size={15} color={colors.inkMuted} />
            <Text style={styles.instagramTexto}>
              Acompanhe o dia a dia no Instagram
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.resumoLinha}>
            <Text style={styles.resumo}>
              {noticias.length}{" "}
              {noticias.length === 1 ? "publicação" : "publicações"}
            </Text>
            <View style={styles.atualizarLinha}>
              <Feather name="refresh-cw" size={12} color={colors.inkSoft} />
              <Text style={styles.atualizarTexto}>Puxe para atualizar</Text>
            </View>
          </View>

          <View style={[styles.lista, largo && styles.listaLarga]}>
            {noticias.map((noticia) => (
              <View
                key={noticia.id}
                style={largo ? styles.coluna : styles.colunaMobile}
              >
                <NoticiaCard noticia={noticia} />
              </View>
            ))}
          </View>
        </>
      )}

      <View style={styles.rodape}>
        <View style={styles.rodapeLinha} />
        <Text style={styles.rodapeTexto}>
          Histórias que nascem na Praia de Iracema
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avisoArea: {
    marginBottom: 14,
  },
  resumoLinha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  resumo: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.inkMuted,
  },
  atualizarLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  atualizarTexto: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.inkSoft,
  },
  lista: {
    gap: 14,
  },
  listaLarga: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  coluna: {
    width: "48.8%",
  },
  colunaMobile: {
    width: "100%",
  },
  vazio: {
    borderWidth: 1,
    borderColor: colors.inkLine,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    alignItems: "center",
    paddingVertical: 38,
    paddingHorizontal: 24,
    overflow: "hidden",
  },
  circuloExterno: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: "rgba(255,107,24,0.26)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  circuloInterno: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,107,24,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  vazioKicker: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 2.2,
    textTransform: "uppercase",
    color: colors.sun700,
  },
  vazioTitulo: {
    marginTop: 7,
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 34,
    textTransform: "uppercase",
    textAlign: "center",
    color: colors.ink,
  },
  vazioTexto: {
    marginTop: 8,
    maxWidth: 380,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    color: colors.inkMuted,
  },
  vazioBotao: {
    marginTop: 18,
  },
  instagram: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    marginTop: 9,
  },
  instagramTexto: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.inkMuted,
    textDecorationLine: "underline",
  },
  pressionado: {
    opacity: 0.65,
  },
  rodape: {
    marginTop: 34,
    alignItems: "center",
    gap: 10,
  },
  rodapeLinha: {
    width: 38,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.sun,
  },
  rodapeTexto: {
    fontFamily: fonts.medium,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: colors.inkSoft,
    textAlign: "center",
  },
});
