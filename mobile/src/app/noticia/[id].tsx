import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge, tomDaCategoriaNoticia } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { BrandLoading, ErrorState, LoadingState } from "@/components/ui/Estados";
import { useAuth } from "@/lib/auth";
import { useDados } from "@/lib/data";
import { formatarData } from "@/lib/format";
import { urlImagem } from "@/lib/images";
import type { Noticia } from "@/lib/types";
import { colors, fonts, layout, radius } from "@/theme";

export default function NoticiaDetalhe() {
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
            : "Esta notícia não está mais disponível ou ainda não foi publicada.",
        );
      })
      .catch(() => {
        if (!ativo) return;
        setErro("Não foi possível carregar a notícia. Tente novamente.");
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
    <View style={styles.tela}>
      <View style={[styles.barra, { paddingTop: insets.top + 8 }]}>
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
          <Text style={styles.barraTitulo} accessibilityRole="header">
            Notícia
          </Text>
          <View style={styles.barraEspaco} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.conteudo}>
          {buscando ? (
            <LoadingState mensagem="Abrindo a notícia..." />
          ) : erro || !noticia ? (
            <ErrorState
              titulo="Notícia indisponível"
              mensagem={erro ?? "Notícia não encontrada."}
              onRetry={() => {
                if (router.canGoBack()) router.back();
                else router.replace("/(tabs)/noticias");
              }}
            />
          ) : (
            <View style={styles.artigo}>
              {imagem ? (
                <Image
                  source={{ uri: imagem }}
                  style={styles.capa}
                  contentFit="cover"
                  transition={250}
                  accessibilityLabel={`Imagem da notícia: ${noticia.titulo}`}
                />
              ) : (
                <View style={[styles.capa, styles.capaVazia]}>
                  <Feather name="image" size={32} color={colors.inkSoft} />
                </View>
              )}

              <View style={styles.cabecalho}>
                <View style={styles.badges}>
                  <Badge tone={tomDaCategoriaNoticia(noticia.categoria)}>
                    {noticia.categoria}
                  </Badge>
                  {noticia.destaque ? (
                    <Badge tone="dark">Destaque</Badge>
                  ) : null}
                </View>
                <Text style={styles.titulo}>{noticia.titulo}</Text>
                <Text style={styles.meta}>
                  Por {noticia.autor} · {formatarData(noticia.publicadoEm)}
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

              <View style={styles.rodape}>
                <Botao
                  variant="secondary"
                  icon="arrow-left"
                  onPress={voltar}
                  accessibilityLabel="Voltar para a lista de notícias"
                >
                  Voltar para notícias
                </Botao>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  barra: {
    backgroundColor: colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: colors.inkLine,
    paddingBottom: 8,
  },
  barraConteudo: {
    width: "100%",
    maxWidth: 760,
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
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inkLine,
  },
  pressionado: {
    opacity: 0.65,
  },
  barraTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: colors.inkMuted,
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
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: layout.padding,
    paddingTop: 18,
  },
  artigo: {
    gap: 0,
  },
  capa: {
    width: "100%",
    aspectRatio: 16 / 10,
    borderRadius: radius.lg,
    backgroundColor: colors.cream200,
  },
  capaVazia: {
    alignItems: "center",
    justifyContent: "center",
  },
  cabecalho: {
    paddingTop: 18,
    paddingBottom: 18,
    gap: 9,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 37,
    textTransform: "uppercase",
    letterSpacing: 0.2,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.inkSoft,
  },
  corpo: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inkLine,
    borderRadius: radius.lg,
    padding: 20,
    gap: 14,
  },
  resumo: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 23,
    color: colors.ink,
  },
  paragrafo: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.inkMuted,
  },
  rodape: {
    marginTop: 24,
    alignItems: "flex-start",
  },
});
