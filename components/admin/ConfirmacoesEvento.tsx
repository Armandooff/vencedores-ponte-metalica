"use client";

import { useMemo, useState } from "react";
import AvatarAtleta from "@/components/ui/AvatarAtleta";
import Modal from "@/components/ui/Modal";
import { Trash, Users } from "@/components/ui/Icons";
import { rotuloCategoriaOuPendente } from "@/lib/categorias";
import { formatarData, formatarDataCurta } from "@/lib/format";
import { useDados } from "@/lib/store";
import type { Evento } from "@/lib/types";

export default function ConfirmacoesEvento({
  evento,
  onClose,
}: {
  evento: Evento;
  onClose: () => void;
}) {
  const { db, cancelarConfirmacao } = useDados();
  const [removendo, setRemovendo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const linhas = useMemo(
    () =>
      db.confirmacoes
        .filter((confirmacao) => confirmacao.eventoId === evento.id)
        .map((confirmacao) => ({
          confirmacao,
          atleta: db.atletas.find(
            (atleta) => atleta.id === confirmacao.atletaId
          ),
        }))
        .sort((a, b) =>
          (a.atleta?.nomeCompleto ?? "").localeCompare(
            b.atleta?.nomeCompleto ?? "",
            "pt-BR"
          )
        ),
    [db.atletas, db.confirmacoes, evento.id]
  );

  const remover = async (atletaId: string) => {
    setErro(null);
    setRemovendo(atletaId);
    const resultado = await cancelarConfirmacao(evento.id, atletaId);
    setRemovendo(null);
    if (!resultado.ok) {
      setErro(
        resultado.erro ?? "Não foi possível remover a confirmação."
      );
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Confirmações de presença"
      description={`${evento.titulo} · ${formatarData(evento.data)} · ${evento.hora}`}
      wide
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 rounded-2xl border border-ink/10 bg-cream/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <Users size={16} className="text-sun-700" />
            {linhas.length} confirmado{linhas.length === 1 ? "" : "s"}
          </p>
          <p className="max-w-md text-[11px] leading-relaxed text-ink/60">
            Esta é a pré-confirmação do atleta. A presença real continua sendo
            registrada em “Fazer chamada”.
          </p>
        </div>

        {erro && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {erro}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
          {linhas.length ? (
            <ul className="divide-y divide-ink/10">
              {linhas.map(({ confirmacao, atleta }) => (
                <li
                  key={confirmacao.atletaId}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <AvatarAtleta
                      nome={atleta?.nomeCompleto ?? "Atleta"}
                      foto={atleta?.foto}
                      className="h-10 w-10"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {atleta?.nomeCompleto ?? "Atleta não encontrado"}
                      </p>
                      <p className="truncate text-xs text-ink/65">
                        {atleta?.email ?? "—"}
                      </p>
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-ink/60">
                        {atleta
                          ? rotuloCategoriaOuPendente(atleta.categoria)
                          : "Categoria não disponível"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/60">
                      Confirmado em{" "}
                      {confirmacao.confirmadoEm
                        ? formatarDataCurta(confirmacao.confirmadoEm)
                        : "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => void remover(confirmacao.atletaId)}
                      disabled={removendo === confirmacao.atletaId}
                      aria-label={`Remover confirmação de ${
                        atleta?.nomeCompleto ?? "atleta"
                      }`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink/60 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-wait disabled:opacity-60"
                    >
                      <Trash size={13} />
                      {removendo === confirmacao.atletaId
                        ? "Removendo..."
                        : "Remover"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-12 text-center">
              <Users size={28} className="mx-auto text-ink/20" />
              <p className="mt-3 font-display text-xl uppercase text-ink/60">
                Nenhuma confirmação ainda
              </p>
              <p className="mt-1 text-sm text-ink/60">
                Os atletas confirmam presença pelo painel do atleta.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-ink/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost-dark !px-5 !py-2.5 !text-[11px]"
          >
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  );
}
