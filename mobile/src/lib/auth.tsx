import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AppState, Platform } from "react-native";

import {
  ehErroDeRede,
  lerCache,
  limparCacheUsuario,
  salvarCache,
  type CachePerfil,
} from "./cache";
import { categoriaValida } from "./categorias";
import { mensagemErroAuth, mensagemErroDados } from "./errors";
import { supabase } from "./supabase";
import type { Atleta, StatusAtleta } from "./types";

export type EstadoAuth = "carregando" | "deslogado" | "atleta";

export type AvisoAuth = {
  codigo: "admin" | "sem_perfil" | "sem_atleta" | "conexao";
  mensagem: string;
} | null;

export type ResultadoLogin =
  | { ok: true }
  | { ok: false; erro: string; admin?: boolean };

type ContextoAuth = {
  atleta: Atleta | null;
  estado: EstadoAuth;
  aviso: AvisoAuth;
  offlinePerfil: boolean;
  entrar: (email: string, senha: string) => Promise<ResultadoLogin>;
  sair: () => Promise<void>;
  atualizarAtletaLocal: (atleta: Atleta) => void;
  recarregarAtleta: () => Promise<Atleta | null>;
  limparAviso: () => void;
};

const Contexto = createContext<ContextoAuth | null>(null);

type Registro = Record<string, unknown>;

function texto(valor: unknown, padrao = "") {
  return typeof valor === "string" ? valor : padrao;
}

function textoOpcional(valor: unknown) {
  if (typeof valor !== "string") return undefined;
  const limpo = valor.trim();
  return limpo.length > 0 ? limpo : undefined;
}

function statusValido(valor: unknown): StatusAtleta {
  return valor === "aprovado" || valor === "reprovado" ? valor : "pendente";
}

function mapearAtleta(registro: Registro): Atleta {
  return {
    id: texto(registro.id),
    userId:
      typeof registro.user_id === "string" ? registro.user_id : null,
    nomeCompleto: texto(registro.nome_completo),
    email: texto(registro.email),
    telefone: texto(registro.telefone),
    categoria: categoriaValida(registro.categoria)
      ? registro.categoria
      : undefined,
    status: statusValido(registro.status),
    criadoEm: texto(registro.criado_em).slice(0, 10),
    foto: textoOpcional(registro.foto_url),
    historia: textoOpcional(registro.historia),
  };
}

type ResultadoConta =
  | { ok: true; atleta: Atleta; offline?: boolean }
  | {
      ok: false;
      codigo: NonNullable<AvisoAuth>["codigo"];
      mensagem: string;
    };

