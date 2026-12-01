import Feather from "@expo/vector-icons/Feather";
import { Redirect } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState, type ComponentRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Botao } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/CampoTexto";
import { BrandLoading } from "@/components/ui/Estados";
import { Logo } from "@/components/ui/Logo";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useAuth } from "@/lib/auth";
import { AJUDA_URL, CADASTRO_URL, SITE_URL } from "@/lib/supabase";
import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, shadowCard, type Cores } from "@/theme";

async function abrirNoNavegador(url: string) {
  await WebBrowser.openBrowserAsync(url).catch(() => undefined);
}

export default function Login() {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { atleta, estado, aviso, entrar, limparAviso } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const largo = width >= 720;
  const senhaRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (estado === "atleta" && atleta) {
    return <Redirect href="/(tabs)" />;
  }

  const enviar = async () => {
    if (enviando) return;

    const emailLimpo = email.trim();
    if (!emailLimpo || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }

    setErro(null);
    limparAviso();
    setEnviando(true);
    const resultado = await entrar(emailLimpo, senha);
    setEnviando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
    }
  };

  const mensagemExibida = erro ?? aviso?.mensagem ?? null;
  const ehAdmin = aviso?.codigo === "admin";

  return (
    <View style={styles.tela} role="main">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: insets.top + 16,
              paddingBottom: insets.bottom + 16,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.painel, largo && styles.painelLargo]}>
            <Logo size="sm" />

            <View style={styles.cabecalho}>
              <Text style={styles.titulo} accessibilityRole="header">
                Entrar
              </Text>
              <Text style={styles.subtitulo}>Use sua conta de atleta.</Text>
            </View>

            <View style={styles.formulario}>
              <CampoTexto
                label="E-mail"
                valor={email}
                onChangeText={(texto) => {
                  setEmail(texto);
                  if (erro) setErro(null);
                }}
                placeholder="voce@email.com"
                icone="mail"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => senhaRef.current?.focus()}
              />

              <CampoTexto
                label="Senha"
                valor={senha}
                onChangeText={(texto) => {
                  setSenha(texto);
                  if (erro) setErro(null);
                }}
                placeholder="Sua senha"
                icone="lock"
                inputRef={senhaRef}
                autoCapitalize="none"
                autoComplete="current-password"
                autoCorrect={false}
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => void enviar()}
                secureTextEntry={!mostrarSenha}
                rightElement={
                  <Pressable
                    onPress={() => setMostrarSenha((valor) => !valor)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                    style={({ pressed }) => [
                      styles.olho,
                      pressed && styles.pressionado,
                    ]}
                    hitSlop={4}
                  >
                    <Feather
                      name={mostrarSenha ? "eye-off" : "eye"}
                      size={18}
                      color={colors.inkSoft}
                    />
                  </Pressable>
                }
              />

              {mensagemExibida ? (
                <View
                  style={[
                    styles.alerta,
                    ehAdmin ? styles.alertaAdmin : styles.alertaErro,
                  ]}
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  <Feather
                    name={ehAdmin ? "shield" : "alert-circle"}
                    size={17}
                    color={ehAdmin ? colors.warning : colors.danger}
                    style={styles.alertaIcone}
                  />
                  <View style={styles.alertaTextoArea}>
                    {ehAdmin ? (
                      <Text style={styles.alertaTitulo}>
                        Conta da coordenação
                      </Text>
                    ) : null}
                    <Text
                      style={[
                        styles.alertaTexto,
                        { color: ehAdmin ? colors.warning : colors.danger },
                      ]}
                    >
                      {mensagemExibida}
                    </Text>
                    {ehAdmin ? (
                      <Pressable
                        onPress={() => void abrirNoNavegador(SITE_URL)}
                        accessibilityRole="link"
                        accessibilityLabel="Abrir o site no navegador"
                        style={({ pressed }) => [
                          styles.alertaLink,
                          pressed && styles.pressionado,
                        ]}
                      >
                        <Text style={styles.alertaLinkTexto}>Abrir o site</Text>
                        <Feather
                          name="external-link"
                          size={13}
                          color={colors.warning}
                        />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              ) : null}

              <Botao
                variant="primary"
                loading={enviando}
                onPress={() => void enviar()}
                fullWidth
                accessibilityLabel="Entrar no app"
              >
                Entrar
              </Botao>
            </View>

            <View style={styles.links}>
              <Pressable
                onPress={() => void abrirNoNavegador(CADASTRO_URL)}
                accessibilityRole="link"
                accessibilityLabel="Ainda não tem conta? Inscreva-se no site"
                style={({ pressed }) => [
                  styles.linkLinha,
                  pressed && styles.pressionado,
                ]}
              >
                <Text style={styles.linkTexto}>
                  Ainda não tem conta?{" "}
                  <Text style={styles.linkAcao}>Inscreva-se no site</Text>
                </Text>
                <Feather
                  name="external-link"
                  size={13}
                  color={colors.sun700}
                />
              </Pressable>

              <Pressable
                onPress={() => void abrirNoNavegador(AJUDA_URL)}
                accessibilityRole="link"
                accessibilityLabel="Precisa de ajuda?"
                style={({ pressed }) => [
                  styles.linkLinha,
                  styles.linkAjuda,
                  pressed && styles.pressionado,
                ]}
              >
                <Feather
                  name="help-circle"
                  size={15}
                  color={colors.inkMuted}
                />
                <Text style={styles.ajudaTexto}>Precisa de ajuda?</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: colors.background,
    },
    flex: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    painel: {
      width: "100%",
      maxWidth: 420,
      alignSelf: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 24,
      padding: 22,
      gap: 20,
      ...shadowCard,
    },
    painelLargo: {
      maxWidth: 440,
      padding: 30,
      gap: 22,
    },
    cabecalho: {
      gap: 3,
    },
    titulo: {
      fontFamily: fonts.semibold,
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.5,
      color: colors.ink,
    },
    subtitulo: {
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: colors.inkMuted,
    },
    formulario: {
      gap: 14,
    },
    olho: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 22,
    },
    pressionado: {
      opacity: 0.65,
    },
    alerta: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      borderWidth: 1,
      borderRadius: 10,
      padding: 10,
    },
    alertaErro: {
      backgroundColor: colors.dangerBg,
      borderColor: colors.dangerLine,
    },
    alertaAdmin: {
      backgroundColor: colors.warningBg,
      borderColor: colors.warningLine,
    },
    alertaIcone: {
      marginTop: 1,
    },
    alertaTextoArea: {
      flex: 1,
      gap: 2,
    },
    alertaTitulo: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.warning,
    },
    alertaTexto: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 19,
    },
    alertaLink: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      minHeight: 44,
    },
    alertaLinkTexto: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.warning,
      textDecorationLine: "underline",
    },
    links: {
      gap: 0,
    },
    linkLinha: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      minHeight: 44,
      flexWrap: "wrap",
    },
    linkTexto: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 19,
      color: colors.inkMuted,
    },
    linkAcao: {
      fontFamily: fonts.semibold,
      color: colors.sun700,
    },
    linkAjuda: {
      justifyContent: "center",
      gap: 6,
    },
    ajudaTexto: {
      fontFamily: fonts.medium,
      fontSize: 13,
      color: colors.inkMuted,
    },
  });
