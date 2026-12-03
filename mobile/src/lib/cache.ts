import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Atleta, Evento, Noticia } from "./types";

const PREFIXO = "@vencedores/cache:v1";

type NomeCache = "agenda" | "noticias" | "trilha" | "perfil";

export type CacheAgenda = {
  eventos: Evento[];
  confirmados: string[];
};

export type CacheNoticias = {
  noticias: Noticia[];
};

export type CacheTrilha = {
  fases: string[];
};

export type CachePerfil = Atleta;

type Envelope<T> = {
  salvoEm: string;
  dados: T;
};

function chave(userId: string, nome: NomeCache) {
  return `${PREFIXO}:${userId}:${nome}`;
}

export async function lerCache<T>(
  userId: string,
  nome: NomeCache,
): Promise<T | null> {
  try {
    const bruto = await AsyncStorage.getItem(chave(userId, nome));
    if (!bruto) return null;

    const envelope = JSON.parse(bruto) as Partial<Envelope<T>>;
    if (
      !envelope ||
      typeof envelope !== "object" ||
      !("dados" in envelope) ||
      envelope.dados == null
    ) {
      return null;
    }

    return envelope.dados;
  } catch {
    return null;
  }
}

export async function salvarCache<T>(
  userId: string,
  nome: NomeCache,
  dados: T,
): Promise<void> {
  try {
    const envelope: Envelope<T> = {
      salvoEm: new Date().toISOString(),
      dados,
    };
    await AsyncStorage.setItem(chave(userId, nome), JSON.stringify(envelope));
  } catch {
    // Cache é best effort; uma falha de armazenamento não deve quebrar a tela.
  }
}

export async function limparCacheUsuario(userId: string): Promise<void> {
  try {
    const todas = await AsyncStorage.getAllKeys();
    const prefixo = `${PREFIXO}:${userId}:`;
    const alvo = todas.filter((item) => item.startsWith(prefixo));
    if (alvo.length > 0) {
      await AsyncStorage.multiRemove(alvo);
    }
  } catch {
    // Sem consequência para a sessão.
  }
}

type ErroComStatus = {
  message?: string;
  code?: string;
  status?: number;
} | null;

/**
 * Só usa cache quando a falha parece ser de rede/servidor. Erros de sessão,
 * permissão ou JWT continuam visíveis e nunca são mascarados por dados salvos.
 */
export function ehErroDeRede(erro: ErroComStatus): boolean {
  if (!erro) return false;

  if (typeof erro.status === "number") {
    if (erro.status === 401 || erro.status === 403) return false;
    if (erro.status >= 500) return true;
    if (erro.status > 0) return false;
  }

  if (
    erro.code === "PGRST301" ||
    erro.code === "PGRST302" ||
    erro.code === "42501"
  ) {
    return false;
  }

  const mensagem = (erro.message ?? "").toLowerCase();
  if (
    mensagem.includes("jwt") ||
    mensagem.includes("not authenticated") ||
    mensagem.includes("não autenticado") ||
    mensagem.includes("permission denied")
  ) {
    return false;
  }

  return (
    mensagem.includes("failed to fetch") ||
    mensagem.includes("network request failed") ||
    mensagem.includes("networkerror") ||
    mensagem.includes("fetch failed") ||
    mensagem.includes("load failed") ||
    mensagem.includes("timeout") ||
    mensagem.includes("timed out") ||
    mensagem.includes("service unavailable") ||
    mensagem.includes("bad gateway") ||
    mensagem.includes("gateway timeout") ||
    mensagem.includes("temporarily unavailable") ||
    mensagem.includes("internal server error")
  );
}