async function resolverConta(userId: string): Promise<ResultadoConta> {
  const { data: perfil, error: erroPerfil } = await supabase
    .from("profiles")
    .select("role, nome")
    .eq("id", userId)
    .maybeSingle();

  if (erroPerfil) {
    if (ehErroDeRede(erroPerfil)) {
      const cache = await lerCache<CachePerfil>(userId, "perfil");
      if (cache) return { ok: true, atleta: cache, offline: true };
    }

    console.error("[Supabase] buscar perfil:", erroPerfil.message);
    return {
      ok: false,
      codigo: "conexao",
      mensagem: mensagemErroDados(erroPerfil),
    };
  }

  if (!perfil) {
    return {
      ok: false,
      codigo: "sem_perfil",
      mensagem:
        "Não encontramos um perfil vinculado a esta conta. Se você acabou de se inscrever, aguarde a análise da coordenação.",
    };
  }

  if (perfil.role === "admin") {
    return {
      ok: false,
      codigo: "admin",
      mensagem:
        "Esta conta é da coordenação. O app Vencedores é exclusivo para atletas — o acesso administrativo continua sendo feito pelo site.",
    };
  }

  if (perfil.role !== "atleta") {
    return {
      ok: false,
      codigo: "sem_perfil",
      mensagem: "Esta conta não tem perfil de atleta no projeto.",
    };
  }

  const { data: registro, error: erroAtleta } = await supabase
    .from("atletas")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (erroAtleta) {
    if (ehErroDeRede(erroAtleta)) {
      const cache = await lerCache<CachePerfil>(userId, "perfil");
      if (cache) return { ok: true, atleta: cache, offline: true };
    }

    console.error("[Supabase] buscar atleta:", erroAtleta.message);
    return {
      ok: false,
      codigo: "conexao",
      mensagem: mensagemErroDados(erroAtleta),
    };
  }

  if (!registro) {
    return {
      ok: false,
      codigo: "sem_atleta",
      mensagem:
        "Esta conta ainda não tem uma ficha de atleta. Conclua seu cadastro no site para acessar o app.",
    };
  }

  return { ok: true, atleta: mapearAtleta(registro as Registro) };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [atleta, setAtleta] = useState<Atleta | null>(null);
  const [estado, setEstado] = useState<EstadoAuth>("carregando");
  const [aviso, setAviso] = useState<AvisoAuth>(null);
  const [offlinePerfil, setOfflinePerfil] = useState(false);

  const aplicarUsuario = useCallback(
    async (userId: string): Promise<ResultadoLogin> => {
      try {
        const resultado = await resolverConta(userId);

        if (!resultado.ok) {
          await supabase.auth.signOut().catch(() => undefined);
          setAtleta(null);
          setEstado("deslogado");
          setOfflinePerfil(false);
          setAviso({ codigo: resultado.codigo, mensagem: resultado.mensagem });
          return {
            ok: false,
            erro: resultado.mensagem,
            admin: resultado.codigo === "admin",
          };
        }

        setAtleta(resultado.atleta);
        setEstado("atleta");
        setAviso(null);
        setOfflinePerfil(Boolean(resultado.offline));

        if (!resultado.offline) {
          void salvarCache(userId, "perfil", resultado.atleta);
        }

        return { ok: true };
      } catch (erro) {
        console.error(
          "[Auth] aplicar usuário:",
          erro instanceof Error ? erro.message : erro,
        );
        setAtleta(null);
        setEstado("deslogado");
        setOfflinePerfil(false);
        setAviso({
          codigo: "conexao",
          mensagem:
            "Não foi possível carregar sua conta. Verifique sua internet e tente novamente.",
        });
        return {
          ok: false,
          erro:
            "Não foi possível carregar sua conta. Verifique sua internet e tente novamente.",
        };
      }
    },
    [],
  );

  useEffect(() => {
    let ativo = true;

    const iniciar = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!ativo) return;

        if (!data.session?.user) {
          setEstado("deslogado");
          return;
        }

        await aplicarUsuario(data.session.user.id);
      } catch (erro) {
        console.error(
          "[Auth] restaurar sessão:",
          erro instanceof Error ? erro.message : erro,
        );
        if (!ativo) return;
        setEstado("deslogado");
        setAviso({
          codigo: "conexao",
          mensagem:
            "Não foi possível restaurar sua sessão. Entre novamente com seu e-mail e senha.",
        });
      }
    };

    void iniciar();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento) => {
      if (!ativo) return;
      if (evento === "SIGNED_OUT") {
        setAtleta(null);
        setEstado("deslogado");
        setOfflinePerfil(false);
      }
    });

    const assinaturaAppState =
      Platform.OS === "web"
        ? null
        : AppState.addEventListener("change", (novoEstado) => {
            if (novoEstado === "active") {
              void supabase.auth.startAutoRefresh();
            } else {
              void supabase.auth.stopAutoRefresh();
            }
          });

    return () => {
      ativo = false;
      subscription.unsubscribe();
      assinaturaAppState?.remove();
    };
  }, [aplicarUsuario]);

  const entrar = useCallback(
    async (email: string, senha: string): Promise<ResultadoLogin> => {
      setAviso(null);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: senha,
      });

      if (error || !data.user) {
        return { ok: false, erro: mensagemErroAuth(error) };
      }

      return aplicarUsuario(data.user.id);
    },
    [aplicarUsuario],
  );

  const sair = useCallback(async () => {
    const userId = atleta?.userId;

    await supabase.auth.signOut().catch(() => undefined);
    setAtleta(null);
    setEstado("deslogado");
    setAviso(null);
    setOfflinePerfil(false);

    if (userId) {
      void limparCacheUsuario(userId);
    }
  }, [atleta?.userId]);

  const atualizarAtletaLocal = useCallback((novoAtleta: Atleta) => {
    setAtleta(novoAtleta);
    setOfflinePerfil(false);
    if (novoAtleta.userId) {
      void salvarCache(novoAtleta.userId, "perfil", novoAtleta);
    }
  }, []);

  const recarregarAtleta = useCallback(async () => {
    if (!atleta?.userId) return null;

    const { data, error } = await supabase
      .from("atletas")
      .select("*")
      .eq("user_id", atleta.userId)
      .maybeSingle();

    if (error || !data) {
      if (error) {
        if (ehErroDeRede(error)) {
          setOfflinePerfil(true);
          return null;
        }
        console.error("[Supabase] recarregar atleta:", error.message);
      }
      return null;
    }

    const atualizado = mapearAtleta(data as Registro);
    setAtleta(atualizado);
    setOfflinePerfil(false);
    void salvarCache(atleta.userId, "perfil", atualizado);
    return atualizado;
  }, [atleta?.userId]);

  const limparAviso = useCallback(() => setAviso(null), []);

  const valor = useMemo(
    () => ({
      atleta,
      estado,
      aviso,
      offlinePerfil,
      entrar,
      sair,
      atualizarAtletaLocal,
      recarregarAtleta,
      limparAviso,
    }),
    [
      atleta,
      estado,
      aviso,
      offlinePerfil,
      entrar,
      sair,
      atualizarAtletaLocal,
      recarregarAtleta,
      limparAviso,
    ],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useAuth precisa ser usado dentro de <AuthProvider>.");
  }
  return contexto;
}
