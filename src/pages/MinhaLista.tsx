import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { atualizarStatus, getLista } from "../services/Lista"
import { estaLogado } from "../services/Auth"
import { getErrorMessage } from "../services/api"
import type { ItemLista, StatusLeitura } from "../types/ListaType"
import ListaBookCard from "../components/ListaBookCard"
import ReviewModal from "../components/ReviewModal"

const PRATELEIRAS: { status: StatusLeitura; titulo: string; vazio: string }[] = [
  { status: "LENDO", titulo: "Lendo agora", vazio: "Nenhum livro aberto agora." },
  { status: "QUERO_LER", titulo: "Quero ler", vazio: "Fila vazia. Busque um livro e guarde pra depois." },
  { status: "LIDO", titulo: "Lidos", vazio: "Quando terminar um livro ele vem pra cá, pronto pra review." },
]

const FILTROS: { valor: StatusLeitura | undefined; nome: string }[] = [
  { valor: undefined, nome: "Todos" },
  { valor: "LENDO", nome: "Lendo" },
  { valor: "QUERO_LER", nome: "Quero ler" },
  { valor: "LIDO", nome: "Lidos" },
]

export default function MinhaLista() {
  const logado = estaLogado()
  const [itens, setItens] = useState<ItemLista[]>([])
  const [filtro, setFiltro] = useState<StatusLeitura | undefined>()
  const [carregando, setCarregando] = useState(logado)
  const [erroApi, setErroApi] = useState("")

  useEffect(() => {
    if (!logado) return
    getLista(filtro)
      .then(setItens)
      .catch((e) => setErroApi(getErrorMessage(e)))
      .finally(() => setCarregando(false))
  }, [filtro, logado])

  function trocarFiltro(novo: StatusLeitura | undefined) {
    if (novo === filtro) return
    setCarregando(true)
    setErroApi("")
    setFiltro(novo)
  }

  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean } | null>(null)
  const timerAviso = useRef<number | undefined>(undefined)
  function avisar(texto: string, erro = false) {
    setAviso({ texto, erro })
    clearTimeout(timerAviso.current)
    timerAviso.current = window.setTimeout(() => setAviso(null), 3000)
  }

  async function mudarStatus(item: ItemLista, novo: StatusLeitura) {
    if (novo === item.status) return
    const antes = itens
    setItens((lista) => lista.map((i) => (i.id === item.id ? { ...i, status: novo, updatedAt: new Date().toISOString() } : i)))

    try {
      const atualizado = await atualizarStatus(item.id, novo)
      setItens((lista) => lista.map((i) => (i.id === item.id ? { ...i, status: atualizado.status, updatedAt: atualizado.updatedAt } : i)))
      avisar(novo === "LIDO" ? `“${item.livro.nome}” foi pra Lidos` : novo === "LENDO" ? "Boa leitura!" : "Voltou pra fila")
    } catch (e) {
      setItens(antes)
      avisar(getErrorMessage(e), true)
    }
  }

  const [itemReview, setItemReview] = useState<ItemLista | null>(null)

  function reviewPublicada(review: NonNullable<ItemLista["review"]>) {
    const id = itemReview?.id
    setItens((lista) => lista.map((i) => (i.id === id ? { ...i, review } : i)))
    setItemReview(null)
    avisar("Review publicada")
  }

  const erro = logado ? erroApi : "Entre na sua conta pra ver sua lista."

  const prateleiras = filtro
    ? PRATELEIRAS.filter((p) => p.status === filtro)
    : PRATELEIRAS.filter((p) => itens.some((i) => i.status === p.status))

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12">
      <section className="flex flex-wrap items-end justify-between gap-5 pt-12 pb-6">
        <div>
          <h1 className="font-titulo text-[clamp(2.3rem,5vw,3.4rem)] leading-tight font-semibold tracking-tight text-texto-forte">
            Minha lista
          </h1>
          <p className="mt-2 max-w-[52ch] text-texto-2">O que você está lendo, o que vem depois e o que já terminou.</p>
        </div>
        <Link to="/busca" className="btn btn-cta">+ Adicionar livro</Link>
      </section>

      <div role="group" aria-label="Filtrar por status" className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[11px] bg-superficie-2 p-0.75">
        {FILTROS.map((f) => {
          const ativo = filtro === f.valor
          return (
            <button
              key={f.nome}
              type="button"
              aria-pressed={ativo}
              onClick={() => trocarFiltro(f.valor)}
              className={`min-h-9.5 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                ativo ? "bg-superficie text-texto-forte shadow-sm" : "text-texto-2 hover:text-texto-forte"
              }`}
            >
              {f.nome}
            </button>
          )
        })}
      </div>

      {carregando && <p className="mt-8 text-texto-2">Carregando…</p>}

      {!carregando && erro && (
        <div className="mt-8 rounded-lg border border-dashed border-borda px-4 py-11 text-center text-texto-2">
          <strong className="mb-1 block font-titulo text-2xl font-semibold text-texto-forte">Ops</strong>
          {erro}
          {!logado && (
            <div className="mt-4">
              <Link to="/login" className="btn btn-primaria">Entrar</Link>
            </div>
          )}
        </div>
      )}

      {!carregando && !erro && itens.length === 0 && !filtro && (
        <div className="mt-8 rounded-lg border border-dashed border-borda px-4 py-11 text-center text-texto-2">
          <strong className="mb-1 block font-titulo text-2xl font-semibold text-texto-forte">Sua lista está vazia</strong>
          Use “Adicionar livro” pra guardar o primeiro.
        </div>
      )}

      {!carregando && !erro && prateleiras.map((p) => {
        const daPrateleira = itens.filter((i) => i.status === p.status)
        return (
          <section key={p.status} className="pt-8" aria-labelledby={`prateleira-${p.status}`}>
            <h2 id={`prateleira-${p.status}`} className="rotulo flex items-baseline gap-2.5 border-b border-borda pb-2">
              {p.titulo} <small className="tabular-nums">{daPrateleira.length}</small>
            </h2>
            {daPrateleira.length ? (
              <ul>
                {daPrateleira.map((item) => (
                  <li key={item.id}>
                    <ListaBookCard item={item} onMudarStatus={mudarStatus} onEscreverReview={setItemReview} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-b border-borda py-4.5 text-sm text-texto-2">{p.vazio}</p>
            )}
          </section>
        )
      })}

      {itemReview && (
        <ReviewModal item={itemReview} onFechar={() => setItemReview(null)} onPublicada={reviewPublicada} />
      )}

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-lg px-4.5 py-2.5 text-sm font-medium shadow-capa transition-transform duration-200 ${
          aviso ? "translate-y-0" : "translate-y-36"
        } ${aviso?.erro ? "bg-perigo text-white" : "bg-texto-forte text-fundo"}`}
      >
        {aviso?.texto}
      </div>
    </main>
  )
}
