import "react-native-url-polyfill/auto";

import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "Configure EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY em mobile/.env.",
  );
}

export const SITE_URL = "https://vencedores-ponte-metalica.vercel.app";
export const CADASTRO_URL = `${SITE_URL}/cadastro`;
export const NOTICIAS_SITE_URL = `${SITE_URL}/noticias`;
export const AJUDA_URL = `${SITE_URL}/ajuda`;
export const INSTAGRAM_URL =
  "https://www.instagram.com/vencedorespontemetalica/";

/**
 * A sessão do Supabase Auth pode passar de 2 KB. O SecureStore recomenda
 * valores pequenos, então o adapter divide o JSON em blocos de 1.800 bytes.
 */
const TAMANHO_BLOCO = 1800;
const SUFIXO_CONTAGEM = ".__blocos";

const secureStorage = {
  async getItem(chave: string): Promise<string | null> {
    const contagem = await SecureStore.getItemAsync(chave + SUFIXO_CONTAGEM);
    if (!contagem) return null;

    const total = Number.parseInt(contagem, 10);
    if (!Number.isFinite(total) || total <= 0) return null;

    const blocos = await Promise.all(
      Array.from({ length: total }, (_, indice) =>
        SecureStore.getItemAsync(`${chave}.${indice}`),
      ),
    );

    if (blocos.some((bloco) => bloco === null)) return null;
    return blocos.join("");
  },

  async setItem(chave: string, valor: string): Promise<void> {
    const anterior = await SecureStore.getItemAsync(
      chave + SUFIXO_CONTAGEM,
    ).catch(() => null);
    const totalAnterior = anterior ? Number.parseInt(anterior, 10) : 0;

    const blocos: string[] = [];
    for (let inicio = 0; inicio < valor.length; inicio += TAMANHO_BLOCO) {
      blocos.push(valor.slice(inicio, inicio + TAMANHO_BLOCO));
    }

    await Promise.all(
      blocos.map((bloco, indice) =>
        SecureStore.setItemAsync(`${chave}.${indice}`, bloco),
      ),
    );
    await SecureStore.setItemAsync(chave + SUFIXO_CONTAGEM, String(blocos.length));

    if (Number.isFinite(totalAnterior) && totalAnterior > blocos.length) {
      await Promise.all(
        Array.from(
          { length: totalAnterior - blocos.length },
          (_, indice) =>
            SecureStore.deleteItemAsync(`${chave}.${blocos.length + indice}`),
        ),
      );
    }
  },

  async removeItem(chave: string): Promise<void> {
    const contagem = await SecureStore.getItemAsync(
      chave + SUFIXO_CONTAGEM,
    ).catch(() => null);
    const total = contagem ? Number.parseInt(contagem, 10) : 0;

    const remocoes: Promise<void>[] = [
      SecureStore.deleteItemAsync(chave + SUFIXO_CONTAGEM),
    ];
    if (Number.isFinite(total) && total > 0) {
      for (let indice = 0; indice < total; indice += 1) {
        remocoes.push(SecureStore.deleteItemAsync(`${chave}.${indice}`));
      }
    }
    await Promise.all(remocoes);
  },
};

const webStorage = {
  async getItem(chave: string): Promise<string | null> {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(chave);
  },
  async setItem(chave: string, valor: string): Promise<void> {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(chave, valor);
  },
  async removeItem(chave: string): Promise<void> {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(chave);
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: Platform.OS === "web" ? webStorage : secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === "web",
    flowType: "pkce",
  },
});
