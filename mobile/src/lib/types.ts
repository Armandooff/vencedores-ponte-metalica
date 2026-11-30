export type CategoriaAtleta =
  | "profissional-masculino"
  | "profissional-feminino"
  | "sub14-masculino"
  | "sub14-feminino"
  | "sub16-masculino"
  | "sub16-feminino"
  | "sub18-masculino"
  | "sub18-feminino"
  | "open-masculino"
  | "open-feminino"
  | "40-mais-masculino"
  | "40-mais-feminino"
  | "sub12-masculino"
  | "sub12-feminino";

export type StatusAtleta = "pendente" | "aprovado" | "reprovado";

export type Atleta = {
  id: string;
  userId: string | null;
  nomeCompleto: string;
  email: string;
  telefone: string;
  categoria?: CategoriaAtleta;
  status: StatusAtleta;
  criadoEm: string;
  foto?: string;
  historia?: string;
};

export type Evento = {
  id: string;
  titulo: string;
  descricao: string;
  data: string;
  hora: string;
  local: string;
  ativo: boolean;
  categorias: CategoriaAtleta[];
};

export type Noticia = {
  id: string;
  titulo: string;
  resumo: string;
  conteudo: string;
  categoria: string;
  imagem: string;
  autor: string;
  publicada: boolean;
  destaque: boolean;
  publicadoEm: string;
};
