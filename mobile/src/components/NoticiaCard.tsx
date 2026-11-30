import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatarData } from "@/lib/format";
import { urlImagem } from "@/lib/images";
import type { Noticia } from "@/lib/types";
import { colors, fonts } from "@/theme";

export function NoticiaCard({ noticia }: { noticia: Noticia }) {
  const imagem = urlImagem(noticia.imagem);
  const dataPublicacao = formatarData(noticia.publicadoEm);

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
      accessibilityHint="Abre a notícia completa."
      style={({ pressed }) => [styles.card, pressed && styles.pressionado]}
    >
      <View style={styles.imagemArea}>
        {imagem ? (
          <Image
            source={{ uri: imagem }}
            style={styles.imagem}
            contentFit="cover"
            transition={180}
            alt=""
            accessibilityLabel=""
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={styles.imagemVazia}>
            <Feather name="image" size={20} color={colors.inkSoft} />
          </View>
        )}
      </View>

      <View style={styles.conteudo}>
        <View style={styles.metaLinha}>
          <Text style={styles.categoria} numberOfLines={1}>
            {noticia.categoria}
          </Text>
          <Text style={styles.separador}>·</Text>
          <Text style={styles.data} numberOfLines={1}>
            {dataPublicacao}
          </Text>
        </View>
        <Text style={styles.titulo} numberOfLines={2}>
          {noticia.titulo}
        </Text>
      </View>

      <Feather name="chevron-right" size={18} color={colors.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.inkLine,
    padding: 10,
    minHeight: 92,
  },
  pressionado: {
    opacity: 0.82,
  },
  imagemArea: {
    width: 76,
    height: 76,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: colors.cream200,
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
    flex: 1,
    gap: 4,
  },
  metaLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  categoria: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: colors.sun700,
  },
  separador: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.inkSoft,
  },
  data: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.inkMuted,
  },
  titulo: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: -0.1,
    color: colors.ink,
  },
});
