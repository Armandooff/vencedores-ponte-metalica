import Feather from "@expo/vector-icons/Feather";
import { useEffect, useState, type ComponentProps } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";

import { Botao } from "@/components/ui/Botao";
import { Card } from "@/components/ui/Card";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { onboardingJaVisto, marcarOnboardingVisto } from "@/lib/onboarding";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, type Cores } from "@/theme";

type Passo = {
  icone: ComponentProps<typeof Feather>["name"];
  titulo: string;
  texto: string;
};

const PASSOS: Passo[] = [
  {
    icone: "calendar",
    titulo: "Agenda",
    texto: "Veja os próximos encontros, horários e locais.",
  },
  {
    icone: "check-circle",
    titulo: "Confirme presença",
    texto: "Avise a coordenação que você vai participar do encontro.",
  },
  {
    icone: "map",
    titulo: "Trilha",
    texto: "Acompanhe as 30 fases e marque cada uma ao concluir.",
  },
];

export function OnboardingIntro() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const [visivel, setVisivel] = useState(false);
  const [passo, setPasso] = useState(0);

  useEffect(() => {
    let ativo = true;

    onboardingJaVisto()
      .then((visto) => {
        if (ativo && !visto) setVisivel(true);
      })
      .catch(() => undefined);

    return () => {
      ativo = false;
    };
  }, []);

  const fechar = () => {
    setVisivel(false);
    void marcarOnboardingVisto();
  };

  const avancar = () => {
    if (passo === PASSOS.length - 1) {
      fechar();
      return;
    }
    setPasso((atual) => atual + 1);
  };

  const atual = PASSOS[passo];

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={fechar}
      statusBarTranslucent
      accessibilityLabel="Como funciona o app"
      accessibilityViewIsModal
    >
      <View style={styles.fundo}>
        <View style={styles.card}>
          <View style={styles.topo}>
            <Text style={styles.kicker}>COMO FUNCIONA</Text>
            <Pressable
              onPress={fechar}
              accessibilityRole="button"
              accessibilityLabel="Pular introdução"
              hitSlop={8}
              style={({ pressed }) => [
                styles.pular,
                pressed && styles.pressionado,
              ]}
            >
              <Text style={styles.pularTexto}>Pular</Text>
            </Pressable>
          </View>

          <View
            style={styles.conteudo}
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Passo ${passo + 1} de ${PASSOS.length}: ${atual.titulo}`}
          >
            <View style={styles.icone}>
              <Feather name={atual.icone} size={25} color={colors.sun700} />
            </View>
            <Text style={styles.titulo} accessibilityRole="header">
              {atual.titulo}
            </Text>
            <Text style={styles.texto}>{atual.texto}</Text>
          </View>

          <View style={styles.passos} aria-hidden>
            {PASSOS.map((item, indice) => (
              <View
                key={item.titulo}
                style={[
                  styles.ponto,
                  indice === passo ? styles.pontoAtivo : null,
                ]}
              />
            ))}
          </View>

          <View style={styles.acoes}>
            {passo > 0 ? (
              <Botao
                variant="secondary"
                onPress={() => setPasso((atualPasso) => atualPasso - 1)}
                style={styles.acaoSecundaria}
                accessibilityLabel="Voltar para o passo anterior"
              >
                Voltar
              </Botao>
            ) : null}
            <Botao
              variant="primary"
              onPress={avancar}
              style={styles.acaoPrincipal}
              accessibilityLabel={
                passo === PASSOS.length - 1
                  ? "Concluir introdução"
                  : "Avançar para o próximo passo"
              }
            >
              {passo === PASSOS.length - 1 ? "Entendi" : "Avançar"}
            </Botao>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function PassosComoFunciona() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

  return (
    <View style={styles.lista}>
      {PASSOS.map((passo) => (
        <Card key={passo.titulo} style={styles.passoCard}>
          <View style={styles.passoIcone}>
            <Feather name={passo.icone} size={20} color={colors.sun700} />
          </View>
          <View style={styles.passoTextoArea}>
            <Text style={styles.passoTitulo}>{passo.titulo}</Text>
            <Text style={styles.passoTexto}>{passo.texto}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    fundo: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.66)",
      alignItems: "center",
      justifyContent: "center",
      padding: 18,
    },
    card: {
      width: "100%",
      maxWidth: 420,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 20,
      padding: 20,
      gap: 16,
      shadowColor: colors.brandInk,
      shadowOpacity: 0.3,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
      elevation: 10,
    },
    topo: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 44,
    },
    kicker: {
      fontFamily: fonts.semibold,
      fontSize: 10,
      letterSpacing: 1.2,
      color: colors.inkMuted,
    },
    pular: {
      minHeight: 44,
      minWidth: 44,
      alignItems: "flex-end",
      justifyContent: "center",
    },
    pularTexto: {
      fontFamily: fonts.semibold,
      fontSize: 13,
      color: colors.sun700,
    },
    pressionado: {
      opacity: 0.65,
    },
    conteudo: {
      alignItems: "center",
      gap: 7,
      paddingHorizontal: 6,
    },
    icone: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.sunSoft,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 2,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: -0.3,
      color: colors.ink,
      textAlign: "center",
    },
    texto: {
      maxWidth: 300,
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 21,
      color: colors.inkMuted,
      textAlign: "center",
    },
    passos: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 10,
    },
    ponto: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.lineStrong,
    },
    pontoAtivo: {
      width: 20,
      backgroundColor: colors.sun,
    },
    acoes: {
      flexDirection: "row",
      gap: 8,
    },
    acaoPrincipal: {
      flex: 1,
    },
    acaoSecundaria: {
      flex: 1,
    },
    lista: {
      gap: 10,
    },
    passoCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      padding: 14,
    },
    passoIcone: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.sunSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    passoTextoArea: {
      flex: 1,
      gap: 2,
    },
    passoTitulo: {
      fontFamily: fonts.semibold,
      fontSize: 15,
      lineHeight: 20,
      color: colors.ink,
    },
    passoTexto: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 19,
      color: colors.inkMuted,
    },
  });
