import Feather from "@expo/vector-icons/Feather";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { useAuth } from "@/lib/auth";
import { rotuloCategoriaOuPendente } from "@/lib/categorias";
import { mensagemErroDados } from "@/lib/errors";
import { formatarTelefoneParcial } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { Atleta } from "@/lib/types";
import { colors, fonts, layout, radius } from "@/theme";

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
      router.replace("/(tabs)/perfil");
    }
  };

  const salvar = async () => {
    if (salvando) return;

    const digitos = telefone.replace(/\D/g, "");
    if (digitos.length < 10) {
      setErro("Informe um telefone com DDD, por exemplo (85) 90000-0000.");
      return;
    }
    if (historia.length > 600) {
      setErro("Sua história pode ter no máximo 600 caracteres.");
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
          ? "Sua sessão expirou. Saia e entre novamente para atualizar o perfil."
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
    <View style={styles.tela}>
      <View style={[styles.barra, { paddingTop: insets.top + 8 }]}>
        <View style={styles.barraConteudo}>
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar para o perfil"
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
            { paddingBottom: insets.bottom + 34 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.conteudo}>
            <View style={styles.identidade}>
              <Avatar
                nome={atleta.nomeCompleto}
                foto={atleta.foto}
                size={66}
                borda
              />
              <View style={styles.identidadeTexto}>
                <Text style={styles.nome}>{atleta.nomeCompleto}</Text>
                <Text style={styles.categoria}>
                  {rotuloCategoriaOuPendente(atleta.categoria)}
                </Text>
                <Text style={styles.email}>{atleta.email}</Text>
              </View>
            </View>

            <Card style={styles.formCard}>
              <Text style={styles.formTitulo}>Contato e história</Text>
              <Text style={styles.formDescricao}>
                Você pode atualizar seu telefone e contar um pouco da sua
                trajetória. A foto atual será mantida.
              </Text>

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

              <View style={styles.historiaCampo}>
                <View style={styles.contadorLinha}>
                  <Text style={styles.contador}>
                    {historia.length}/600
                  </Text>
                </View>
                <CampoTexto
                  label="Minha história"
                  valor={historia}
                  onChangeText={(valor) => {
                    setHistoria(valor.slice(0, 600));
                    if (erro) setErro(null);
                    if (sucesso) setSucesso(false);
                  }}
                  placeholder="Conte como o bodyboard entrou na sua vida, o que você aprendeu no projeto e quais são seus sonhos..."
                  icone="edit-3"
                  multiline
                  maxLength={600}
                  editable={!salvando}
                />
              </View>

              <View style={styles.fotoNota}>
                <Feather name="camera" size={15} color={colors.sun700} />
                <Text style={styles.fotoNotaTexto}>
                  A foto de perfil não é alterada por aqui. Se precisar trocar,
                  fale com a coordenação.
                </Text>
              </View>

              {erro ? (
                <AvisoInline tone="error">{erro}</AvisoInline>
              ) : null}
              {sucesso ? (
                <AvisoInline tone="success">
                  Perfil atualizado. Voltando para a sua página...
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
                  Salvar alterações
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
                Nome, e-mail, CPF, data de nascimento, categoria e responsáveis
                continuam sendo atualizados pela coordenação.
              </Text>
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  flex: {
    flex: 1,
  },
  barra: {
    backgroundColor: colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: colors.inkLine,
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
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inkLine,
  },
  pressionado: {
    opacity: 0.65,
  },
  barraTitulo: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: colors.inkMuted,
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
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: layout.padding,
    paddingTop: 20,
    gap: 18,
  },
  identidade: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    padding: 18,
  },
  identidadeTexto: {
    flex: 1,
    gap: 2,
  },
  nome: {
    fontFamily: fonts.display,
    fontSize: 21,
    lineHeight: 24,
    textTransform: "uppercase",
    color: colors.white,
  },
  categoria: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.sun,
  },
  email: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.whiteMuted,
  },
  formCard: {
    gap: 16,
    padding: 20,
  },
  formTitulo: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    textTransform: "uppercase",
    color: colors.ink,
  },
  formDescricao: {
    marginTop: -8,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  historiaCampo: {
    position: "relative",
  },
  contadorLinha: {
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1,
  },
  contador: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.inkSoft,
  },
  fotoNota: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,107,24,0.09)",
    padding: 12,
  },
  fotoNotaTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  acoes: {
    gap: 10,
    marginTop: 2,
  },
  nota: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 16,
    color: colors.inkSoft,
    textAlign: "center",
  },
});
