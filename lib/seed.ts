import type { Atleta, BancoDados, Evento, Noticia } from "./types";

const atletas: Atleta[] = [];

const noticias: Noticia[] = [
  {
    id: "not-006",
    titulo: "Calendário de treinos de dezembro",
    resumo:
      "Confira as datas das últimas atividades do ano e do encerramento da temporada.",
    conteudo:
      "Em dezembro teremos treinos especiais de encerramento da temporada, com presença das famílias e uma confraternização na praia.\n\nO calendário completo será publicado na agenda da área do atleta. Fique de olho!",
    categoria: "Aviso",
    imagem: "/img/ponte.jpg",
    autor: "Coordenação técnica",
    publicada: false,
    destaque: false,
    publicadoEm: "2026-11-20",
  },
];

const eventos: Evento[] = [
  {
    id: "evt-001",
    titulo: "Treino de bodyboard · Sábado",
    descricao:
      "Fundamentos de posicionamento, remada e segurança no mar. Pranchas e coletes disponíveis no local.",
    data: "2026-11-28",
    hora: "07:00",
    local: "Praia de Iracema — em frente à Ponte dos Ingleses",
    ativo: true,
  },
  {
    id: "evt-002",
    titulo: "Treino livre de bodyboard",
    descricao:
      "Sessão aberta com acompanhamento dos professores e integração entre os atletas.",
    data: "2026-12-05",
    hora: "07:00",
    local: "Praia de Iracema — em frente à Ponte dos Ingleses",
    ativo: true,
  },
  {
    id: "evt-003",
    titulo: "Campeonato interno Vencedores",
    descricao:
      "Competição interna com categorias por faixa de idade. Famílias e comunidade convidadas.",
    data: "2026-12-13",
    hora: "08:00",
    local: "Praia de Iracema — em frente à Ponte dos Ingleses",
    ativo: true,
    categorias: [
      "sub12-feminino",
      "sub12-masculino",
      "sub14-feminino",
      "sub14-masculino",
      "sub16-feminino",
      "sub16-masculino",
      "sub18-feminino",
      "sub18-masculino",
    ],
  },
  {
    id: "evt-004",
    titulo: "Roda de conversa com as famílias",
    descricao:
      "Encontro para alinhar o calendário do próximo ano e ouvir a comunidade.",
    data: "2026-12-20",
    hora: "16:00",
    local: "Sede do projeto — Praia de Iracema",
    ativo: true,
  },
];

export const bancoInicial: BancoDados = {
  atletas,
  noticias,
  eventos,
  confirmacoes: [],
};
