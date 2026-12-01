export type BlocoTrilha =
  | "Fundamentos"
  | "Ondas"
  | "Rotações"
  | "Aéreos"
  | "Dropknee"
  | "Combinações";

export type FaseTrilha = {
  id: string;
  numero: number;
  nome: string;
  termo: string;
  bloco: BlocoTrilha;
  descricao: string;
};

/**
 * Trilha autodeclarada de bodyboard. A ordem é a progressão sugerida:
 * fundamentos, manobras de onda, rotações, aéreos, dropknee e combinações.
 */
export const TRILHA: FaseTrilha[] = [
  {
    id: "posicao-deitada",
    numero: 1,
    nome: "Posição deitada",
    termo: "Prone position",
    bloco: "Fundamentos",
    descricao:
      "Mantenha o corpo centralizado na prancha, com as mãos nos cantos e o olhar à frente. É a base de equilíbrio para remar, descer e fazer as primeiras manobras.",
  },
  {
    id: "remada",
    numero: 2,
    nome: "Remada",
    termo: "Paddling",
    bloco: "Fundamentos",
    descricao:
      "Alterne os braços em movimento de crawl e use as pernas com os fins para ganhar velocidade. Em água calma, os braços ajudam; na espuma, as pernas completam a força.",
  },
  {
    id: "duck-dive",
    numero: 3,
    nome: "Duck dive",
    termo: "Passagem de espuma",
    bloco: "Fundamentos",
    descricao:
      "Afunde o bico da prancha, apoie um joelho na cauda e chute com os fins para passar por baixo da espuma. Saia do outro lado com impulso, sem soltar as bordas.",
  },
  {
    id: "espuma",
    numero: 4,
    nome: "Espuma",
    termo: "Whitewater",
    bloco: "Fundamentos",
    descricao:
      "Deite com o peso à frente e o bico alinhado para pegar a espuma sem afundar. Use o corpo e as pernas para manter a velocidade até a onda abrir.",
  },
  {
    id: "drop",
    numero: 5,
    nome: "Drop",
    termo: "Descida da onda",
    bloco: "Fundamentos",
    descricao:
      "Depois da remada, aponte o bico para a parede da onda e leve o peso para a frente. A descida deve ser rápida e controlada, sem perder contato com a face.",
  },
  {
    id: "trim",
    numero: 6,
    nome: "Trim",
    termo: "Linha de deslize",
    bloco: "Fundamentos",
    descricao:
      "Encontre a linha de maior velocidade na face, com o corpo alongado e o peso avançado. Ajuste a posição para acelerar ou frear sem perder o controle.",
  },
  {
    id: "bottom-turn",
    numero: 7,
    nome: "Bottom turn",
    termo: "Curva de base",
    bloco: "Ondas",
    descricao:
      "Na base da onda, pressione a borda interna com o braço e o quadril para transformar a descida em velocidade. É o movimento que prepara todas as manobras seguintes.",
  },
  {
    id: "cutback",
    numero: 8,
    nome: "Cutback",
    termo: "Curva de retorno",
    bloco: "Ondas",
    descricao:
      "Volte em arco na direção da espuma para recuperar a parte mais forte da onda. Use a troca de borda e o olhar para desenhar uma curva fluida.",
  },
  {
    id: "top-turn",
    numero: 9,
    nome: "Top turn",
    termo: "Curva no topo",
    bloco: "Ondas",
    descricao:
      "Suba até a parte alta da onda e faça uma curva curta para voltar à face. Mantenha a velocidade e use a borda interna para controlar o retorno.",
  },
  {
    id: "off-the-lip",
    numero: 10,
    nome: "Off-the-lip",
    termo: "Batida na lip",
    bloco: "Ondas",
    descricao:
      "Atinja a lip com velocidade e bata o bico de lado, projetando a prancha de volta para a face. A saída deve ser controlada, com o corpo compacto sobre a prancha.",
  },
  {
    id: "floater",
    numero: 11,
    nome: "Floater",
    termo: "Flutuação na espuma",
    bloco: "Ondas",
    descricao:
      "Passe por cima de uma seção que está quebrando, mantendo a prancha na superfície. Aterrisse com o peso centralizado para continuar a linha.",
  },
  {
    id: "tubo",
    numero: 12,
    nome: "Tubo",
    termo: "Barrel",
    bloco: "Ondas",
    descricao:
      "Entre na parte oca da onda e ajuste a velocidade para ficar atrás da lip. Use a mão interna para segurar a linha e saia quando a onda fechar.",
  },
  {
    id: "roll",
    numero: 13,
    nome: "Roll",
    termo: "El rollo",
    bloco: "Rotações",
    descricao:
      "Use a lip para girar o corpo e a prancha em um rolamento lateral, mantendo a prancha junto ao corpo. Aterrisse com a base da prancha voltada para a onda.",
  },
  {
    id: "360",
    numero: 14,
    nome: "360",
    termo: "Giro completo",
    bloco: "Rotações",
    descricao:
      "Com velocidade e o peso à frente, gire o corpo e a prancha 360 graus na face ou na espuma. Olhe na direção do giro e reengate a borda ao terminar.",
  },
  {
    id: "reverse",
    numero: 15,
    nome: "Reverse",
    termo: "360 reverso",
    bloco: "Rotações",
    descricao:
      "Faça o mesmo giro de 360, mas iniciando para o lado oposto, em direção à onda. Exige leitura de linha e controle para sair virado para a parede.",
  },
  {
    id: "reverse-rollo",
    numero: 16,
    nome: "Reverse rollo",
    termo: "Rolo invertido",
    bloco: "Rotações",
    descricao:
      "Faça um rolamento no sentido contrário ao el rollo, usando a mão de fora para iniciar o giro. É uma manobra de contra-rotação para quem já domina o roll.",
  },
  {
    id: "ars",
    numero: 17,
    nome: "ARS",
    termo: "Air roll spin",
    bloco: "Rotações",
    descricao:
      "Combine o impulso da lip, um el rollo e uma rotação de 360 no ar. A saída termina na face ou na espuma e exige muita velocidade e comprometimento.",
  },
  {
    id: "invert",
    numero: 18,
    nome: "Invert",
    termo: "Aéreo invertido",
    bloco: "Rotações",
    descricao:
      "Projete-se acima da lip com a prancha e o corpo em posição invertida por um instante. Gire de volta no mesmo sentido para aterrissar de forma controlada.",
  },
  {
    id: "backflip",
    numero: 19,
    nome: "Backflip",
    termo: "Mortal para trás",
    bloco: "Rotações",
    descricao:
      "Saia da lip quase na vertical e gire o corpo para trás, cruzando as pernas e mantendo a prancha próxima. A aterrissagem exige precisão e proteção do pescoço.",
  },
  {
    id: "air",
    numero: 20,
    nome: "Air",
    termo: "Aéreo reto",
    bloco: "Aéreos",
    descricao:
      "Use uma seção íngreme para saltar e passar com a prancha acima da lip. Mantenha o corpo compacto e aterrisse sobre a face, pronto para reengatar a borda.",
  },
  {
    id: "air-forward",
    numero: 21,
    nome: "Air forward",
    termo: "Aéreo 180",
    bloco: "Aéreos",
    descricao:
      "Saia da lip em um giro frontal de 180 graus, virando o corpo e a prancha para a frente. Aterrisse em uma parte aberta da onda para continuar a linha.",
  },
  {
    id: "air-reverse",
    numero: 22,
    nome: "Air reverse",
    termo: "Aéreo reverso",
    bloco: "Aéreos",
    descricao:
      "Suba com velocidade, bata a lip em ângulo e gire na direção da onda durante o salto. O giro deve ser compacto, com as pernas cruzadas para acelerar a rotação.",
  },
  {
    id: "air-360",
    numero: 23,
    nome: "Air 360",
    termo: "Giro aéreo completo",
    bloco: "Aéreos",
    descricao:
      "Use um salto alto para completar um giro de 360 graus antes de aterrissar. Mantenha o olhar na direção do giro e abra as pernas para interromper a rotação.",
  },
  {
    id: "dropknee-base",
    numero: 24,
    nome: "Dropknee base",
    termo: "DK stance",
    bloco: "Dropknee",
    descricao:
      "Suba com uma perna à frente e o joelho oposto apoiado na prancha, mantendo o pé de trás na água. Use o peso do corpo e as bordas para equilibrar e virar.",
  },
  {
    id: "dropknee-cutback",
    numero: 25,
    nome: "Dropknee cutback",
    termo: "DK cutback",
    bloco: "Dropknee",
    descricao:
      "Na posição DK, faça uma curva de retorno em direção à espuma. Mantenha o joelho firme, o peso na frente e a borda engajada durante o arco.",
  },
  {
    id: "dropknee-360",
    numero: 26,
    nome: "Dropknee 360",
    termo: "DK 360",
    bloco: "Dropknee",
    descricao:
      "Gire 360 graus mantendo a base dropknee e o corpo compacto. A prancha gira com o peso do atleta, e o pé de trás ajuda a controlar a saída.",
  },
  {
    id: "dropknee-ars",
    numero: 27,
    nome: "Dropknee ARS",
    termo: "DK ARS",
    bloco: "Dropknee",
    descricao:
      "Leve o ARS para a base dropknee: saia da lip, combine o roll e o giro e aterrisse na face. É uma manobra avançada, para quem já domina o DK e o ARS.",
  },
  {
    id: "dropknee-floater",
    numero: 28,
    nome: "Dropknee floater",
    termo: "DK floater",
    bloco: "Dropknee",
    descricao:
      "Passe de dropknee sobre a lip que quebra, mantendo a prancha deslizando na superfície. Use a mão na borda no contato e solte no final para equilibrar a aterrissagem.",
  },
  {
    id: "gyroll",
    numero: 29,
    nome: "Gyroll",
    termo: "Rollo + front flip",
    bloco: "Combinações",
    descricao:
      "Combine um el rollo com um giro frontal antes de aterrissar. É uma manobra de combinação para quem já controla o roll e o front flip.",
  },
  {
    id: "hubb-air",
    numero: 30,
    nome: "Hubb Air",
    termo: "Air 360 + roll",
    bloco: "Combinações",
    descricao:
      "Junte um air 360 e um el rollo no mesmo salto, mantendo o corpo compacto e a prancha presa. É uma combinação extrema, com aterrissagem na face.",
  },
];

