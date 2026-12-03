import Feather from "@expo/vector-icons/Feather";
import { Redirect, router } from "expo-router";
import {
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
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
import { EscolhaFotoDialog } from "@/components/ui/EscolhaFotoDialog";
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

const TAMANHO_MAXIMO = 8 * 1024 * 1024;
const TAMANHO_MAXIMO_SAIDA = 2 * 1024 * 1024;
const LADO_FOTO = 512;

type OrigemFoto = "camera" | "galeria";

const ALFABETO_BASE64 =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Decodificador sem depender de atob (não garantido em todos os runtimes). */
function base64ParaBytes(base64: string) {
  const semPrefixo = base64.replace(/^data:image\/[^;]+;base64,/, "");
  const limpo = semPrefixo.replace(/[^A-Za-z0-9+/]/g, "");
  const bytes = new Uint8Array(Math.floor((limpo.length * 3) / 4));
  let posicao = 0;

  for (let indice = 0; indice < limpo.length; indice += 4) {
    const a = ALFABETO_BASE64.indexOf(limpo[indice] ?? "");
    const b = ALFABETO_BASE64.indexOf(limpo[indice + 1] ?? "");
    const c = ALFABETO_BASE64.indexOf(limpo[indice + 2] ?? "");
    const d = ALFABETO_BASE64.indexOf(limpo[indice + 3] ?? "");

    if (a < 0 || b < 0) continue;

    bytes[posicao] = (a << 2) | (b >> 4);
    posicao += 1;

    if (c >= 0) {
      bytes[posicao] = ((b & 15) << 4) | (c >> 2);
      posicao += 1;
    }

    if (d >= 0) {
      bytes[posicao] = ((c & 3) << 6) | d;
      posicao += 1;
    }
  }

  return bytes.slice(0, posicao);
}

function validarAsset(asset: ImagePicker.ImagePickerAsset) {
  if (asset.type && asset.type !== "image") {
    return "Selecione uma imagem para a foto de perfil.";
  }

  const mime = asset.mimeType?.toLowerCase();
  if (mime && !mime.startsWith("image/")) {
    return "Selecione uma imagem JPG, PNG ou WEBP.";
  }
  if (mime === "image/svg+xml") {
    return "Selecione uma imagem JPG, PNG ou WEBP.";
  }
  if (asset.fileSize && asset.fileSize > TAMANHO_MAXIMO) {
    return "A imagem deve ter no máximo 8 MB.";
  }

  return null;
}

function caminhoDaFoto(url: string | null | undefined) {
  if (!url) return null;
  const resultado = url.match(
    /\/storage\/v1\/object\/public\/atletas\/([^?#]+)/,
  );
  if (!resultado?.[1]) return null;
  try {
    return decodeURIComponent(resultado[1]);
  } catch {
    return resultado[1];
  }
}

function mensagemErroFoto(erro: { message?: string; code?: string } | null) {
  const mensagem = (erro?.message ?? "").toLowerCase();

  if (
    mensagem.includes("failed to fetch") ||
    mensagem.includes("network request failed") ||
    mensagem.includes("fetch failed")
  ) {
    return "Não foi possível enviar a foto. Verifique sua conexão e tente novamente.";
  }
  if (
    mensagem.includes("jwt") ||
    mensagem.includes("not authenticated") ||
    mensagem.includes("não autenticado")
  ) {
    return "Sua sessão expirou. Entre novamente para trocar a foto.";
  }
  if (
    mensagem.includes("row-level security") ||
    erro?.code === "42501"
  ) {
    return "Você não tem permissão para alterar esta foto.";
  }

  return "Não foi possível salvar a foto. Tente novamente.";
}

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
  const { atualizarAtletaLocal, recarregarAtleta } = useAuth();
  const insets = useSafeAreaInsets();
  const [telefone, setTelefone] = useState(atleta.telefone);
  const [historia, setHistoria] = useState(atleta.historia ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoProcessando, setFotoProcessando] = useState(false);
  const [fotoErro, setFotoErro] = useState<string | null>(null);
  const [fotoSucesso, setFotoSucesso] = useState<string | null>(null);
  const [escolhendoFoto, setEscolhendoFoto] = useState(false);
  const [permissaoNegada, setPermissaoNegada] = useState(false);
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

  const limparFeedbackFoto = () => {
    setFotoErro(null);
    setFotoSucesso(null);
    setPermissaoNegada(false);
  };

  const salvar = async () => {
    if (salvando || fotoProcessando) return;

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

  const enviarFoto = async (bytes: Uint8Array) => {
    if (!atleta.userId) {
      throw new Error("Sessão inválida.");
    }

    const caminho = `${atleta.userId}/perfil-${Date.now()}.jpg`;
    const { error: erroUpload } = await supabase.storage
      .from("atletas")
      .upload(caminho, bytes.buffer as ArrayBuffer, {
        contentType: "image/jpeg",
        upsert: false,
        cacheControl: "3600",
      });

    if (erroUpload) {
      throw erroUpload;
    }

    const { data: urlPublica } = supabase.storage
      .from("atletas")
      .getPublicUrl(caminho);
    const url = `${urlPublica.publicUrl}?v=${Date.now()}`;

    const telefoneAtual = atleta.telefone.replace(/\D/g, "");
    const { error: erroRpc } = await supabase.rpc("atualizar_meu_perfil", {
      p_telefone: telefoneAtual.length >= 10 ? telefoneAtual : null,
      p_historia: atleta.historia?.trim() || null,
      p_foto_url: url,
    });

    if (erroRpc) {
      void supabase.storage
        .from("atletas")
        .remove([caminho])
        .catch(() => undefined);
      throw erroRpc;
    }

    const fotoAnterior = caminhoDaFoto(atleta.foto);
    if (
      fotoAnterior &&
      fotoAnterior.startsWith(`${atleta.userId}/`) &&
      fotoAnterior !== caminho
    ) {
      void supabase.storage
        .from("atletas")
        .remove([fotoAnterior])
        .catch(() => undefined);
    }

    atualizarAtletaLocal({ ...atleta, foto: url });
    setFotoPreview(null);
    setFotoSucesso("Foto atualizada.");
  };

  const processarFoto = async (asset: ImagePicker.ImagePickerAsset) => {
    const validacao = validarAsset(asset);
    if (validacao) {
      setFotoErro(validacao);
      return;
    }

    setFotoErro(null);
    setFotoSucesso(null);
    setPermissaoNegada(false);
    setFotoProcessando(true);
    setFotoPreview(asset.uri);

    try {
      const contexto = ImageManipulator.manipulate(asset.uri);

      if (asset.width > 0 && asset.height > 0) {
        const lado = Math.min(asset.width, asset.height);
        contexto.crop({
          originX: Math.floor((asset.width - lado) / 2),
          originY: Math.floor((asset.height - lado) / 2),
          width: lado,
          height: lado,
        });
      }

      contexto.resize({ width: LADO_FOTO, height: LADO_FOTO });

      const renderizada = await contexto.renderAsync();
      const resultado = await renderizada.saveAsync({
        base64: true,
        compress: 0.82,
        format: SaveFormat.JPEG,
      });

      if (!resultado.base64) {
        throw new Error("Imagem vazia.");
      }

      const bytes = base64ParaBytes(resultado.base64);
      if (bytes.byteLength > TAMANHO_MAXIMO_SAIDA) {
        throw new Error("Imagem grande.");
      }

      setFotoPreview(resultado.uri);
      await enviarFoto(bytes);
    } catch (erroProcessamento) {
      setFotoPreview(null);
      setFotoErro(
        erroProcessamento instanceof Error &&
          erroProcessamento.message === "Imagem grande."
          ? "A foto processada ficou muito grande. Tente outra imagem."
          : mensagemErroFoto(
              erroProcessamento as { message?: string; code?: string },
            ),
      );
    } finally {
      setFotoProcessando(false);
    }
  };

  const escolherFoto = async (origem: OrigemFoto) => {
    setEscolhendoFoto(false);
    limparFeedbackFoto();

    try {
      if (origem === "camera") {
        const permissao = await ImagePicker.requestCameraPermissionsAsync();
        if (!permissao.granted) {
          setPermissaoNegada(!permissao.canAskAgain);
          setFotoErro(
            "Permissão para usar a câmera negada. Libere o acesso nas configurações do dispositivo.",
          );
          return;
        }
      } else {
        const permissao =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissao.granted) {
          setPermissaoNegada(!permissao.canAskAgain);
          setFotoErro(
            "Permissão para acessar as fotos negada. Libere o acesso nas configurações do dispositivo.",
          );
          return;
        }
      }

      const opcoes: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
        exif: false,
      };

      const resultado =
        origem === "camera"
          ? await ImagePicker.launchCameraAsync(opcoes)
          : await ImagePicker.launchImageLibraryAsync(opcoes);

      if (resultado.canceled || !resultado.assets?.[0]) return;

      await processarFoto(resultado.assets[0]);
    } catch (erroEscolha) {
      setFotoErro(
        mensagemErroFoto(erroEscolha as { message?: string; code?: string }),
      );
    }
  };

  const removerFoto = async () => {
    if (fotoProcessando || salvando) return;

    limparFeedbackFoto();
    setFotoProcessando(true);

    try {
      const telefoneAtual = atleta.telefone.replace(/\D/g, "");
      const { error } = await supabase.rpc("atualizar_meu_perfil", {
        p_telefone: telefoneAtual.length >= 10 ? telefoneAtual : null,
        p_historia: atleta.historia?.trim() || null,
        p_foto_url: null,
      });

      if (error) throw error;

      const anterior = caminhoDaFoto(atleta.foto);
      if (anterior?.startsWith(`${atleta.userId ?? ""}/`)) {
        void supabase.storage
          .from("atletas")
          .remove([anterior])
          .catch(() => undefined);
      }

      atualizarAtletaLocal({ ...atleta, foto: undefined });
      setFotoPreview(null);
      setFotoSucesso("Foto removida.");
    } catch (erroRemocao) {
      setFotoErro(
        mensagemErroFoto(erroRemocao as { message?: string; code?: string }),
      );
    } finally {
      setFotoProcessando(false);
    }
  };

  const temFoto = Boolean(fotoPreview ?? atleta.foto);
  const ocupado = salvando || fotoProcessando;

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
            <Card style={styles.fotoCard}>
              <View style={styles.fotoTopo}>
                <Avatar
                  nome={atleta.nomeCompleto}
                  foto={fotoPreview ?? atleta.foto}
                  size={84}
                />
                <View style={styles.fotoInfo}>
                  <Text style={styles.nome}>{atleta.nomeCompleto}</Text>
                  <Text style={styles.categoria}>
                    {rotuloCategoriaOuPendente(atleta.categoria)}
                  </Text>
                  <Text style={styles.fotoNota}>Foto exibida no seu perfil.</Text>
                </View>
              </View>

              <View style={styles.fotoAcoes}>
                <Botao
                  variant="secondary"
                  icon="camera"
                  onPress={() => setEscolhendoFoto(true)}
                  disabled={ocupado}
                  fullWidth
                  accessibilityLabel="Trocar foto de perfil"
                >
                  Trocar foto
                </Botao>
                {temFoto ? (
                  <Botao
                    variant="dangerGhost"
                    icon="trash-2"
                    onPress={() => void removerFoto()}
                    disabled={ocupado}
                    fullWidth
                    accessibilityLabel="Remover foto de perfil"
                  >
                    Remover foto
                  </Botao>
                ) : null}
              </View>

              {fotoProcessando ? (
                <View style={styles.fotoProcessando}>
                  <ActivityIndicator size="small" color={colors.sun700} />
                  <Text style={styles.fotoProcessandoTexto}>
                    Enviando foto...
                  </Text>
                </View>
              ) : null}

              {fotoErro ? (
                <>
                  <AvisoInline tone="error">{fotoErro}</AvisoInline>
                  {permissaoNegada && Platform.OS !== "web" ? (
                    <Pressable
                      onPress={() =>
                        void Linking.openSettings().catch(() => undefined)
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Abrir ajustes do dispositivo"
                      style={({ pressed }) => [
                        styles.abrirAjustes,
                        pressed && styles.pressionado,
                      ]}
                    >
                      <Text style={styles.abrirAjustesTexto}>
                        Abrir ajustes
                      </Text>
                      <Feather
                        name="external-link"
                        size={13}
                        color={colors.sun700}
                      />
                    </Pressable>
                  ) : null}
                </>
              ) : null}

              {fotoSucesso ? (
                <AvisoInline tone="success">{fotoSucesso}</AvisoInline>
              ) : null}
            </Card>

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

              {erro ? (
                <AvisoInline tone="error">{erro}</AvisoInline>
              ) : null}
              {sucesso ? (
                <AvisoInline tone="success">Perfil atualizado.</AvisoInline>
              ) : null}

              <View style={styles.acoes}>
                <Botao
                  variant="primary"
                  icon="check"
                  loading={salvando}
                  disabled={sucesso || fotoProcessando}
                  onPress={() => void salvar()}
                  fullWidth
                  accessibilityLabel="Salvar alterações do perfil"
                >
                  Salvar
                </Botao>
                <Botao
                  variant="ghost"
                  onPress={voltar}
                  disabled={ocupado}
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

      <EscolhaFotoDialog
        visivel={escolhendoFoto}
        onCamera={() => void escolherFoto("camera")}
        onGaleria={() => void escolherFoto("galeria")}
        onFechar={() => setEscolhendoFoto(false)}
      />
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
    fotoCard: {
      gap: 12,
      padding: 14,
    },
    fotoTopo: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    fotoInfo: {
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
    fotoNota: {
      marginTop: 2,
      fontFamily: fonts.regular,
      fontSize: 11,
      lineHeight: 16,
      color: colors.inkSoft,
    },
    fotoAcoes: {
      gap: 8,
    },
    fotoProcessando: {
      minHeight: 20,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    fotoProcessandoTexto: {
      fontFamily: fonts.medium,
      fontSize: 12,
      color: colors.inkMuted,
    },
    abrirAjustes: {
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 5,
      paddingRight: 8,
    },
    abrirAjustesTexto: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.sun700,
      textDecorationLine: "underline",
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
