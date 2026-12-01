import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { iniciais } from "@/lib/format";
import { urlImagem } from "@/lib/images";
import { colors, fonts } from "@/theme";

export function Avatar({
  nome,
  foto,
  size = 48,
  borda = false,
}: {
  nome: string;
  foto?: string | null;
  size?: number;
  borda?: boolean;
}) {
  const uri = urlImagem(foto);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setFalhou(false);
  }, [uri]);

  const dimensao = { width: size, height: size, borderRadius: size / 2 };
  const mostrarFoto = Boolean(uri) && !falhou;

  return (
    <View
      style={[
        styles.base,
        dimensao,
        borda && styles.borda,
        !mostrarFoto && styles.fallback,
      ]}
    >
      {mostrarFoto ? (
        <Image
          source={{ uri: uri ?? undefined }}
          style={dimensao}
          contentFit="cover"
          transition={180}
          onError={() => setFalhou(true)}
          alt={`Foto de ${nome}`}
          accessibilityLabel={`Foto de ${nome}`}
        />
      ) : (
        <Text
          style={[
            styles.iniciais,
            { fontSize: Math.max(14, size * 0.3), color: colors.ink },
          ]}
          aria-hidden
        >
          {iniciais(nome)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  borda: {
    borderWidth: 2,
    borderColor: colors.white,
  },
  fallback: {
    backgroundColor: colors.surfaceMuted,
  },
  iniciais: {
    fontFamily: fonts.bold,
    letterSpacing: 0.6,
  },
});
