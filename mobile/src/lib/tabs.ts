export type AbaId =
  | "agenda"
  | "noticias"
  | "index"
  | "trilha"
  | "configuracoes";

export type AbaItem = {
  id: AbaId;
  href: "/agenda" | "/noticias" | "/" | "/trilha" | "/configuracoes";
  label: string;
  icon: "calendar" | "file-text" | "home" | "map" | "settings";
};

/** Ordem visual da barra inferior; Início fica no centro. */
export const ABAS: readonly AbaItem[] = [
  { id: "agenda", href: "/agenda", label: "Agenda", icon: "calendar" },
  { id: "noticias", href: "/noticias", label: "Notícias", icon: "file-text" },
  { id: "index", href: "/", label: "Início", icon: "home" },
  { id: "trilha", href: "/trilha", label: "Trilha", icon: "map" },
  {
    id: "configuracoes",
    href: "/configuracoes",
    label: "Configurações",
    icon: "settings",
  },
] as const;

export function indiceDaRota(pathname: string) {
  const rota = pathname.replace(/\/+$/, "") || "/";
  return ABAS.findIndex((aba) => aba.href === rota);
}

export function abaVizinha(pathname: string, direcao: -1 | 1) {
  const indice = indiceDaRota(pathname);
  if (indice < 0) return null;
  return ABAS[indice + direcao] ?? null;
}
