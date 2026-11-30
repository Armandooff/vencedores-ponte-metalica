const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const MESES_CURTOS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/** Data de hoje no fuso local, no formato YYYY-MM-DD. */
export function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

type PartesISO = {
  ano: number;
  mes: number;
  dia: number;
  data: Date;
};

function partesISO(iso: string): PartesISO | null {
  const partes = iso.slice(0, 10).split("-").map(Number);
  if (partes.length !== 3 || partes.some((parte) => !Number.isFinite(parte))) {
    return null;
  }

  const [ano, mes, dia] = partes;
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;

  return {
    ano,
    mes,
    dia,
    data: new Date(ano, mes - 1, dia, 12, 0, 0),
  };
}

export function formatarData(iso: string) {
  const partes = partesISO(iso);
  if (!partes) return "—";
  return `${String(partes.dia).padStart(2, "0")} de ${MESES[partes.mes - 1]} de ${partes.ano}`;
}

export function formatarDataCurta(iso: string) {
  const partes = partesISO(iso);
  if (!partes) return "—";
  return `${String(partes.dia).padStart(2, "0")}/${String(partes.mes).padStart(2, "0")}/${partes.ano}`;
}

export function partesData(iso: string) {
  const partes = partesISO(iso);
  if (!partes) return { dia: "--", mes: "---", semana: "---" };
  return {
    dia: String(partes.dia).padStart(2, "0"),
    mes: MESES_CURTOS[partes.mes - 1].toUpperCase(),
    semana: DIAS_SEMANA[partes.data.getDay()].toUpperCase(),
  };
}

export function formatarHora(hora: string) {
  return hora.length >= 5 ? hora.slice(0, 5) : hora;
}

export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function primeiroNome(nome: string) {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

export function mascararTelefone(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return telefone;
}

/** Formata progressivamente os dígitos digitados em (00) 00000-0000. */
export function formatarTelefoneParcial(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

export function dataHoraEvento(data: string, hora: string) {
  return `${formatarData(data)} · ${formatarHora(hora)}`;
}
