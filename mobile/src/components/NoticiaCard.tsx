import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatarData } from "@/lib/format";
import { urlImagem } from "@/lib/images";
import type { Noticia } from "@/lib/types";
import { colors, fonts, radius, shadowCard } from "@/theme";
import { Badge, tomDaCategoriaNoticia } from "./ui/Badge";

export function NoticiaCard({
  noticia,
  horizontal = false,
}: {
  noticia: Noticia;
  horizontal?: boolean;
}) {
  const imagem = urlImagem(noticia.imagem);

  const abrir = () => {
    router.push({
      pathname: "/noticia/[id]",
      params: { id: noticia.id },
    });
  };

  return (
    <Pressable
      onPress={abrir}
      accessibilityRole="button"
      accessibilityLabel={`Ler notícia: ${noticia.titulo}`}
      accessibilityHint="Abre a notícia completa."
      style={({ pressed }) => [
        styles.card,
        horizontal && styles.cardHorizontal,
        pressed && styles.pressionado,
      ]}
    >
      <View
        style={[
          styles.imagemArea,
          horizontal && styles.imagemAreaHorizontal,
        ]}
      >
        {imagem ? (
          <Image
            source={{ uri: imagem }}
            style={styles.imagem}
            contentFit="cover"
            transition={220}
            accessibilityLabel={noticia.titulo}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={styles.imagemVazia}>
            <Feather name="image" size={24} color={colors.inkSoft} />
          </View>
        )}
      </View>

      <View style={[styles.conteudo, horizontal && styles.conteudoHorizontal]}>
        <View style={styles.linhaTopo}>
          <Badge tone={tomDaCategoriaNoticia(noticia.categoria)}>
            {noticia.categoria}
          </Badge>
          {noticia.destaque ? (
            <Badge tone="dark">Destaque</Badge>
          ) : null}
        </View>
        <Text
          style={[styles.titulo, horizontal && styles.tituloHorizontal]}
          numberOfLines={horizontal ? 2 : 3}
        >
          {noticia.titulo}
        </Text>
        <Text
          style={styles.resumo}
          numberOfLines={horizontal ? 2 : 3}
        >
          {noticia.resumo}
        </Text>
        <View style={styles.rodape}>
          <Text style={styles.data}>
            {formatarData(noticia.publicadoEm)}
          </Text>
          <View style={styles.ler}>
            <Text style={styles.lerTexto}>Ler</Text>
            <Feather name="arrow-right" size={13} color={colors.sun700} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.inkLine,
    overflow: "hidden",
    ...shadowCard,
  },
  cardHorizontal: {
    flexDirection: "row",
  },
  pressionado: {
    opacity: 0.86,
    transform: [{ scale: 0.995 }],
  },
  imagemArea: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colors.cream200,
  },
  imagemAreaHorizontal: {
    width: 118,
    aspectRatio: undefined,
    alignSelf: "stretch",
    minHeight: 150,
  },
  imagem: {
    width: "100%",
    height: "100%",
  },
  imagemVazia: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  conteudo: {
    padding: 16,
    gap: 8,
  },
  conteudoHorizontal: {
    flex: 1,
    padding: 14,
    gap: 6,
    justifyContent: "center",
  },
  linhaTopo: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 26,
    textTransform: "uppercase",
    color: colors.ink,
    letterSpacing: 0.2,
  },
  tituloHorizontal: {
    fontSize: 18,
    lineHeight: 21,
  },
  resumo: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  rodape: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  data: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.inkSoft,
  },
  ler: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  lerTexto: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.sun700,
  },
});
