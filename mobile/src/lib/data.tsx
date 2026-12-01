import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { categoriaValida } from "./categorias";
import { mensagemErroDados } from "./errors";
import { useAuth } from "./auth";
import { supabase } from "./supabase";
import { buscarFase, faseEstaDesbloqueada } from "./trilha";
import type { CategoriaAtleta, Evento, Noticia } from "./types";

type ResultadoAcao = { ok: true } | { ok: false; erro: string };

type ContextoDados = {
  eventos: Evento[];
  noticias: Noticia[];
  confirmados: Set<string>;
  carregandoAgenda: boolean;
  carregandoNoticias: boolean;
  erroAgenda: string | null;
  erroNoticias: string | null;
  recarregarAgenda: () => Promise<void>;
  recarregarNoticias: () => Promise<void>;
  confirmarPresenca: (eventoId: string) => Promise<ResultadoAcao>;
  cancelarPresenca: (eventoId: string) => Promise<ResultadoAcao>;
  buscarNoticia: (id: string) => Promise<Noticia | null>;
  fasesConcluidas: Set<string>;
  carregandoTrilha: boolean;
  erroTrilha: string | null;
  recarregarTrilha: () => Promise<void>;
  concluirFase: (faseId: string) => Promise<ResultadoAcao>;
};

const Contexto = createContext<ContextoDados | null>(null);

type Registro = Record<string, unknown>;

function texto(valor: unknown, padrao = "") {
  return typeof valor === "string" ? valor : padrao;
}

function mapearEvento(registro: Registro): Evento {
  const categorias = Array.isArray(registro.categorias)
    ? registro.categorias.filter(categoriaValida)
    : [];

  return {
    id: texto(registro.id),
    titulo: texto(registro.titulo),
    descricao: texto(registro.descricao),
    data: texto(registro.data).slice(0, 10),
    hora: texto(registro.hora).slice(0, 5),
    local: texto(registro.local),
    ativo: registro.ativo !== false,
    categorias: categorias as CategoriaAtleta[],
  };
}

