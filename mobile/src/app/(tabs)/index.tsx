import Feather from "@expo/vector-icons/Feather";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { EventCard } from "@/components/EventCard";
import { NoticiaCard } from "@/components/NoticiaCard";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, tomDoStatus } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/Estados";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopBar } from "@/components/ui/TopBar";
import { mensagemStatus, rotuloCategoriaOuPendente, rotuloStatus } from "@/lib/categorias";
import { useAuth } from "@/lib/auth";
import { useDados } from "@/lib/data";
import { formatarHora, hojeISO, primeiroNome } from "@/lib/format";
import { colors, fonts, radius } from "@/theme";

export default function Inicio() {
  const { atleta } = useAuth();
  const {
    eventos,
    noticias,
    carregandoAgenda,
    carregandoNoticias,
    erroAgenda,
    erroNoticias,
    recarregarAgenda,
    recarregarNoticias,
  } = useDados();
  const [atualizando, setAtualizando] = useState(false);
  const { width } = useWindowDimensions();
  const largo = width >= 760;

  if (!atleta) return null;

  const hoje = hojeISO();
  const proximo = eventos
    .filter((evento) => evento.data >= hoje)
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`))[0];

  const ultimasNoticias = noticias.slice(0, 2);
  const erroVisivel =
    (!eventos.length && erroAgenda) || (!noticias.length && erroNoticias)
      ? erroAgenda ?? erroNoticias
      : null;

  const atualizar = async () => {
    setAtualizando(true);
    await Promise.all([recarregarAgenda(), recarregarNoticias()]);
    setAtualizando(false);
  };

  return (
    <Screen
      refreshing={atualizando}
      onRefresh={() => void atualizar()}
    >
      <TopBar />

      <LinearGradient
        colors={["#0A0A0B", "#15100B", "#211208"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroGlow} />
        <View style={styles.heroTopo}>
          <View style={styles.heroTextoArea}>
            <View style={styles.kickerLinha}>
              <View style={styles.kickerTraco} />
              <Text style={styles.kicker}>Portal do atleta</Text>
            </View>
            <Text style={styles.heroTitulo}>
              E aí,{"\n"}
              <Text style={styles.heroNome}>{primeiroNome(atleta.nomeCompleto)}.</Text>
            </Text>
          </View>
          <Avatar
            nome={atleta.nomeCompleto}
            foto={atleta.foto}
            size={largo ? 76 : 62}
            borda
          />
        </View>

        <Text style={styles.heroFrase}>
          Pronto para a próxima onda?
        </Text>

        <View style={styles.heroBadges}>
          <View style={styles.heroChip}>
            <Feather name="award" size={13} color={colors.sun} />
            <Text style={styles.heroChipTexto}>
              {rotuloCategoriaOuPendente(atleta.categoria)}
            </Text>
          </View>
          <View style={styles.heroChip}>
            <Feather name="hash" size={13} color={colors.sun} />
            <Text style={styles.heroChipTexto}>
              Atleta desde {atleta.criadoEm ? atleta.criadoEm.slice(0, 4) : "—"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.statusLinha}>
        <Badge tone={tomDoStatus(atleta.status)} dot>
          {rotuloStatus[atleta.status]}
        </Badge>
        <Text style={styles.statusTexto}>
          {mensagemStatus[atleta.status]}
        </Text>
      </View>

      {erroVisivel ? (
        <View style={styles.erroBanner}>
          <Feather name="wifi-off" size={15} color={colors.danger} />
          <Text style={styles.erroTexto}>{erroVisivel}</Text>
        </View>
      ) : null}

      <View style={styles.secao}>
        <SectionHeader
          titulo="Próximo encontro"
          acaoLabel="Ver agenda"
          onAcao={() => router.push("/(tabs)/agenda")}
        />

        {carregandoAgenda && !eventos.length ? (
          <LoadingState mensagem="Buscando a próxima sessão..." compacto />
        ) : proximo ? (
          <>
            <Text style={styles.dicaProximo}>
              {proximo.data === hoje
                ? `É hoje, às ${formatarHora(proximo.hora)}.`
                : "Marque na agenda e confirme sua presença."}
            </Text>
            <EventCard evento={proximo} />
          </>
        ) : (
          <View style={styles.vazioProximo}>
            <View style={styles.vazioIcone}>
              <Feather name="calendar" size={22} color={colors.sun700} />
            </View>
            <Text style={styles.vazioTitulo}>Nenhum encontro marcado.</Text>
            <Text style={styles.vazioTexto}>
              Quando a coordenação publicar um novo treino, ele aparece aqui e
              na aba Agenda.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.secao}>
        <SectionHeader
          titulo="Últimas notícias"
          acaoLabel="Ver todas"
          onAcao={() => router.push("/(tabs)/noticias")}
        />

        {carregandoNoticias && !noticias.length ? (
          <LoadingState mensagem="Carregando novidades..." compacto />
        ) : ultimasNoticias.length ? (
          <View
            style={[
              styles.listaNoticias,
              largo && styles.listaNoticiasLarga,
            ]}
          >
            {ultimasNoticias.map((noticia) => (
              <View
                key={noticia.id}
                style={largo ? styles.noticiaColuna : styles.noticiaColunaMobile}
              >
                <NoticiaCard noticia={noticia} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.vazioNoticias}>
            <Feather name="file-text" size={22} color={colors.sun700} />
            <View style={styles.vazioNoticiasTexto}>
              <Text style={styles.vazioTitulo}>Sem novidades por enquanto.</Text>
              <Text style={styles.vazioTexto}>
                As publicações da coordenação aparecem aqui e na aba Notícias.
              </Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.rodape}>
        <View style={styles.rodapeLinha} />
        <Text style={styles.rodapeTexto}>
          Vencedores da Ponte Metálica · Praia de Iracema
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    padding: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  heroGlow: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "rgba(255,107,24,0.17)",
    right: -90,
    top: -100,
  },
  heroTopo: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
  },
  heroTextoArea: {
    flex: 1,
  },
  kickerLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  kickerTraco: {
    width: 22,
    height: 1,
    backgroundColor: colors.sun,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 2.2,
    textTransform: "uppercase",
    color: colors.sun,
  },
  heroTitulo: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: 0.3,
    color: colors.white,
    textTransform: "uppercase",
  },
  heroNome: {
    color: colors.sun,
  },
  heroFrase: {
    marginTop: 12,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.whiteMuted,
  },
  heroBadges: {
    marginTop: 18,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  heroChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  heroChipTexto: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.2,
    color: colors.white,
  },
  statusLinha: {
    marginTop: 14,
    backgroundColor: colors.cream50,
    borderWidth: 1,
    borderColor: colors.inkLine,
    borderRadius: radius.md,
    padding: 13,
    gap: 8,
  },
  statusTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
  },
  erroBanner: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderWidth: 1,
    borderColor: colors.dangerLine,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    padding: 12,
  },
  erroTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.danger,
  },
  secao: {
    marginTop: 30,
  },
  dicaProximo: {
    marginTop: -4,
    marginBottom: 10,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.inkSoft,
  },
  vazioProximo: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.inkLineStrong,
    borderRadius: radius.lg,
    backgroundColor: colors.cream50,
    padding: 22,
    alignItems: "center",
    gap: 7,
  },
  vazioIcone: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,107,24,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  vazioTitulo: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
    textTransform: "uppercase",
    textAlign: "center",
  },
  vazioTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkMuted,
    textAlign: "center",
  },
  listaNoticias: {
    gap: 14,
  },
  listaNoticiasLarga: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  noticiaColuna: {
    width: "48.8%",
  },
  noticiaColunaMobile: {
    width: "100%",
  },
  vazioNoticias: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.inkLine,
    borderRadius: radius.lg,
    backgroundColor: colors.cream50,
    padding: 18,
  },
  vazioNoticiasTexto: {
    flex: 1,
    gap: 3,
  },
  rodape: {
    marginTop: 36,
    marginBottom: 4,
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
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.inkSoft,
    textAlign: "center",
  },
});
