import type { Review } from '../types/ReviewType'
import { Capa } from './BookCard'
import Estrelas from './Estrelas'

type ReviewCardProps = {
  review: Review
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const { livro, usuario } = review

  return (
    <article className="grid grid-cols-[56px_minmax(0,1fr)] gap-3.5 border-b border-borda py-4.5 sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-5 sm:py-5.5">
      <Capa livro={livro} className="w-14 sm:w-19" />

      <div className="min-w-0">
        <h2 className="font-titulo text-xl leading-tight font-semibold wrap-break-word text-texto-forte sm:text-[1.4rem]">
          {livro.nome}
          {livro.autor?.nome && <small className="font-ui text-sm font-normal text-texto-2"> {livro.autor.nome}</small>}
        </h2>

        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[.84rem] text-texto-2">
          <span>
            Review de <strong className="font-semibold text-texto-forte">@{usuario.nome}</strong>
          </span>
          <Estrelas nota={review.nota} />
          <span>· {new Date(review.createdAt).toLocaleDateString('pt-BR')}</span>
        </p>

        <p className="mt-2.5 line-clamp-5 font-corpo text-base leading-[1.55] wrap-break-word text-texto sm:line-clamp-4 sm:text-[1.08rem]">
          {review.conteudo || review.titulo}
        </p>
      </div>
    </article>
  )
}
