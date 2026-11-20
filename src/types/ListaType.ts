import type { Livro } from './LivroType'
import type { Review } from './ReviewType'

export type StatusLeitura = 'QUERO_LER' | 'LENDO' | 'LIDO'

export interface ItemLista {
  id: number
  usuarioId: number
  livroId: number
  status: StatusLeitura
  livro: Livro
  review?: Omit<Review, 'usuario' | 'livro'> | null
  createdAt: string
  updatedAt: string
}

export interface AdicionarListaRequest {
  googleId: string
  status?: StatusLeitura
}

export interface ReviewListaRequest {
  titulo: string
  conteudo?: string
  nota: number
}
