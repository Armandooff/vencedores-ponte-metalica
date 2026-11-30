import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState, type ComponentRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { useAuth } from "@/lib/auth";
import {
  CADASTRO_URL,
  INSTAGRAM_URL,
  SITE_URL,
} from "@/lib/supabase";
import { colors, fonts, radius } from "@/theme";

async function abrirNoNavegador(url: string) {
  await WebBrowser.openBrowserAsync(url).catch(() => undefined);
}

export default function Login() {
  const { atleta, estado, aviso, entrar, limparAviso } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const largo = width >= 980;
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
      setErro("Preencha seu e-mail e sua senha para entrar.");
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

  const formulario = (
    <View style={styles.formulario}>
      <Text style={styles.formTitulo}>Entrar no app</Text>

      <CampoTexto
        label="E-mail"
        valor={email}
        onChangeText={(texto) => {
          setEmail(texto);
          if (erro) setErro(null);
        }}
        placeholder="voce@email.com"
        icone="mail"
        dark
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
        dark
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
            accessibilityLabel={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            style={({ pressed }) => [
              styles.olho,
              pressed && styles.pressionado,
            ]}
            hitSlop={4}
          >
            <Feather
              name={mostrarSenha ? "eye-off" : "eye"}
              size={18}
              color={colors.whiteMuted}
            />
          </Pressable>
        }
      />

      {mensagemExibida ? (
        <View
          style={styles.alerta}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <Feather
            name={ehAdmin ? "shield" : "alert-circle"}
            size={18}
            color="#FFB4A8"
          />
          <View style={styles.alertaTextoArea}>
            {ehAdmin ? (
              <Text style={styles.alertaTitulo}>Conta da coordenação</Text>
            ) : null}
            <Text style={styles.alertaTexto}>{mensagemExibida}</Text>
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
                <Text style={styles.alertaLinkTexto}>Ir para o site</Text>
                <Feather name="arrow-right" size={13} color={colors.sun} />
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      <Botao
        variant="primary"
        icon="arrow-right"
        iconPosition="right"
        loading={enviando}
        onPress={() => void enviar()}
        fullWidth
        accessibilityLabel="Entrar no app"
      >
        Entrar
      </Botao>
    </View>
  );

  const cadastro = (
    <Pressable
      onPress={() => void abrirNoNavegador(CADASTRO_URL)}
      accessibilityRole="link"
      accessibilityLabel="Fazer inscrição de atleta no site"
      style={({ pressed }) => [
        styles.cadastro,
        pressed && styles.pressionado,
      ]}
    >
      <View style={styles.cadastroTextoArea}>
        <Text style={styles.cadastroTitulo}>Ainda não tem conta?</Text>
        <Text style={styles.cadastroTexto}>
          A inscrição de atleta é feita pelo site oficial.
        </Text>
      </View>
      <View style={styles.cadastroAcao}>
        <Text style={styles.cadastroAcaoTexto}>Inscrever-se</Text>
        <Feather name="external-link" size={14} color={colors.sun} />
      </View>
    </Pressable>
  );

  const rodape = (
    <View style={styles.rodape}>
      <Pressable
        onPress={() => void abrirNoNavegador(INSTAGRAM_URL)}
        accessibilityRole="link"
        accessibilityLabel="Abrir Instagram do projeto"
        style={({ pressed }) => [
          styles.rodapeLink,
          pressed && styles.pressionado,
        ]}
      >
        <Feather name="instagram" size={14} color={colors.whiteMuted} />
        <Text style={styles.rodapeTexto}>@vencedorespontemetalica</Text>
      </Pressable>
      <Text style={styles.rodapeLocal}>
        Praia de Iracema · Fortaleza · CE
      </Text>
    </View>
  );

  const chamada = (
    <View style={largo ? styles.heroLargo : styles.hero}>
      <View style={styles.kickerLinha}>
        <View style={styles.kickerTraco} />
        <Text style={styles.kicker}>Área do atleta</Text>
      </View>
      <Text style={[styles.titulo, largo && styles.tituloLargo]}>
        Aqui a sua{"\n"}
        <Text style={styles.tituloDestaque}>evolução</Text>{"\n"}
        continua.
      </Text>
      <Text style={[styles.subtitulo, largo && styles.subtituloLargo]}>
        Acompanhe treinos, novidades e o status da sua inscrição. O mesmo
        acesso do site, agora no seu bolso.
      </Text>
    </View>
  );

  if (largo) {
    return (
      <View style={styles.tela}>
        <StatusBar style="light" />
        <View style={styles.desktop}>
          <View style={styles.visual}>
            <Image
              source={require("../../assets/images/comunidade.jpg")}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={300}
              accessibilityLabel="Famílias e atletas do projeto na praia"
            />
            <LinearGradient
              colors={[
                "rgba(10,10,11,0.25)",
                "rgba(10,10,11,0.55)",
                "rgba(10,10,11,0.96)",
              ]}
              locations={[0, 0.48, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.visualConteudo}>
              <Logo variant="light" size="lg" />
              <View style={styles.visualBaixo}>
                {chamada}
                <View style={styles.visualNota}>
                  <View style={styles.visualNotaTraco} />
                  <Text style={styles.visualNotaTexto}>
                    Uma comunidade que cresce junto com o mar.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.painelForm}>
            <KeyboardAvoidingView
              style={styles.flex}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <ScrollView
                contentContainerStyle={[
                  styles.painelFormScroll,
                  {
                    paddingTop: insets.top + 32,
                    paddingBottom: insets.bottom + 32,
                  },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.painelFormConteudo}>
                  {formulario}
                  {cadastro}
                  {rodape}
                  <Text style={styles.prototipo}>
                    Protótipo do app · dados do projeto Vencedores
                  </Text>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0A0A0B", "#111114", "#281307"]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: insets.top + 30,
              paddingBottom: insets.bottom + 30,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.conteudo}>
            <Logo variant="light" size="lg" />
            {chamada}
            {formulario}
            {cadastro}
            {rodape}
            <Text style={styles.prototipo}>
              Protótipo do app · dados do projeto Vencedores
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.ink,
    overflow: "hidden",
  },
  flex: {
    flex: 1,
  },
  glow: {
    position: "absolute",
    width: 460,
    height: 460,
    borderRadius: 230,
    backgroundColor: "rgba(255,107,24,0.13)",
    top: -170,
    right: -180,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  conteudo: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: 28,
  },
  desktop: {
    flex: 1,
    flexDirection: "row",
  },
  visual: {
    flex: 1,
    backgroundColor: colors.ink,
    overflow: "hidden",
  },
  visualConteudo: {
    flex: 1,
    padding: 46,
    justifyContent: "space-between",
  },
  visualBaixo: {
    maxWidth: 540,
    gap: 22,
  },
  visualNota: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.18)",
    paddingTop: 16,
  },
  visualNotaTraco: {
    width: 28,
    height: 2,
    backgroundColor: colors.sun,
  },
  visualNotaTexto: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.whiteMuted,
  },
  painelForm: {
    width: 560,
    maxWidth: "48%",
    backgroundColor: "#0C0C0D",
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.08)",
  },
  painelFormScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 42,
  },
  painelFormConteudo: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: 22,
  },
  hero: {
    marginTop: 6,
  },
  heroLargo: {
    marginTop: 0,
  },
  kickerLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  kickerTraco: {
    width: 26,
    height: 1,
    backgroundColor: colors.sun,
  },
  kicker: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2.4,
    textTransform: "uppercase",
    color: colors.sun,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: 43,
    lineHeight: 45,
    textTransform: "uppercase",
    color: colors.white,
    letterSpacing: 0.4,
  },
  tituloLargo: {
    fontSize: 58,
    lineHeight: 60,
  },
  tituloDestaque: {
    color: colors.sun,
  },
  subtitulo: {
    marginTop: 13,
    maxWidth: 390,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.whiteMuted,
  },
  subtituloLargo: {
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 460,
  },
  formulario: {
    gap: 15,
  },
  formTitulo: {
    fontFamily: fonts.display,
    fontSize: 25,
    lineHeight: 28,
    textTransform: "uppercase",
    color: colors.white,
    letterSpacing: 0.3,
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
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 180, 168, 0.35)",
    backgroundColor: "rgba(255, 107, 24, 0.12)",
    borderRadius: radius.md,
    padding: 13,
  },
  alertaTextoArea: {
    flex: 1,
    gap: 3,
  },
  alertaTitulo: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#FFB4A8",
  },
  alertaTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: "#FFE6D9",
  },
  alertaLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 44,
    alignSelf: "flex-start",
  },
  alertaLinkTexto: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.sun,
    textDecorationLine: "underline",
  },
  cadastro: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    backgroundColor: "rgba(255,255,255,0.045)",
    borderRadius: radius.lg,
    padding: 16,
  },
  cadastroTextoArea: {
    flex: 1,
    gap: 3,
  },
  cadastroTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.white,
  },
  cadastroTexto: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.whiteMuted,
  },
  cadastroAcao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 44,
  },
  cadastroAcaoTexto: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.sun,
  },
  rodape: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.10)",
    paddingTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  rodapeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
  },
  rodapeTexto: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.whiteMuted,
  },
  rodapeLocal: {
    fontFamily: fonts.medium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.whiteMuted,
  },
  prototipo: {
    textAlign: "center",
    fontFamily: fonts.regular,
    fontSize: 10,
    color: "rgba(255,255,255,0.55)",
  },
});
