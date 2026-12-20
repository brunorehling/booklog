import type { ItemLista, StatusLeitura } from '../types/ListaType'
import { Capa } from './BookCard'
import Estrelas from './Estrelas'

type ListaBookCardProps = {
  item: ItemLista
  onMudarStatus: (item: ItemLista, novo: StatusLeitura) => void
  onEscreverReview: (item: ItemLista) => void
}

const NOMES_STATUS: Record<StatusLeitura, string> = {
  QUERO_LER: 'Quero ler',
  LENDO: 'Lendo',
  LIDO: 'Lido',
}
const ORDEM: StatusLeitura[] = ['LENDO', 'QUERO_LER', 'LIDO']

const PROXIMO: Partial<Record<StatusLeitura, { para: StatusLeitura; texto: string }>> = {
  QUERO_LER: { para: 'LENDO', texto: 'Comecei' },
  LENDO: { para: 'LIDO', texto: 'Terminei' },
}

function quando(item: ItemLista) {
  const dias = Math.floor((Date.now() - new Date(item.updatedAt).getTime()) / 86_400_000)
  const t = dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : dias < 30 ? `há ${dias} dias` : `em ${new Date(item.updatedAt).toLocaleDateString('pt-BR')}`
  if (item.status === 'LENDO') return `começou ${t}`
  if (item.status === 'LIDO') return `terminou ${t}`
  return `guardado ${t}`
}

export default function ListaBookCard({ item, onMudarStatus, onEscreverReview }: ListaBookCardProps) {
  const { livro } = item
  const proximo = PROXIMO[item.status]
  const idSelect = `status-${item.id}`

  return (
    <div className="grid grid-cols-[48px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-2 border-b border-borda py-3.5 sm:grid-cols-[52px_minmax(0,1fr)_auto] sm:items-center sm:gap-5">
      <Capa livro={livro} className="row-span-2 w-12 sm:row-span-1 sm:w-13" />

      <div className="min-w-0">
        <h3 className="font-titulo text-xl leading-tight font-semibold text-texto-forte sm:text-[1.3rem]">
          {livro.nome}
        </h3>
        <p className="mt-0.5 text-sm text-texto-2">
          {livro.autor?.nome ?? 'Autor desconhecido'} · {quando(item)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {item.review && <Estrelas nota={item.review.nota} />}

        {item.status === 'LIDO' && !item.review && (
          <button type="button" className="btn btn-cta" onClick={() => onEscreverReview(item)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            Escrever review
          </button>
        )}

        {proximo && (
          <button type="button" className="btn" onClick={() => onMudarStatus(item, proximo.para)}>
            {proximo.texto}
          </button>
        )}

        <label htmlFor={idSelect} className="sr-only">Status de {livro.nome}</label>
        <select
          id={idSelect}
          value={item.status}
          onChange={(e) => onMudarStatus(item, e.target.value as StatusLeitura)}
          className="min-h-10 cursor-pointer rounded-lg border border-borda bg-superficie px-2.5 text-sm font-semibold text-texto-forte transition-colors hover:border-texto-forte"
        >
          {ORDEM.map((s) => (
            <option key={s} value={s}>{NOMES_STATUS[s]}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
