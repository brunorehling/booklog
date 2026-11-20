import { useEffect, useState } from "react"
import { getLista } from "../services/Lista"
import { estaLogado } from "../services/Auth"
import { getErrorMessage } from "../services/api"
import type { ItemLista, StatusLeitura } from "../types/ListaType"
import ListaBookCard from "../components/ListaBookCard"

export default function MinhaLista() {
  const [itens, setItens] = useState<ItemLista[]>([])
  const [filtro, setFiltro] = useState<StatusLeitura | undefined>()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  useEffect(() => {
    if (!estaLogado()) {
      setErro("Entre na sua conta pra ver sua lista.")
      setCarregando(false)
      return
    }
    setCarregando(true)
    getLista(filtro) 
      .then(setItens)
      .catch((e) => setErro(getErrorMessage(e)))
      .finally(() => setCarregando(false))
  }, [filtro])

  if (carregando) return <p>Carregando…</p>
  if (erro) return <p>{erro}</p>

  
return(
    <main className="mx-auto max-w-6xl px-4 py-10">
        <ListaBookCard/>
      <ul>
        {itens.map((item) => (
          <li key={item.id}>
            {item.livro.nome} · {item.livro.autor?.nome ?? "Autor desconhecido"} · {item.status}
            {item.review && <span> · {item.review.nota}/5</span>}
          </li>
        ))}
      </ul>
    </main>
)
}