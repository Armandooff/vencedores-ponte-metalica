import type { CategoriaAtleta, StatusAtleta } from "./types";

export const CATEGORIAS_ATLETA: CategoriaAtleta[] = [
  "profissional-masculino",
  "profissional-feminino",
  "sub14-masculino",
  "sub14-feminino",
  "sub16-masculino",
  "sub16-feminino",
  "sub18-masculino",
  "sub18-feminino",
  "open-masculino",
  "open-feminino",
  "40-mais-masculino",
  "40-mais-feminino",
  "sub12-masculino",
  "sub12-feminino",
];

export const rotuloCategoriaAtleta: Record<CategoriaAtleta, string> = {
  "profissional-masculino": "Profissional masculino",
  "profissional-feminino": "Profissional feminino",
  "sub14-masculino": "Sub14 masculino",
  "sub14-feminino": "Sub14 feminino",
  "sub16-masculino": "Sub16 masculino",
  "sub16-feminino": "Sub16 feminino",
  "sub18-masculino": "Sub18 masculino",
  "sub18-feminino": "Sub18 feminino",
  "open-masculino": "Open masculino",
  "open-feminino": "Open feminino",
  "40-mais-masculino": "40+ masculino",
  "40-mais-feminino": "40+ feminino",
  "sub12-masculino": "Sub12 masculino",
  "sub12-feminino": "Sub12 feminino",
};

export function categoriaValida(valor: unknown): valor is CategoriaAtleta {
  return (
    typeof valor === "string" &&
    (CATEGORIAS_ATLETA as string[]).includes(valor)
  );
}

export function rotuloCategoriaOuPendente(
  categoria: CategoriaAtleta | null | undefined,
) {
  return categoria ? rotuloCategoriaAtleta[categoria] : "A definir";
}

export const rotuloStatus: Record<StatusAtleta, string> = {
  aprovado: "Aprovado",
  pendente: "Pendente",
  reprovado: "Reprovado",
};

export const mensagemStatus: Record<StatusAtleta, string> = {
  aprovado:
    "Sua inscrição foi aprovada. Bem-vindo(a) à equipe — nos vemos na areia!",
  pendente:
    "Recebemos sua inscrição. A coordenação está analisando seus dados e entra em contato em breve.",
  reprovado:
    "Sua inscrição não foi aprovada neste momento. Fale com a coordenação para entender os próximos passos.",
};

export function rotuloCategoriasEvento(categorias: CategoriaAtleta[]) {
  if (categorias.length === 0) return "Todas as categorias";
  return categorias.map((categoria) => rotuloCategoriaAtleta[categoria]).join(" · ");
}
