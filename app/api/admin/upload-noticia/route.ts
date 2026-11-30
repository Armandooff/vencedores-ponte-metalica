import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TAMANHO_MAXIMO = 5 * 1024 * 1024;
const SEM_CACHE = { "Cache-Control": "no-store" };

type Formato = "jpeg" | "png" | "webp";

const TIPOS: Record<string, Formato> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
};

const EXTENSOES: Record<Formato, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status, headers: SEM_CACHE });
}

function assinatura(buffer: Buffer): Formato | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

async function exigirAdmin() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error: erroSessao,
  } = await supabase.auth.getUser();

  if (erroSessao || !user) {
    return { ok: false as const, resposta: erro("Acesso não autenticado.", 401) };
  }

  const { data: perfil, error: erroPerfil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (erroPerfil) {
    console.error(
      "[api/admin/upload-noticia] verificar perfil:",
      erroPerfil.message
    );
    return {
      ok: false as const,
      resposta: erro("Não foi possível verificar o acesso.", 500),
    };
  }

  if (perfil?.role !== "admin") {
    return {
      ok: false as const,
      resposta: erro("Acesso restrito à coordenação.", 403),
    };
  }

  return { ok: true as const };
}

export async function POST(request: Request) {
  const acesso = await exigirAdmin();
  if (!acesso.ok) return acesso.resposta;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return erro("Não foi possível ler o arquivo enviado.", 400);
  }

  const arquivo = formData.get("imagem");
  if (!(arquivo instanceof File)) {
    return erro("Selecione uma imagem para enviar.", 422);
  }

  if (arquivo.size === 0) {
    return erro("O arquivo enviado está vazio.", 422);
  }

  if (arquivo.size > TAMANHO_MAXIMO) {
    return erro("A imagem deve ter no máximo 5 MB.", 413);
  }

  const tipoDeclarado = arquivo.type.toLowerCase();
  if (tipoDeclarado && !TIPOS[tipoDeclarado]) {
    return erro("Envie uma imagem JPEG, PNG ou WebP.", 415);
  }

  const buffer = Buffer.from(await arquivo.arrayBuffer());
  const formato = assinatura(buffer);

  if (!formato) {
    return erro(
      "O arquivo não é uma imagem JPEG, PNG ou WebP válida.",
      415
    );
  }

  if (tipoDeclarado && TIPOS[tipoDeclarado] !== formato) {
    return erro("O conteúdo do arquivo não corresponde ao tipo informado.", 415);
  }

  const nome = `${randomUUID()}.${EXTENSOES[formato]}`;

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch (falha) {
    console.error(
      "[api/admin/upload-noticia] configuração do Supabase:",
      falha instanceof Error ? falha.message : falha
    );
    return erro("Upload temporariamente indisponível.", 503);
  }

  const { error: erroUpload } = await admin.storage
    .from("noticias")
    .upload(nome, buffer, {
      contentType: tipoDeclarado || `image/${formato}`,
      cacheControl: "31536000",
      upsert: false,
    });

  if (erroUpload) {
    console.error(
      "[api/admin/upload-noticia] upload:",
      erroUpload.message
    );
    return erro("Não foi possível enviar a imagem. Tente novamente.", 500);
  }

  const { data } = admin.storage.from("noticias").getPublicUrl(nome);

  return NextResponse.json(
    { url: data.publicUrl },
    { headers: SEM_CACHE }
  );
}
