import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { buscarNaGoogle } from "../services/Livros"
import { adicionarNaLista } from "../services/Lista"
import { getErrorMessage } from "../services/api"
import type { LivroGoogle } from "../types/LivroType"

export default function Pesquisa(){
    const [params, setParams] = useSearchParams()
    const q = params.get("q") ?? ""
    const [termo, setTermo] = useState(q)
    const [resultados, setResultados] = useState<LivroGoogle[]>([])
    const [carregando, setCarregando] = useState(!!q.trim())
    const [salvando, setSalvando] = useState<string | null>(null)
    const [erro, setErro] = useState("")
    const navigate = useNavigate()

    const [qAnterior, setQAnterior] = useState(q)
    if (q !== qAnterior) {
        setQAnterior(q)
        setTermo(q)
        setCarregando(!!q.trim())
        setErro("")
    }

    useEffect(() => {
        if (!q.trim()) return
        let ativo = true 
        buscarNaGoogle(q)
        .then((r) => ativo && setResultados(r))
        .catch((e) => ativo && setErro(getErrorMessage(e)))
        .finally(() => ativo && setCarregando(false))
        return () => { ativo = false }
    }, [q])

    function buscar(e: React.FormEvent) {
        e.preventDefault()
        if (termo.trim()) setParams({ q: termo.trim() })
    }

    async function escolher(livro: LivroGoogle) {
        setSalvando(livro.googleId)
        try {
        await adicionarNaLista({ googleId: livro.googleId })
        navigate("/Minhalista")
        } catch (e) {
        setErro(getErrorMessage(e))
        } finally {
        setSalvando(null)
        }
    }

    return (
        <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-titulo mb-6 text-4xl font-bold text-texto-forte">Buscar livro</h1>

        <form onSubmit={buscar} className="mb-6 flex gap-2">
            <input
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Título, autor ou ISBN"
            className="font-ui flex-1 rounded-xl border-2 border-borda bg-superficie px-4 py-2"
            />
            <button className="font-ui rounded-xl bg-primaria px-4 py-2 text-white" disabled={carregando}>
            {carregando ? "Buscando…" : "Buscar"}
            </button>
        </form>

        {erro && <p className="font-ui mb-4 text-texto-2">{erro}</p>}

        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {resultados.map((l) => (
            <li key={l.googleId} className="flex gap-4 rounded-xl border-2 border-borda bg-superficie p-3">
                {l.foto
                ? <img src={l.foto} alt={l.nome} className="h-32 w-22 rounded object-cover" />
                : <div className="h-32 w-22 rounded bg-borda" />}
                <div className="flex flex-1 flex-col">
                <strong className="text-texto-forte">{l.nome}</strong>
                <span className="text-texto-2">{l.autor ?? "Autor desconhecido"}</span>
                {l.dataLancamento && (
                    <span className="text-sm text-texto-2">{new Date(l.dataLancamento).getFullYear()}</span>
                )}
                <button
                    onClick={() => escolher(l)}
                    disabled={salvando === l.googleId}
                    className="font-ui mt-auto self-start rounded-lg bg-primaria px-3 py-1 text-white"
                >
                    {salvando === l.googleId ? "Salvando…" : "Escolher"}
                </button>
                </div>
            </li>
            ))}
        </ul>
        </main>
)
}