export type Genero = 'ACAO' | 'DRAMA' | 'FICCAO' | 'TERROR' | 'ROMANCE' | 'COMEDIA'

export interface Autor {
  id: number
  nome: string
}

export interface Livro {
  id: number
  googleId: string | null
  nome: string
  dataLancamento: string | null
  foto: string
  descricao: string
  genero: Genero | null
  autor_id: number | null
  autor?: Autor | null
  createdAt: string
  updatedAt: string
}

export interface LivroRequest {
  nome: string
  dataLancamento: string
  foto: string
  descricao: string 
  genero?: Genero
  autorNome: string
}

export interface AutorRequest {
  nome: string
}

export interface LivroGoogle {
  googleId: string
  nome: string
  autor: string | null
  dataLancamento: string | null
  foto: string
  descricao: string
  paginas: number | null
}