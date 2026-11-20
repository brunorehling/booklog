import { useState } from 'react'
import type { Genero, Livro } from '../types/LivroType'

type BookCardProps = {
  livro: Livro
  onClick?: (livro: Livro) => void
}

const GENEROS: Record<Genero, string> = {
  ACAO: 'Ação',
  DRAMA: 'Drama',
  FICCAO: 'Ficção',
  TERROR: 'Terror',
  ROMANCE: 'Romance',
  COMEDIA: 'Comédia',
}

function corDaCapa(texto: string) {
  let h = 0
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) % 360
  return `hsl(${h} 42% 36%)`
}

type CapaProps = {
  livro: Pick<Livro, 'nome' | 'foto'> & { autor?: Livro['autor'] }
  compacta?: boolean
  className?: string 
}

export function Capa({ livro, compacta = false, className }: CapaProps) {
  const [erro, setErro] = useState(false)
  const tamanho = className ?? (compacta ? 'w-13' : 'w-20 sm:w-24')

  if (livro.foto && !erro) {
    return (
      <img
        src={livro.foto}
        alt={`Capa de ${livro.nome}`}
        loading="lazy"
        onError={() => setErro(true)}
        className={`capa ${tamanho}`}
      />
    )
  }

  return (
    <div aria-hidden="true" style={{ backgroundColor: corDaCapa(livro.nome) }} className={`capa ${tamanho}`}>
      <div className="capa-dentro">
        <span className="capa-titulo">{livro.nome}</span>
        <span className="capa-linha" />
        {livro.autor?.nome && <span className="capa-autor">{livro.autor.nome}</span>}
      </div>
    </div>
  )
}

export default function BookCard({ livro, onClick }: BookCardProps) {
  const ano = livro.dataLancamento ? new Date(livro.dataLancamento).getFullYear() : null

  const conteudo = (
    <>
      <Capa livro={livro} />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="font-titulo text-2xl leading-tight font-bold text-balance text-texto-forte">
          {livro.nome}
        </h3>

        <p className="font-ui text-sm text-texto-2">
          {livro.autor?.nome ?? 'Autor desconhecido'}
          {ano && <> · {ano}</>}
        </p>

        {livro.genero && (
          <span className="font-ui w-fit rounded-full bg-superficie-2 px-2.5 py-0.5 text-xs font-semibold text-primaria">
            {GENEROS[livro.genero]}
          </span>
        )}

        {livro.descricao && (
          <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-texto">{livro.descricao}</p>
        )}
      </div>
    </>
  )

  const classes =
    'flex w-full gap-4 rounded-2xl border-2 border-borda bg-superficie p-4 text-left transition-colors duration-200 sm:gap-5 sm:p-5'

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => onClick(livro)}
        className={`${classes} cursor-pointer hover:border-primaria hover:bg-superficie-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primaria`}
      >
        {conteudo}
      </button>
    )
  }

  return <article className={classes}>{conteudo}</article>
}
