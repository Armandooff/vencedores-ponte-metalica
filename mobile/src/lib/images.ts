import { SITE_URL } from "./supabase";

/** Converte caminhos relativos do site em URLs absolutas para o app. */
export function urlImagem(valor: string | null | undefined) {
  if (!valor) return null;
  const limpo = valor.trim();
  if (!limpo) return null;
  if (/^(https?:|data:|blob:)/i.test(limpo)) return limpo;
  return `${SITE_URL}${limpo.startsWith("/") ? "" : "/"}${limpo}`;
}
