"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Modal from "@/components/ui/Modal";
import { useDados } from "@/lib/store";
import type { CategoriaNoticia, Noticia } from "@/lib/types";
import { hojeISO } from "@/lib/format";
import {
  Image as ImageIcon,
  Trash,
  X,
} from "@/components/ui/Icons";

const categorias: CategoriaNoticia[] = [
  "Aviso",
  "Treino",
  "Competição",
  "Comunidade",
  "Notícia",
];

const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024;
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];

type FormNoticia = {
  titulo: string;
  resumo: string;
  conteudo: string;
  categoria: CategoriaNoticia;
  imagem: string;
  autor: string;
  publicada: boolean;
  destaque: boolean;
  publicadoEm: string;
};

export default function ModalNoticia({
  noticia,
  onClose,
}: {
  noticia?: Noticia;
  onClose: () => void;
}) {
  const { criarNoticia, atualizarNoticia } = useDados();
  const [form, setForm] = useState<FormNoticia>({
    titulo: noticia?.titulo ?? "",
    resumo: noticia?.resumo ?? "",
    conteudo: noticia?.conteudo ?? "",
    categoria: noticia?.categoria ?? "Notícia",
    imagem: noticia?.imagem ?? "",
    autor: noticia?.autor ?? "Equipe Vencedores",
    publicada: noticia?.publicada ?? true,
    destaque: noticia?.destaque ?? false,
    publicadoEm:
      noticia?.publicadoEm ?? hojeISO(),
  });
  const [erro, setErro] = useState<string | null>(null);
  const [erroImagem, setErroImagem] = useState<string | null>(null);
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const inputImagemRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!noticia) return;
    setForm({
      titulo: noticia.titulo,
      resumo: noticia.resumo,
      conteudo: noticia.conteudo,
      categoria: noticia.categoria,
      imagem: noticia.imagem,
      autor: noticia.autor,
      publicada: noticia.publicada,
      destaque: noticia.destaque,
      publicadoEm: noticia.publicadoEm,
    });
  }, [noticia]);

  const definir = <K extends keyof FormNoticia>(
    campo: K,
    valor: FormNoticia[K]
  ) => setForm((atual) => ({ ...atual, [campo]: valor }));

  const enviarImagem = async (
    evento: React.ChangeEvent<HTMLInputElement>
  ) => {
    const arquivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!arquivo) return;

    setErroImagem(null);

    if (!TIPOS_IMAGEM.includes(arquivo.type)) {
      setErroImagem("Envie uma imagem JPEG, PNG ou WebP.");
      return;
    }

    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      setErroImagem("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setEnviandoImagem(true);

    try {
      const dados = new FormData();
      dados.append("imagem", arquivo);

      const resposta = await fetch("/api/admin/upload-noticia", {
        method: "POST",
        body: dados,
      });
      const corpo = (await resposta.json().catch(() => ({}))) as {
        url?: string;
        erro?: string;
      };

      if (!resposta.ok || typeof corpo.url !== "string") {
        setErroImagem(
          corpo.erro ?? "Não foi possível enviar a imagem. Tente novamente."
        );
        return;
      }

      definir("imagem", corpo.url);
    } catch {
      setErroImagem(
        "Não foi possível conectar. Verifique sua internet e tente novamente."
      );
    } finally {
      setEnviandoImagem(false);
    }
  };

  const removerImagem = () => {
    if (enviandoImagem) return;
    definir("imagem", "");
    setErroImagem(null);
    if (inputImagemRef.current) inputImagemRef.current.value = "";
  };

  const salvar = () => {
    setErro(null);
    if (enviandoImagem) {
      setErro("Aguarde o envio da imagem terminar.");
      return;
    }
    if (!form.imagem.trim()) {
      setErro("Envie uma imagem de capa para a notícia.");
      return;
    }
    if (form.titulo.trim().length < 5) {
      setErro("Informe um título com pelo menos 5 caracteres.");
      return;
    }
    if (form.resumo.trim().length < 10) {
      setErro("O resumo precisa ter pelo menos 10 caracteres.");
      return;
    }
    if (form.conteudo.trim().length < 20) {
      setErro("O conteúdo da notícia precisa ter pelo menos 20 caracteres.");
      return;
    }

    if (noticia) {
      atualizarNoticia(noticia.id, form);
    } else {
      criarNoticia(form);
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={noticia ? "Editar notícia" : "Nova notícia"}
      wide
    >
      <div className="space-y-5">
        <div>
          <span className="field-label">Título</span>
          <input
            value={form.titulo}
            onChange={(e) => definir("titulo", e.target.value)}
            className="input"
            placeholder="Ex.: Treino de sábado confirmado"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <span className="field-label">Categoria</span>
            <select
              value={form.categoria}
              onChange={(e) =>
                definir("categoria", e.target.value as CategoriaNoticia)
              }
              className="input"
            >
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="field-label">Autor</span>
            <input
              value={form.autor}
              onChange={(e) => definir("autor", e.target.value)}
              className="input"
            />
          </div>
          <div>
            <span className="field-label">Data de publicação</span>
            <input
              type="date"
              value={form.publicadoEm}
              onChange={(e) => definir("publicadoEm", e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div>
          <span className="field-label">Imagem de capa</span>
          <input
            ref={inputImagemRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void enviarImagem(e)}
            disabled={enviandoImagem}
            aria-describedby="imagem-ajuda imagem-status"
            className="block w-full cursor-pointer text-xs text-ink/65 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-[10px] file:font-bold file:uppercase file:tracking-wider file:text-white hover:file:bg-ink-700 disabled:cursor-wait disabled:opacity-60"
          />
          <p id="imagem-ajuda" className="mt-2 text-[11px] leading-relaxed text-ink/60">
            JPEG, PNG ou WebP, até 5 MB. A imagem é enviada para o Storage do
            Supabase.
          </p>

          <div className="relative mt-3 aspect-[16/7] overflow-hidden rounded-xl border border-ink/10 bg-ink/5">
            {form.imagem ? (
              <Image
                src={form.imagem}
                alt="Prévia da imagem de capa"
                fill
                sizes="640px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-ink/30">
                <ImageIcon size={24} />
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Nenhuma imagem enviada
                </span>
              </div>
            )}
            {enviandoImagem && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/70 text-xs font-bold uppercase tracking-wider text-white">
                Enviando imagem...
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputImagemRef.current?.click()}
              disabled={enviandoImagem}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink/65 transition hover:border-ink/35 disabled:cursor-wait disabled:opacity-60"
            >
              <ImageIcon size={14} />
              {form.imagem ? "Trocar imagem" : "Escolher imagem"}
            </button>
            {form.imagem && (
              <button
                type="button"
                onClick={removerImagem}
                disabled={enviandoImagem}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink/60 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-wait disabled:opacity-60"
              >
                <Trash size={14} /> Remover imagem
              </button>
            )}
          </div>

          <div id="imagem-status" aria-live="polite" className="mt-2">
            {erroImagem && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {erroImagem}
              </p>
            )}
          </div>
        </div>

        <div>
          <span className="field-label">Resumo</span>
          <textarea
            value={form.resumo}
            onChange={(e) => definir("resumo", e.target.value)}
            rows={2}
            className="input resize-none"
            placeholder="Frase curta que aparece nos cards"
          />
        </div>

        <div>
          <span className="field-label">Conteúdo</span>
          <textarea
            value={form.conteudo}
            onChange={(e) => definir("conteudo", e.target.value)}
            rows={7}
            className="input resize-y"
            placeholder="Separe os parágrafos com uma linha em branco."
          />
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:flex-row sm:gap-8">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={form.publicada}
              onChange={(e) => definir("publicada", e.target.checked)}
              className="h-4 w-4 accent-sun"
            />
            Publicar imediatamente
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={form.destaque}
              onChange={(e) => definir("destaque", e.target.checked)}
              className="h-4 w-4 accent-sun"
            />
            Marcar como destaque
          </label>
        </div>

        {erro && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-ink/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost-dark !px-5 !py-2.5 !text-[11px]"
          >
            <X size={14} /> Cancelar
          </button>
          <button
            type="button"
            onClick={salvar}
            className="btn-sun !px-5 !py-2.5 !text-[11px]"
          >
            {noticia ? "Salvar alterações" : "Publicar notícia"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
