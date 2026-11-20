import { api } from './api'
import type { Review } from '../types/ReviewType'
import type { AdicionarListaRequest, ItemLista, ReviewListaRequest, StatusLeitura } from '../types/ListaType'


export async function getLista(status?: StatusLeitura): Promise<ItemLista[]> {
  const { data } = await api.get<ItemLista[]>('/lista', { params: status ? { status } : undefined })
  return data
}

export async function adicionarNaLista(item: AdicionarListaRequest): Promise<ItemLista> {
  const { data } = await api.post<ItemLista>('/lista', item)
  return data
}

export async function atualizarStatus(id: number, status: StatusLeitura): Promise<ItemLista> {
  const { data } = await api.patch<ItemLista>(`/lista/${id}`, { status })
  return data
}

export async function removerDaLista(id: number): Promise<void> {
  await api.delete(`/lista/${id}`)
}

export async function criarReviewDaLista(id: number, review: ReviewListaRequest): Promise<Omit<Review, 'usuario'>> {
  const { data } = await api.post<Omit<Review, 'usuario'>>(`/lista/${id}/review`, review)
  return data
}
