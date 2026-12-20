import { useState } from "react"

type EstrelasProps = {
  nota: number         
  mostrarNumero?: boolean
  tamanho?: number     
}

const ESTRELA = 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z'

export default function Estrelas({ nota, mostrarNumero = false, tamanho = 14 }: EstrelasProps) {
  const n = Math.max(0, Math.min(5, Math.round(nota)))

  return (
    <span className="inline-flex items-center gap-1.5 text-[.82rem] text-texto-2 tabular-nums">
      <span className="inline-flex gap-px" role="img" aria-label={`Nota ${n} de 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            width={tamanho}
            height={tamanho}
            aria-hidden="true"
            className={i <= n ? 'fill-estrela' : 'fill-estrela-off'}
          >
            <path d={ESTRELA} />
          </svg>
        ))}
      </span>
      {mostrarNumero && `${n}/5`}
    </span>
  )
}

type EscolherNotaProps = {
  valor: number
  onChange: (nota: number) => void
  className?: string
}

const LEGENDAS = ['', 'Não gostei', 'Fraco', 'Bom', 'Muito bom', 'Excelente']

// seletor de nota: radios de verdade (setas do teclado funcionam), estrelas só como visual
export function EscolherNota({ valor, onChange, className = '' }: EscolherNotaProps) {
  const [hover, setHover] = useState(0)
  const mostrada = hover || valor

  return (
    <fieldset className={className}>
      <legend className="mb-1.5 text-sm font-semibold text-texto-forte">Nota</legend>
      <div className="flex items-center" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <label
            key={i}
            onMouseEnter={() => setHover(i)}
            className="grid size-11 cursor-pointer place-items-center rounded-lg transition-transform hover:scale-110 has-focus-visible:outline-2 has-focus-visible:outline-primaria"
          >
            <input
              type="radio"
              name="nota"
              value={i}
              checked={valor === i}
              onChange={() => onChange(i)}
              className="sr-only"
            />
            <span className="sr-only">{i} {i === 1 ? 'estrela' : 'estrelas'}</span>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" className={i <= mostrada ? 'fill-estrela' : 'fill-estrela-off'}>
              <path d={ESTRELA} />
            </svg>
          </label>
        ))}
        <span className="ml-2.5 text-sm text-texto-2" aria-hidden="true">
          {mostrada ? LEGENDAS[mostrada] : ''}
        </span>
      </div>
    </fieldset>
  )
}
