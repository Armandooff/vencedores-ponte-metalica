type ErroComMensagem = { message?: string; code?: string } | null;

export function mensagemErroAuth(erro: ErroComMensagem): string {
  const mensagem = (erro?.message ?? "").toLowerCase();

  if (mensagem.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos. Confira os dados e tente novamente.";
  }
  if (mensagem.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.";
  }
  if (mensagem.includes("too many requests") || mensagem.includes("rate limit")) {
    return "Muitas tentativas. Aguarde alguns instantes e tente novamente.";
  }
  if (
    mensagem.includes("failed to fetch") ||
    mensagem.includes("networkerror") ||
    mensagem.includes("network request failed")
  ) {
    return "Não foi possível conectar. Verifique sua internet e tente novamente.";
  }
  if (mensagem.includes("user not found")) {
    return "Não encontramos uma conta com este e-mail.";
  }
  return "Não foi possível entrar. Tente novamente em instantes.";
}

export function mensagemErroDados(erro: ErroComMensagem): string {
  const mensagem = (erro?.message ?? "").toLowerCase();

  if (
    mensagem.includes("failed to fetch") ||
    mensagem.includes("networkerror") ||
    mensagem.includes("network request failed") ||
    mensagem.includes("fetch failed")
  ) {
    return "Não foi possível conectar. Verifique sua internet e puxe para atualizar.";
  }
  if (mensagem.includes("row-level security") || erro?.code === "42501") {
    return "Seu perfil não tem permissão para esta ação. Fale com a coordenação.";
  }
  if (mensagem.includes("jwt") || mensagem.includes("token")) {
    return "Sua sessão expirou. Saia e entre novamente.";
  }
  return "Não foi possível carregar os dados agora. Tente novamente.";
}
