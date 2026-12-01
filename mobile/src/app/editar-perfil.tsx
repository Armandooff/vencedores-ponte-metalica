import Feather from "@expo/vector-icons/Feather";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/ui/Avatar";
import { Botao } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/CampoTexto";
import { Card } from "@/components/ui/Card";
import { AvisoInline, BrandLoading } from "@/components/ui/Estados";
import { PressableFoco as Pressable } from "@/components/ui/PressableFoco";
import { useAuth } from "@/lib/auth";
import { rotuloCategoriaOuPendente } from "@/lib/categorias";
import { mensagemErroDados } from "@/lib/errors";
import { formatarTelefoneParcial } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { useEstilos, useTheme } from "@/lib/theme";
import type { Atleta } from "@/lib/types";
import { fonts, layout, type Cores } from "@/theme";

export default function EditarPerfil() {
  const { atleta, estado } = useAuth();

  if (estado === "carregando") {
    return <BrandLoading />;
  }

  if (!atleta) {
    return <Redirect href="/login" />;
  }

  return <FormularioEditarPerfil atleta={atleta} />;
}

function FormularioEditarPerfil({ atleta }: { atleta: Atleta }) {
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);
  const { recarregarAtleta } = useAuth();
  const insets = useSafeAreaInsets();
  const [telefone, setTelefone] = useState(atleta.telefone);
  const [historia, setHistoria] = useState(atleta.historia ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const voltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/configuracoes");
    }
  };

  const salvar = async () => {
    if (salvando) return;

    const digitos = telefone.replace(/\D/g, "");
    if (digitos.length < 10) {
      setErro("Informe um telefone com DDD.");
      return;
    }
    if (historia.length > 600) {
      setErro("A história pode ter até 600 caracteres.");
      return;
    }

    setErro(null);
    setSucesso(false);
    setSalvando(true);

    const { error } = await supabase.rpc("atualizar_meu_perfil", {
      p_telefone: digitos,
      p_historia: historia.trim().length > 0 ? historia.trim() : null,
      p_foto_url: atleta.foto ?? null,
    });

    if (error) {
      console.error("[Supabase] atualizar perfil:", error.message);
      setErro(
        error.message.toLowerCase().includes("não autenticado")
          ? "Sua sessão expirou. Entre novamente para atualizar o perfil."
          : mensagemErroDados(error),
      );
      setSalvando(false);
      return;
    }

    await recarregarAtleta();
    setSalvando(false);
    setSucesso(true);

    timer.current = setTimeout(() => {
      voltar();
    }, 1000);
  };

  return (
    <View style={styles.tela} role="main">
      <View
        style={[
          styles.barra,
          { paddingTop: Platform.OS === "web" ? 10 : insets.top + 6 },
        ]}
      >
        <View style={styles.barraConteudo}>
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar para configurações"
            hitSlop={8}
            style={({ pressed }) => [
              styles.voltar,
              pressed && styles.pressionado,
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.barraTitulo} accessibilityRole="header">
            Editar perfil
          </Text>
          <View style={styles.barraEspaco} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.conteudo}>
            <View style={styles.identidade}>
              <Avatar
                nome={atleta.nomeCompleto}
                foto={atleta.foto}
                size={44}
              />
              <View style={styles.identidadeTexto}>
                <Text style={styles.nome}>{atleta.nomeCompleto}</Text>
                <Text style={styles.categoria}>
                  {rotuloCategoriaOuPendente(atleta.categoria)}
                </Text>
              </View>
            </View>

            <Card style={styles.formCard}>
              <CampoTexto
                label="Telefone / WhatsApp"
                valor={formatarTelefoneParcial(telefone)}
                onChangeText={(valor) => {
                  setTelefone(valor);
                  if (erro) setErro(null);
                  if (sucesso) setSucesso(false);
                }}
                placeholder="(85) 90000-0000"
                icone="phone"
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                maxLength={16}
                editable={!salvando}
                accessibilityHint="Informe DDD e número."
              />

              <View style={styles.campoHistoria}>
                <CampoTexto
                  label="Minha história"
                  valor={historia}
                  onChangeText={(valor) => {
                    setHistoria(valor.slice(0, 600));
                    if (erro) setErro(null);
                    if (sucesso) setSucesso(false);
                  }}
                  placeholder="Escreva um pouco sobre você."
                  icone="edit-3"
                  multiline
                  maxLength={600}
                  editable={!salvando}
                />
                <Text style={styles.contador}>{historia.length}/600</Text>
              </View>

              <View style={styles.fotoNota}>
                <Feather name="camera" size={14} color={colors.inkSoft} />
                <Text style={styles.fotoNotaTexto}>
                  A foto de perfil é atualizada pela coordenação.
                </Text>
              </View>

              {erro ? (
                <AvisoInline tone="error">{erro}</AvisoInline>
              ) : null}
              {sucesso ? (
                <AvisoInline tone="success">
                  Perfil atualizado.
                </AvisoInline>
              ) : null}

              <View style={styles.acoes}>
                <Botao
                  variant="primary"
                  icon="check"
                  loading={salvando}
                  disabled={sucesso}
                  onPress={() => void salvar()}
                  fullWidth
                  accessibilityLabel="Salvar alterações do perfil"
                >
                  Salvar
                </Botao>
                <Botao
                  variant="ghost"
                  onPress={voltar}
                  disabled={salvando}
                  fullWidth
                  accessibilityLabel="Cancelar edição"
                >
                  Cancelar
                </Botao>
              </View>

              <Text style={styles.nota}>
                Nome, e-mail e categoria são atualizados pela coordenação.
              </Text>
            </Card>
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
  barra: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 8,
  },
  barraConteudo: {
    width: "100%",
    maxWidth: 720,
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
  },
  pressionado: {
    opacity: 0.65,
  },
  barraTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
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
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: layout.padding,
    paddingTop: 10,
    gap: 12,
  },
  identidade: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 2,
  },
  identidadeTexto: {
    flex: 1,
    gap: 1,
  },
  nome: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  categoria: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  formCard: {
    gap: 12,
    padding: 14,
  },
  campoHistoria: {
    gap: 2,
  },
  contador: {
    alignSelf: "flex-end",
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.inkMuted,
  },
  fotoNota: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  fotoNotaTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  acoes: {
    gap: 8,
    marginTop: 2,
  },
  nota: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkMuted,
    textAlign: "center",
  },
  });
