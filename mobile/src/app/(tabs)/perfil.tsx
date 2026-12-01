import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, tomDoStatus } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopBar } from "@/components/ui/TopBar";
import { useAuth } from "@/lib/auth";
import {
  rotuloCategoriaOuPendente,
  rotuloStatus,
} from "@/lib/categorias";
import { formatarData, mascararTelefone } from "@/lib/format";
import { colors, fonts } from "@/theme";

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

  return (
    <Screen>
      <TopBar mostrarAvatar={false} />
      <PageHeader titulo="Perfil" />

      <View style={[styles.grade, largo && styles.gradeLargo]}>
        <View style={[styles.coluna, largo && styles.colunaLarga]}>
          <Card style={styles.identidade}>
            <Avatar
              nome={atleta.nomeCompleto}
              foto={atleta.foto}
              size={56}
            />
            <View style={styles.identidadeTexto}>
              <Text style={styles.nome}>{atleta.nomeCompleto}</Text>
              <View style={styles.chips}>
                <Badge tone={tomDoStatus(atleta.status)} dot>
                  {rotuloStatus[atleta.status]}
                </Badge>
                <Badge tone="neutral">
                  {rotuloCategoriaOuPendente(atleta.categoria)}
                </Badge>
              </View>
            </View>
          </Card>

          <View style={styles.secao}>
            <SectionHeader titulo="Dados" />
            <Card flat style={styles.cardDados}>
              <LinhaInfo
                icone="mail"
                rotulo="E-mail"
                valor={atleta.email || "Não informado"}
              />
              <View style={styles.divisor} />
              <LinhaInfo
                icone="phone"
                rotulo="Telefone / WhatsApp"
                valor={
                  atleta.telefone
                    ? mascararTelefone(atleta.telefone)
                    : "Não informado"
                }
              />
              <View style={styles.divisor} />
              <LinhaInfo
                icone="award"
                rotulo="Categoria"
                valor={rotuloCategoriaOuPendente(atleta.categoria)}
              />
              <View style={styles.divisor} />
              <LinhaInfo
                icone="calendar"
                rotulo="No projeto desde"
                valor={
                  atleta.criadoEm
                    ? formatarData(atleta.criadoEm)
                    : "Não informado"
                }
              />
            </Card>
          </View>
        </View>

        <View style={[styles.coluna, largo && styles.colunaLarga]}>
          <View style={styles.secao}>
            <SectionHeader
              titulo="Minha história"
              acaoLabel="Editar"
              onAcao={() => router.push("/editar-perfil")}
            />
            <Card style={styles.cardHistoria}>
              {atleta.historia ? (
                <Text style={styles.historia}>{atleta.historia}</Text>
              ) : (
                <Text style={styles.historiaVazia}>
                  Nenhuma história adicionada.
                </Text>
              )}
            </Card>
          </View>

          <View style={styles.acoes}>
            <Botao
              variant="primary"
              icon="edit-3"
              onPress={() => router.push("/editar-perfil")}
              fullWidth
              accessibilityLabel="Editar perfil: telefone e história"
            >
              Editar perfil
            </Botao>
            <Pressable
              onPress={() => setConfirmandoSaida(true)}
              accessibilityRole="button"
              accessibilityLabel="Sair da conta"
              style={({ pressed }) => [
                styles.sair,
                pressed && styles.pressionado,
              ]}
            >
              <Feather name="log-out" size={16} color={colors.danger} />
              <Text style={styles.sairTexto}>Sair da conta</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <ConfirmDialog
        visivel={confirmandoSaida}
        titulo="Sair da conta?"
        mensagem="Você vai precisar entrar novamente com seu e-mail e senha."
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
  grade: {
    gap: 16,
  },
  gradeLargo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
  },
  coluna: {
    minWidth: 0,
    gap: 14,
  },
  colunaLarga: {
    flex: 1,
  },
  identidade: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  identidadeTexto: {
    flex: 1,
    gap: 5,
  },
  nome: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  secao: {
    gap: 0,
  },
  cardDados: {
    padding: 0,
    overflow: "hidden",
  },
  infoLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  infoIcone: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,107,24,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextoArea: {
    flex: 1,
    gap: 1,
  },
  infoRotulo: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.inkMuted,
  },
  infoValor: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  divisor: {
    height: 1,
    backgroundColor: colors.line,
    marginLeft: 49,
  },
  cardHistoria: {
    minHeight: 100,
    justifyContent: "center",
  },
  historia: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkMuted,
  },
  historiaVazia: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  acoes: {
    gap: 6,
  },
  sair: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    borderRadius: 12,
  },
  sairTexto: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.danger,
  },
  pressionado: {
    opacity: 0.65,
  },
});
