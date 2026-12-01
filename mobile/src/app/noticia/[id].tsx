import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge, tomDaCategoriaNoticia } from "@/components/ui/Badge";
import { BrandLoading, ErrorState, LoadingState } from "@/components/ui/Estados";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useAuth } from "@/lib/auth";
import { useDados } from "@/lib/data";
import { formatarData } from "@/lib/format";
import { urlImagem } from "@/lib/images";
import { useEstilos, useTheme } from "@/lib/theme";
import type { Noticia } from "@/lib/types";
import { fonts, layout, type Cores } from "@/theme";

export default function NoticiaDetalhe() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { atleta, estado } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { noticias, carregandoNoticias, buscarNoticia } = useDados();
  const insets = useSafeAreaInsets();
  const [noticia, setNoticia] = useState<Noticia | null>(null);
  const [buscando, setBuscando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setErro("Notícia não encontrada.");
      setBuscando(false);
      return;
    }

    const local = noticias.find((item) => item.id === id);
    if (local) {
      setNoticia(local);
      setErro(null);
      setBuscando(false);
      return;
    }

    if (carregandoNoticias) return;

    let ativo = true;
    setBuscando(true);

    void buscarNoticia(id)
      .then((encontrada) => {
        if (!ativo) return;
        setNoticia(encontrada);
        setErro(
          encontrada
            ? null
            : "Esta notícia não está mais disponível.",
        );
      })
      .catch(() => {
        if (!ativo) return;
        setErro("Não foi possível carregar a notícia.");
      })
      .finally(() => {
        if (ativo) setBuscando(false);
      });

    return () => {
      ativo = false;
    };
  }, [id, noticias, carregandoNoticias, buscarNoticia]);

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (!atleta) {
    return <Redirect href="/login" />;
  }

  const voltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/noticias");
    }
  };

  const imagem = noticia ? urlImagem(noticia.imagem) : null;

  return (
    <View style={styles.tela} role="main">
      <View
        style={[
          styles.barra,
          { paddingTop: Platform.OS === "web" ? 10 : insets.top + 6 },
        ]}
      >
        <View style={styles.barraConteudo}>
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar para as notícias"
            hitSlop={8}
            style={({ pressed }) => [
              styles.voltar,
              pressed && styles.pressionado,
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.barraTitulo}>Notícia</Text>
          <View style={styles.barraEspaco} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.conteudo}>
          {buscando ? (
            <LoadingState mensagem="Carregando notícia..." />
          ) : erro || !noticia ? (
            <ErrorState
              titulo="Notícia indisponível"
              mensagem={erro ?? "Notícia não encontrada."}
              onRetry={voltar}
            />
          ) : (
            <View style={styles.artigo}>
              {imagem ? (
                <Image
                  source={{ uri: imagem }}
                  style={styles.capa}
                  contentFit="cover"
                  transition={220}
                  alt={`Imagem da notícia: ${noticia.titulo}`}
                  accessibilityLabel={`Imagem da notícia: ${noticia.titulo}`}
                />
              ) : (
                <View style={[styles.capa, styles.capaVazia]}>
                  <Feather name="image" size={28} color={colors.inkSoft} />
                </View>
              )}

              <View style={styles.cabecalho}>
                <Badge tone={tomDaCategoriaNoticia(noticia.categoria)}>
                  {noticia.categoria}
                </Badge>
                <Text style={styles.titulo} accessibilityRole="header">
                  {noticia.titulo}
                </Text>
                <Text style={styles.meta}>
                  {noticia.autor} · {formatarData(noticia.publicadoEm)}
                </Text>
              </View>

              <View style={styles.corpo}>
                <Text style={styles.resumo}>{noticia.resumo}</Text>
                {noticia.conteudo
                  .split(/\n{2,}/)
                  .filter((paragrafo) => paragrafo.trim().length > 0)
                  .map((paragrafo, indice) => (
                    <Text key={indice} style={styles.paragrafo}>
                      {paragrafo.trim()}
                    </Text>
                  ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.background,
  },
  barra: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 6,
  },
  barraConteudo: {
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  voltar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  pressionado: {
    opacity: 0.65,
  },
  barraTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
  },
  barraEspaco: {
    width: 44,
    height: 44,
  },
  scroll: {
    flexGrow: 1,
  },
  conteudo: {
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
    paddingHorizontal: layout.padding,
    paddingTop: 12,
  },
  artigo: {
    gap: 0,
  },
  capa: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
  },
  capaVazia: {
    alignItems: "center",
    justifyContent: "center",
  },
  cabecalho: {
    paddingTop: 12,
    paddingBottom: 10,
    gap: 6,
  },
  titulo: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  corpo: {
    gap: 10,
  },
  resumo: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
  },
  paragrafo: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.inkMuted,
  },
  });
