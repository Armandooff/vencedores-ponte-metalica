import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  ehErroDeRede,
  lerCache,
  salvarCache,
  type CacheAgenda,
  type CacheNoticias,
  type CacheTrilha,
} from "./cache";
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
  offlineAgenda: boolean;
  offlineNoticias: boolean;
  offline: boolean;
  recarregarAgenda: () => Promise<void>;
  recarregarNoticias: () => Promise<void>;
  recarregarTudo: () => Promise<void>;
  confirmarPresenca: (eventoId: string) => Promise<ResultadoAcao>;
  cancelarPresenca: (eventoId: string) => Promise<ResultadoAcao>;
  buscarNoticia: (id: string) => Promise<Noticia | null>;
  fasesConcluidas: Set<string>;
  carregandoTrilha: boolean;
  erroTrilha: string | null;
  offlineTrilha: boolean;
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

function agendaValida(cache: CacheAgenda | null): cache is CacheAgenda {
  return Boolean(
    cache &&
      Array.isArray(cache.eventos) &&
      Array.isArray(cache.confirmados),
  );
}

function noticiasValidas(
  cache: CacheNoticias | null,
): cache is CacheNoticias {
  return Boolean(cache && Array.isArray(cache.noticias));
}

function trilhaValida(cache: CacheTrilha | null): cache is CacheTrilha {
  return Boolean(cache && Array.isArray(cache.fases));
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
  const [offlineAgenda, setOfflineAgenda] = useState(false);
  const [offlineNoticias, setOfflineNoticias] = useState(false);
  const [fasesConcluidas, setFasesConcluidas] = useState<Set<string>>(
    new Set(),
  );
  const [carregandoTrilha, setCarregandoTrilha] = useState(true);
  const [erroTrilha, setErroTrilha] = useState<string | null>(null);
  const [offlineTrilha, setOfflineTrilha] = useState(false);
  const [progressoCarregado, setProgressoCarregado] = useState(false);

  const agendaCache = useRef<CacheAgenda | null>(null);
  const noticiasCache = useRef<CacheNoticias | null>(null);
  const trilhaCache = useRef<CacheTrilha | null>(null);

  const atletaId = atleta?.id ?? null;
  const usuarioCacheId = atleta?.userId ?? atletaId;

  const salvarAgendaCache = useCallback(
    (eventosAtuais: Evento[], confirmadosAtuais: Set<string>) => {
      if (!usuarioCacheId) return;
      const dados: CacheAgenda = {
        eventos: eventosAtuais,
        confirmados: Array.from(confirmadosAtuais),
      };
      agendaCache.current = dados;
      void salvarCache(usuarioCacheId, "agenda", dados);
    },
    [usuarioCacheId],
  );

  const salvarNoticiasCache = useCallback(
    (noticiasAtuais: Noticia[]) => {
      if (!usuarioCacheId) return;
      const dados: CacheNoticias = { noticias: noticiasAtuais };
      noticiasCache.current = dados;
      void salvarCache(usuarioCacheId, "noticias", dados);
    },
    [usuarioCacheId],
  );

  const salvarTrilhaCache = useCallback(
    (fasesAtuais: Set<string>) => {
      if (!usuarioCacheId) return;
      const dados: CacheTrilha = { fases: Array.from(fasesAtuais) };
      trilhaCache.current = dados;
      void salvarCache(usuarioCacheId, "trilha", dados);
    },
    [usuarioCacheId],
  );

  const buscarAgenda = useCallback(
    async (mostrarCarregamento: boolean) => {
      if (!atletaId || !usuarioCacheId) return;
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

      const eventosNovos = respostaEventos.error
        ? null
        : (respostaEventos.data ?? []).map((registro) =>
            mapearEvento(registro as Registro),
          );

      const confirmadosNovos = respostaConfirmacoes.error
        ? null
        : new Set(
            (respostaConfirmacoes.data ?? []).map((registro) =>
              texto((registro as Registro).evento_id),
            ),
          );

      if (eventosNovos) setEventos(eventosNovos);
      if (confirmadosNovos) setConfirmados(confirmadosNovos);

      const erro = respostaEventos.error ?? respostaConfirmacoes.error;

      if (erro) {
        const cache = agendaValida(agendaCache.current)
          ? agendaCache.current
          : null;

        if (ehErroDeRede(erro) && cache) {
          if (respostaEventos.error) setEventos(cache.eventos);
          if (respostaConfirmacoes.error) {
            setConfirmados(new Set(cache.confirmados));
          }
          setErroAgenda(null);
          setOfflineAgenda(true);
        } else {
          console.error("[Supabase] buscar agenda:", erro.message);
          setErroAgenda(mensagemErroDados(erro));
          setOfflineAgenda(false);
        }
      } else {
        setErroAgenda(null);
        setOfflineAgenda(false);
        salvarAgendaCache(eventosNovos ?? [], confirmadosNovos ?? new Set());
      }

      setCarregandoAgenda(false);
    },
    [atletaId, salvarAgendaCache, usuarioCacheId],
  );

  const buscarNoticias = useCallback(
    async (mostrarCarregamento: boolean) => {
      if (!usuarioCacheId) return;
      if (mostrarCarregamento) setCarregandoNoticias(true);

      const { data, error } = await supabase
        .from("noticias")
        .select(
          "id, titulo, resumo, conteudo, categoria, imagem, autor, publicada, destaque, publicado_em",
        )
        .eq("publicada", true)
        .order("publicado_em", { ascending: false });

      if (error) {
        const cache = noticiasValidas(noticiasCache.current)
          ? noticiasCache.current
          : null;

        if (ehErroDeRede(error) && cache) {
          setNoticias(cache.noticias);
          setErroNoticias(null);
          setOfflineNoticias(true);
        } else {
          console.error("[Supabase] buscar notícias:", error.message);
          setErroNoticias(mensagemErroDados(error));
          setOfflineNoticias(false);
        }
      } else {
        const noticiasNovas = (data ?? []).map((registro) =>
          mapearNoticia(registro as Registro),
        );
        setNoticias(noticiasNovas);
        setErroNoticias(null);
        setOfflineNoticias(false);
        salvarNoticiasCache(noticiasNovas);
      }

      setCarregandoNoticias(false);
    },
    [salvarNoticiasCache, usuarioCacheId],
  );

  const buscarTrilha = useCallback(
    async (mostrarCarregamento: boolean) => {
      if (!atletaId || !usuarioCacheId) return;
      if (mostrarCarregamento) setCarregandoTrilha(true);

      const { data, error } = await supabase
        .from("progresso_manobras")
        .select("fase_id")
        .eq("atleta_id", atletaId);

      if (error) {
        const cache = trilhaValida(trilhaCache.current)
          ? trilhaCache.current
          : null;

        if (ehErroDeRede(error) && cache) {
          setFasesConcluidas(new Set(cache.fases));
          setErroTrilha(null);
          setOfflineTrilha(true);
          setProgressoCarregado(true);
        } else {
          console.error("[Supabase] buscar trilha:", error.message);
          setErroTrilha(mensagemErroDados(error));
          setOfflineTrilha(false);
          setProgressoCarregado(false);
        }
      } else {
        const fasesNovas = new Set(
          (data ?? []).map((registro) =>
            texto((registro as Registro).fase_id),
          ),
        );
        setFasesConcluidas(fasesNovas);
        setErroTrilha(null);
        setOfflineTrilha(false);
        setProgressoCarregado(true);
        salvarTrilhaCache(fasesNovas);
      }

      setCarregandoTrilha(false);
    },
    [atletaId, salvarTrilhaCache, usuarioCacheId],
  );

  useEffect(() => {
    let ativo = true;

    if (!atletaId || !usuarioCacheId) {
      agendaCache.current = null;
      noticiasCache.current = null;
      trilhaCache.current = null;
      setEventos([]);
      setNoticias([]);
      setConfirmados(new Set());
      setFasesConcluidas(new Set());
      setCarregandoAgenda(false);
      setCarregandoNoticias(false);
      setCarregandoTrilha(false);
      setErroAgenda(null);
      setErroNoticias(null);
      setErroTrilha(null);
      setOfflineAgenda(false);
      setOfflineNoticias(false);
      setOfflineTrilha(false);
      setProgressoCarregado(false);
      return;
    }

    agendaCache.current = null;
    noticiasCache.current = null;
    trilhaCache.current = null;
    setEventos([]);
    setNoticias([]);
    setConfirmados(new Set());
    setFasesConcluidas(new Set());
    setErroAgenda(null);
    setErroNoticias(null);
    setErroTrilha(null);
    setOfflineAgenda(false);
    setOfflineNoticias(false);
    setOfflineTrilha(false);
    setProgressoCarregado(false);
    setCarregandoAgenda(true);
    setCarregandoNoticias(true);
    setCarregandoTrilha(true);

    const carregar = async () => {
      const [agendaSalva, noticiasSalvas, trilhaSalva] = await Promise.all([
        lerCache<CacheAgenda>(usuarioCacheId, "agenda"),
        lerCache<CacheNoticias>(usuarioCacheId, "noticias"),
        lerCache<CacheTrilha>(usuarioCacheId, "trilha"),
      ]);

      if (!ativo) return;

      const agenda = agendaValida(agendaSalva) ? agendaSalva : null;
      const noticiasLidas = noticiasValidas(noticiasSalvas)
        ? noticiasSalvas
        : null;
      const trilha = trilhaValida(trilhaSalva) ? trilhaSalva : null;

      if (agenda) {
        agendaCache.current = agenda;
        setEventos(agenda.eventos);
        setConfirmados(new Set(agenda.confirmados));
        setCarregandoAgenda(false);
      }

      if (noticiasLidas) {
        noticiasCache.current = noticiasLidas;
        setNoticias(noticiasLidas.noticias);
        setCarregandoNoticias(false);
      }

      if (trilha) {
        trilhaCache.current = trilha;
        setFasesConcluidas(new Set(trilha.fases));
        setProgressoCarregado(true);
        setCarregandoTrilha(false);
      }

      await Promise.all([
        buscarAgenda(!agenda),
        buscarNoticias(!noticiasLidas),
        buscarTrilha(!trilha),
      ]);
    };

    void carregar();

    return () => {
      ativo = false;
    };
  }, [
    atletaId,
    buscarAgenda,
    buscarNoticias,
    buscarTrilha,
    usuarioCacheId,
  ]);

  const recarregarAgenda = useCallback(async () => {
    await buscarAgenda(false);
  }, [buscarAgenda]);

  const recarregarNoticias = useCallback(async () => {
    await buscarNoticias(false);
  }, [buscarNoticias]);

  const recarregarTrilha = useCallback(async () => {
    await buscarTrilha(false);
  }, [buscarTrilha]);

  const recarregarTudo = useCallback(async () => {
    await Promise.all([
      buscarAgenda(false),
      buscarNoticias(false),
      buscarTrilha(false),
    ]);
  }, [buscarAgenda, buscarNoticias, buscarTrilha]);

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

      const proximas = new Set(fasesConcluidas);
      proximas.add(faseId);
      setFasesConcluidas(proximas);
      salvarTrilhaCache(proximas);
      return { ok: true };
    },
    [atletaId, fasesConcluidas, progressoCarregado, salvarTrilhaCache],
  );

  const confirmarPresenca = useCallback(
    async (eventoId: string): Promise<ResultadoAcao> => {
      if (!atletaId) {
        return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
      }

      const anteriores = confirmados;
      const proximos = new Set(anteriores);
      proximos.add(eventoId);
      setConfirmados(proximos);

      const { error } = await supabase
        .from("confirmacoes_evento")
        .insert({ evento_id: eventoId, atleta_id: atletaId });

      if (error && error.code !== "23505") {
        console.error("[Supabase] confirmar presença:", error.message);
        setConfirmados(anteriores);
        return { ok: false, erro: mensagemErroDados(error) };
      }

      salvarAgendaCache(eventos, proximos);
      return { ok: true };
    },
    [atletaId, confirmados, eventos, salvarAgendaCache],
  );

  const cancelarPresenca = useCallback(
    async (eventoId: string): Promise<ResultadoAcao> => {
      if (!atletaId) {
        return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
      }

      const anteriores = confirmados;
      const proximos = new Set(anteriores);
      proximos.delete(eventoId);
      setConfirmados(proximos);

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

      salvarAgendaCache(eventos, proximos);
      return { ok: true };
    },
    [atletaId, confirmados, eventos, salvarAgendaCache],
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

  const offline = offlineAgenda || offlineNoticias || offlineTrilha;

  const valor = useMemo(
    () => ({
      eventos,
      noticias,
      confirmados,
      carregandoAgenda,
      carregandoNoticias,
      erroAgenda,
      erroNoticias,
      offlineAgenda,
      offlineNoticias,
      offline,
      recarregarAgenda,
      recarregarNoticias,
      recarregarTudo,
      confirmarPresenca,
      cancelarPresenca,
      buscarNoticia,
      fasesConcluidas,
      carregandoTrilha,
      erroTrilha,
      offlineTrilha,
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
      offlineAgenda,
      offlineNoticias,
      offline,
      recarregarAgenda,
      recarregarNoticias,
      recarregarTudo,
      confirmarPresenca,
      cancelarPresenca,
      buscarNoticia,
      fasesConcluidas,
      carregandoTrilha,
      erroTrilha,
      offlineTrilha,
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
