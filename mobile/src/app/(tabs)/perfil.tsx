import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import * as WebBrowser from "expo-web-browser";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, tomDoStatus } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopBar } from "@/components/ui/TopBar";
import { useAuth } from "@/lib/auth";
import {
  mensagemStatus,
  rotuloCategoriaOuPendente,
  rotuloStatus,
} from "@/lib/categorias";
import { formatarData, mascararTelefone } from "@/lib/format";
import { INSTAGRAM_URL, SITE_URL } from "@/lib/supabase";
import { colors, fonts, radius } from "@/theme";

function LinhaInfo({
  icone,
  rotulo,
  valor,
}: {
  icone: React.ComponentProps<typeof Feather>["name"];
  rotulo: string;
  valor: string;
}) {
  return (
    <View style={styles.infoLinha}>
      <View style={styles.infoIcone}>
        <Feather name={icone} size={15} color={colors.sun700} />
      </View>
      <View style={styles.infoTextoArea}>
        <Text style={styles.infoRotulo}>{rotulo}</Text>
        <Text style={styles.infoValor} selectable>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export default function Perfil() {
  const { atleta, sair } = useAuth();
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const { width } = useWindowDimensions();
  const largo = width >= 760;

  if (!atleta) return null;

  const efetivarSaida = async () => {
    setSaindo(true);
    await sair();
    setSaindo(false);
    setConfirmandoSaida(false);
  };

  const abrirSite = () => {
    void WebBrowser.openBrowserAsync(SITE_URL);
  };

  const abrirInstagram = () => {
    void WebBrowser.openBrowserAsync(INSTAGRAM_URL);
  };

  return (
    <Screen>
      <TopBar mostrarAvatar={false} />
      <PageHeader
        sobretitulo="Minha conta"
        titulo="Perfil"
        descricao="Seus dados no projeto. Nome, e-mail, CPF e categoria são mantidos pela coordenação."
      />

      <View style={[styles.grid, largo && styles.gridLargo]}>
        <View style={largo ? styles.coluna : styles.colunaMobile}>
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <Avatar
              nome={atleta.nomeCompleto}
              foto={atleta.foto}
              size={86}
              borda
            />
            <Text style={styles.nome}>{atleta.nomeCompleto}</Text>
            <Text style={styles.categoria}>
              {rotuloCategoriaOuPendente(atleta.categoria)}
            </Text>
            <View style={styles.heroBadges}>
              <Badge tone={tomDoStatus(atleta.status)} dot>
                {rotuloStatus[atleta.status]}
              </Badge>
              <Badge tone="dark">Atleta do projeto</Badge>
            </View>
          </View>

          <Card style={styles.cardInfo}>
            <Text style={styles.cardTitulo}>Dados de contato</Text>
            <LinhaInfo
              icone="mail"
              rotulo="E-mail"
              valor={atleta.email || "Não informado"}
            />
            <LinhaInfo
              icone="phone"
              rotulo="Telefone / WhatsApp"
              valor={
                atleta.telefone
                  ? mascararTelefone(atleta.telefone)
                  : "Não informado"
              }
            />
            <LinhaInfo
              icone="award"
              rotulo="Categoria"
              valor={rotuloCategoriaOuPendente(atleta.categoria)}
            />
            <LinhaInfo
              icone="calendar"
              rotulo="No projeto desde"
              valor={
                atleta.criadoEm ? formatarData(atleta.criadoEm) : "Não informado"
              }
            />
          </Card>

          <Card style={styles.cardStatus}>
            <View style={styles.statusTopo}>
              <Text style={styles.cardTitulo}>Status da inscrição</Text>
              <Badge tone={tomDoStatus(atleta.status)}>
                {rotuloStatus[atleta.status]}
              </Badge>
            </View>
            <Text style={styles.statusMensagem}>
              {mensagemStatus[atleta.status]}
            </Text>
          </Card>
        </View>

        <View style={largo ? styles.coluna : styles.colunaMobile}>
          <SectionHeader titulo="Minha história" />
          <Card style={styles.cardHistoria}>
            {atleta.historia ? (
              <>
                <Text style={styles.aspas}>“</Text>
                <Text style={styles.historia}>{atleta.historia}</Text>
                <View style={styles.autorLinha}>
                  <View style={styles.autorTraco} />
                  <Text style={styles.autor}>{atleta.nomeCompleto}</Text>
                </View>
              </>
            ) : (
              <View style={styles.historiaVazia}>
                <View style={styles.historiaIcone}>
                  <Feather name="edit-3" size={20} color={colors.sun700} />
                </View>
                <Text style={styles.historiaVaziaTitulo}>
                  Sua história ainda não foi contada.
                </Text>
                <Text style={styles.historiaVaziaTexto}>
                  Conte como o bodyboard entrou na sua vida e o que você sonha
                  alcançar no projeto. Você pode editar quando quiser.
                </Text>
              </View>
            )}
          </Card>

          <View style={styles.acoes}>
            <Botao
              variant="primary"
              icon="edit-3"
              onPress={() => router.push("/editar-perfil")}
              fullWidth
              accessibilityLabel="Editar telefone e história do perfil"
            >
              Editar perfil
            </Botao>
            <Botao
              variant="dangerGhost"
              icon="log-out"
              onPress={() => setConfirmandoSaida(true)}
              fullWidth
              accessibilityLabel="Sair da conta"
            >
              Sair da conta
            </Botao>
          </View>

          <Text style={styles.nota}>
            Nome, e-mail, CPF, data de nascimento, categoria e dados dos
            responsáveis são atualizados pela coordenação do projeto.
          </Text>

          <Card style={styles.cardLinks} flat>
            <Pressable
              onPress={abrirSite}
              accessibilityRole="link"
              accessibilityLabel="Abrir site do projeto"
              style={({ pressed }) => [
                styles.link,
                pressed && styles.pressionado,
              ]}
            >
              <Feather name="globe" size={16} color={colors.sun700} />
              <Text style={styles.linkTexto}>Site do projeto</Text>
              <Feather name="external-link" size={14} color={colors.inkSoft} />
            </Pressable>
            <View style={styles.linkDivisor} />
            <Pressable
              onPress={abrirInstagram}
              accessibilityRole="link"
              accessibilityLabel="Abrir Instagram do projeto"
              style={({ pressed }) => [
                styles.link,
                pressed && styles.pressionado,
              ]}
            >
              <Feather name="instagram" size={16} color={colors.sun700} />
              <Text style={styles.linkTexto}>@vencedorespontemetalica</Text>
              <Feather name="external-link" size={14} color={colors.inkSoft} />
            </Pressable>
          </Card>

          <Text style={styles.versao}>Vencedores · Protótipo 0.1.0</Text>
        </View>
      </View>

      <ConfirmDialog
        visivel={confirmandoSaida}
        titulo="Sair da conta?"
        mensagem="Você vai precisar entrar novamente com seu e-mail e senha para acessar o app."
        confirmarLabel="Sair"
        destrutivo
        carregando={saindo}
        onConfirmar={() => void efetivarSaida()}
        onCancelar={() => setConfirmandoSaida(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 22,
  },
  gridLargo: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  coluna: {
    flex: 1,
    minWidth: 0,
    gap: 18,
  },
  colunaMobile: {
    width: "100%",
    gap: 18,
  },
  hero: {
    backgroundColor: colors.ink,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 20,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255,107,24,0.16)",
    top: -130,
    right: -80,
  },
  nome: {
    marginTop: 14,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    textTransform: "uppercase",
    textAlign: "center",
    color: colors.white,
  },
  categoria: {
    marginTop: 4,
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.sun,
    textAlign: "center",
  },
  heroBadges: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 7,
  },
  cardInfo: {
    gap: 14,
    padding: 18,
  },
  cardTitulo: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.2,
    textTransform: "uppercase",
    color: colors.ink,
  },
  infoLinha: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },
  infoIcone: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,107,24,0.11)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextoArea: {
    flex: 1,
    gap: 2,
    paddingTop: 1,
  },
  infoRotulo: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.3,
    textTransform: "uppercase",
    color: colors.inkSoft,
  },
  infoValor: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
  },
  cardStatus: {
    padding: 18,
    gap: 10,
  },
  statusTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  statusMensagem: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  cardHistoria: {
    padding: 22,
    minHeight: 178,
    justifyContent: "center",
  },
  aspas: {
    fontFamily: fonts.display,
    fontSize: 48,
    lineHeight: 40,
    color: colors.sun,
  },
  historia: {
    marginTop: -4,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.inkMuted,
  },
  autorLinha: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  autorTraco: {
    width: 20,
    height: 1,
    backgroundColor: colors.sun,
  },
  autor: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.inkSoft,
  },
  historiaVazia: {
    alignItems: "flex-start",
    gap: 7,
  },
  historiaIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,107,24,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  historiaVaziaTitulo: {
    fontFamily: fonts.display,
    fontSize: 21,
    lineHeight: 25,
    textTransform: "uppercase",
    color: colors.ink,
  },
  historiaVaziaTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  acoes: {
    gap: 10,
  },
  nota: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 16,
    color: colors.inkSoft,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  cardLinks: {
    padding: 0,
    overflow: "hidden",
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  linkDivisor: {
    height: 1,
    backgroundColor: colors.inkLine,
    marginHorizontal: 16,
  },
  linkTexto: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.inkMuted,
  },
  pressionado: {
    opacity: 0.65,
  },
  versao: {
    fontFamily: fonts.medium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.inkSoft,
    textAlign: "center",
  },
});
