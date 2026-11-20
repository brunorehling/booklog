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
