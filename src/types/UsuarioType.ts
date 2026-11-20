export interface Usuario {
  id: number
  nome: string
  email?: string
  createdAt: string
  updatedAt: string
}

export interface CriarUsuarioRequest {
  nome: string
  email: string
  senha: string
}

export interface LoginRequest {
  email: string
  senha: string
}

// POST /usuarios/login devolve só id, email e token (sem o nome)
export interface LoginResponse {
  id: number
  email: string
  token: string
}

// O que fica salvo no localStorage depois do login (o nome vem de GET /usuarios/:id)
export interface UsuarioLogado {
  id: number
  email: string
  nome: string | null
}
