import { useEffect, useRef, useState, type FormEvent } from 'react'
import { criarReviewDaLista } from '../services/Lista'
import { getErrorMessage } from '../services/api'
import type { ItemLista } from '../types/ListaType'
import { EscolherNota } from './Estrelas'

type ReviewModalProps = {
  item: ItemLista
  onFechar: () => void
  onPublicada: (review: NonNullable<ItemLista['review']>) => void
}

const MAX_CONTEUDO = 1000

const campoClasses =
  'w-full rounded-lg border border-borda bg-fundo px-3.5 text-base text-texto-forte outline-none transition-colors focus:border-primaria placeholder:text-texto-2/70'

export default function ReviewModal({ item, onFechar, onPublicada }: ReviewModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [titulo, setTitulo] = useState('')
  const [nota, setNota] = useState(0)
  const [conteudo, setConteudo] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  // <dialog> nativo: showModal() já prende o foco e fecha no Esc
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  async function publicar(e: FormEvent) {
    e.preventDefault()
    if (!nota) return setErro('Escolha uma nota de 1 a 5 estrelas.')

    setErro('')
    setEnviando(true)
    try {
      const review = await criarReviewDaLista(item.id, {
        titulo: titulo.trim(),
        nota,
        ...(conteudo.trim() && { conteudo: conteudo.trim() }),
      })
      onPublicada(review)
    } catch (ex) {
      setErro(getErrorMessage(ex))
      setEnviando(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-titulo"
      onClose={onFechar}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      className="modal m-auto max-h-[88vh] w-[min(660px,calc(100%-32px))] rounded-xl border border-borda bg-superficie p-0 text-texto backdrop:bg-black/60"
    >
      <form onSubmit={publicar} className="max-h-[88vh] overflow-y-auto p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="review-titulo" className="font-titulo text-[1.9rem] leading-tight font-semibold text-texto-forte">
              {item.livro.nome}
            </h2>
            <p className="mt-1 text-sm text-texto-2">{item.livro.autor?.nome ?? 'Autor desconhecido'}</p>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => dialogRef.current?.close()}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-texto-2 transition-colors hover:text-texto-forte"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="mb-4 flex flex-col gap-1.5">
          <label htmlFor="review-campo-titulo" className="text-sm font-semibold text-texto-forte">Título da review</label>
          <input
            id="review-campo-titulo"
            required
            maxLength={100}
            autoFocus
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Resuma em uma frase"
            className={`${campoClasses} min-h-11`}
          />
        </div>

        <EscolherNota valor={nota} onChange={setNota} className="mb-4" />

        <div className="mb-2 flex flex-col gap-1.5">
          <label htmlFor="review-campo-conteudo" className="text-sm font-semibold text-texto-forte">
            O que você achou? <span className="font-normal text-texto-2">(opcional)</span>
          </label>
          <textarea
            id="review-campo-conteudo"
            maxLength={MAX_CONTEUDO}
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            className={`${campoClasses} min-h-38 resize-y py-2.5 font-corpo text-[1.08rem] leading-relaxed`}
          />
          <small className="self-end text-xs text-texto-2 tabular-nums">
            {conteudo.length}/{MAX_CONTEUDO}
          </small>
        </div>

        <p role="alert" className="mb-3 min-h-[1.4em] text-sm text-perigo">{erro}</p>

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>Cancelar</button>
          <button type="submit" className="btn btn-cta" disabled={enviando}>
            {enviando ? 'Publicando…' : 'Publicar review'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