export const TOTAL_FASES = TRILHA.length;

export function buscarFase(faseId: string) {
  return TRILHA.find((fase) => fase.id === faseId) ?? null;
}

export function indiceDaFase(faseId: string) {
  return TRILHA.findIndex((fase) => fase.id === faseId);
}

export function faseEstaConcluida(
  faseId: string,
  concluidas: ReadonlySet<string>,
) {
  return concluidas.has(faseId);
}

export function faseEstaDesbloqueada(
  faseId: string,
  concluidas: ReadonlySet<string>,
) {
  const indice = indiceDaFase(faseId);
  if (indice < 0) return false;
  if (indice === 0) return true;
  return concluidas.has(TRILHA[indice - 1].id);
}

export function faseAtual(concluidas: ReadonlySet<string>) {
  return TRILHA.find((fase) => !concluidas.has(fase.id)) ?? null;
}

export function proximaFase(faseId: string) {
  const indice = indiceDaFase(faseId);
  if (indice < 0 || indice >= TRILHA.length - 1) return null;
  return TRILHA[indice + 1];
}

export function contarFasesConcluidas(concluidas: ReadonlySet<string>) {
  return TRILHA.reduce(
    (total, fase) => total + (concluidas.has(fase.id) ? 1 : 0),
    0,
  );
}