function mapearNoticia(registro: Registro): Noticia {
  return {
    id: texto(registro.id),
    titulo: texto(registro.titulo),
    resumo: texto(registro.resumo),
    conteudo: texto(registro.conteudo),
    categoria: texto(registro.categoria, "Notícia"),
    imagem: texto(registro.imagem),
    autor: texto(registro.autor, "Equipe Vencedores"),
    publicada: registro.publicada === true,
    destaque: registro.destaque === true,
    publicadoEm: texto(registro.publicado_em).slice(0, 10),
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { atleta } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [confirmados, setConfirmados] = useState<Set<string>>(new Set());
  const [carregandoAgenda, setCarregandoAgenda] = useState(true);
  const [carregandoNoticias, setCarregandoNoticias] = useState(true);
  const [erroAgenda, setErroAgenda] = useState<string | null>(null);
  const [erroNoticias, setErroNoticias] = useState<string | null>(null);
  const [fasesConcluidas, setFasesConcluidas] = useState<Set<string>>(
    new Set(),
  );
  const [carregandoTrilha, setCarregandoTrilha] = useState(true);
  const [erroTrilha, setErroTrilha] = useState<string | null>(null);
  const [progressoCarregado, setProgressoCarregado] = useState(false);

  const atletaId = atleta?.id ?? null;

  const buscarAgenda = useCallback(
    async (mostrarCarregamento: boolean) => {
      if (!atletaId) return;
      if (mostrarCarregamento) setCarregandoAgenda(true);

      const [respostaEventos, respostaConfirmacoes] = await Promise.all([
        supabase
          .from("eventos")
          .select("id, titulo, descricao, data, hora, local, ativo, categorias")
          .eq("ativo", true)
          .order("data", { ascending: true })
          .order("hora", { ascending: true }),
        supabase
          .from("confirmacoes_evento")
          .select("evento_id")
          .eq("atleta_id", atletaId),
      ]);

      if (respostaEventos.error) {
        console.error(
          "[Supabase] buscar eventos:",
          respostaEventos.error.message,
        );
        setErroAgenda(mensagemErroDados(respostaEventos.error));
      } else {
        setEventos(
          (respostaEventos.data ?? []).map((registro) =>
            mapearEvento(registro as Registro),
          ),
        );
        setErroAgenda(
          respostaConfirmacoes.error
            ? mensagemErroDados(respostaConfirmacoes.error)
            : null,
        );
      }

      if (!respostaConfirmacoes.error) {
        setConfirmados(
          new Set(
            (respostaConfirmacoes.data ?? []).map((registro) =>
              texto((registro as Registro).evento_id),
            ),
          ),
        );
      } else {
        console.error(
          "[Supabase] buscar confirmações:",
          respostaConfirmacoes.error.message,
        );
      }

      setCarregandoAgenda(false);
    },
    [atletaId],
  );

  const buscarNoticias = useCallback(async (mostrarCarregamento: boolean) => {
    if (mostrarCarregamento) setCarregandoNoticias(true);

    const { data, error } = await supabase
      .from("noticias")
      .select(
        "id, titulo, resumo, conteudo, categoria, imagem, autor, publicada, destaque, publicado_em",
      )
      .eq("publicada", true)
      .order("publicado_em", { ascending: false });

    if (error) {
      console.error("[Supabase] buscar notícias:", error.message);
      setErroNoticias(mensagemErroDados(error));
    } else {
      setNoticias(
        (data ?? []).map((registro) => mapearNoticia(registro as Registro)),
      );
      setErroNoticias(null);
    }

    setCarregandoNoticias(false);
  }, []);

  const buscarTrilha = useCallback(
    async (mostrarCarregamento: boolean) => {
      if (!atletaId) return;
      if (mostrarCarregamento) setCarregandoTrilha(true);

      const { data, error } = await supabase
        .from("progresso_manobras")
        .select("fase_id")
        .eq("atleta_id", atletaId);

      if (error) {
        console.error("[Supabase] buscar trilha:", error.message);
        setErroTrilha(mensagemErroDados(error));
        setProgressoCarregado(false);
      } else {
        setFasesConcluidas(
          new Set(
            (data ?? []).map((registro) =>
              texto((registro as Registro).fase_id),
            ),
          ),
        );
        setErroTrilha(null);
        setProgressoCarregado(true);
      }

      setCarregandoTrilha(false);
    },
    [atletaId],
  );

  useEffect(() => {
    if (!atletaId) {
      setEventos([]);
      setNoticias([]);
      setConfirmados(new Set());
      setFasesConcluidas(new Set());
      setCarregandoAgenda(false);
      setCarregandoNoticias(false);
      setCarregandoTrilha(false);
      setErroTrilha(null);
      setProgressoCarregado(false);
      return;
    }

    setCarregandoAgenda(true);
    setCarregandoNoticias(true);
    setCarregandoTrilha(true);
    void buscarAgenda(true);
    void buscarNoticias(true);
    void buscarTrilha(true);
  }, [atletaId, buscarAgenda, buscarNoticias, buscarTrilha]);

  const recarregarAgenda = useCallback(async () => {
    await buscarAgenda(false);
  }, [buscarAgenda]);

  const recarregarNoticias = useCallback(async () => {
    await buscarNoticias(false);
  }, [buscarNoticias]);

  const recarregarTrilha = useCallback(async () => {
    await buscarTrilha(false);
  }, [buscarTrilha]);

  const concluirFase = useCallback(
    async (faseId: string): Promise<ResultadoAcao> => {
      if (!atletaId) {
        return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
      }
      if (!progressoCarregado) {
        return {
          ok: false,
          erro: "Não foi possível carregar seu progresso. Tente novamente.",
        };
      }

      const fase = buscarFase(faseId);
      if (!fase) {
        return { ok: false, erro: "Fase não encontrada." };
      }
      if (fasesConcluidas.has(faseId)) {
        return { ok: true };
      }
      if (!faseEstaDesbloqueada(faseId, fasesConcluidas)) {
        return {
          ok: false,
          erro: "Conclua a fase anterior para desbloquear esta fase.",
        };
      }

      const { error } = await supabase
        .from("progresso_manobras")
        .insert({ atleta_id: atletaId, fase_id: faseId });

      if (error && error.code !== "23505") {
        console.error("[Supabase] concluir fase:", error.message);
        return {
          ok: false,
          erro: "Não foi possível salvar o progresso. Tente novamente.",
        };
      }

      setFasesConcluidas((anteriores) => {
        const proximas = new Set(anteriores);
        proximas.add(faseId);
        return proximas;
      });
      return { ok: true };
    },
    [atletaId, fasesConcluidas, progressoCarregado],
  );

  const confirmarPresenca = useCallback(
    async (eventoId: string): Promise<ResultadoAcao> => {
      if (!atletaId) {
        return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
      }

      const anteriores = confirmados;
      setConfirmados((atuais) => new Set(atuais).add(eventoId));

      const { error } = await supabase
        .from("confirmacoes_evento")
        .insert({ evento_id: eventoId, atleta_id: atletaId });

      if (error && error.code !== "23505") {
        console.error("[Supabase] confirmar presença:", error.message);
        setConfirmados(anteriores);
        return { ok: false, erro: mensagemErroDados(error) };
      }

      return { ok: true };
    },
    [atletaId, confirmados],
  );

  const cancelarPresenca = useCallback(
    async (eventoId: string): Promise<ResultadoAcao> => {
      if (!atletaId) {
        return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
      }

      const anteriores = confirmados;
      setConfirmados((atuais) => {
        const proximos = new Set(atuais);
        proximos.delete(eventoId);
        return proximos;
      });

      const { error } = await supabase
        .from("confirmacoes_evento")
        .delete()
        .eq("evento_id", eventoId)
        .eq("atleta_id", atletaId);

      if (error) {
        console.error("[Supabase] cancelar presença:", error.message);
        setConfirmados(anteriores);
        return { ok: false, erro: mensagemErroDados(error) };
      }

      return { ok: true };
    },
    [atletaId, confirmados],
  );

  const buscarNoticia = useCallback(
    async (id: string) => {
      const local = noticias.find((noticia) => noticia.id === id);
      if (local) return local;

      const { data, error } = await supabase
        .from("noticias")
        .select(
          "id, titulo, resumo, conteudo, categoria, imagem, autor, publicada, destaque, publicado_em",
        )
        .eq("id", id)
        .eq("publicada", true)
        .maybeSingle();

      if (error || !data) {
        if (error) {
          console.error("[Supabase] buscar notícia:", error.message);
        }
        return null;
      }

      return mapearNoticia(data as Registro);
    },
    [noticias],
  );

  const valor = useMemo(
    () => ({
      eventos,
      noticias,
      confirmados,
      carregandoAgenda,
      carregandoNoticias,
      erroAgenda,
      erroNoticias,
      recarregarAgenda,
      recarregarNoticias,
      confirmarPresenca,
      cancelarPresenca,
      buscarNoticia,
      fasesConcluidas,
      carregandoTrilha,
      erroTrilha,
      recarregarTrilha,
      concluirFase,
    }),
    [
      eventos,
      noticias,
      confirmados,
      carregandoAgenda,
      carregandoNoticias,
      erroAgenda,
      erroNoticias,
      recarregarAgenda,
      recarregarNoticias,
      confirmarPresenca,
      cancelarPresenca,
      buscarNoticia,
      fasesConcluidas,
      carregandoTrilha,
      erroTrilha,
      recarregarTrilha,
      concluirFase,
    ],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDados() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useDados precisa ser usado dentro de <DataProvider>.");
  }
  return contexto;
}
