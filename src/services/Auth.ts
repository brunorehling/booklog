import { api, TOKEN_KEY, USUARIO_KEY } from './api'
import type { LoginRequest, LoginResponse, Usuario, UsuarioLogado } from '../types/UsuarioType'


export async function login(credenciais: LoginRequest): Promise<UsuarioLogado> {
  const { data } = await api.post<LoginResponse>('/usuarios/login', credenciais)
  localStorage.setItem(TOKEN_KEY, data.token)

  // o login não devolve o nome, então busca o usuário (se falhar, segue sem nome)
  const nome = await api
    .get<Usuario>(`/usuarios/${data.id}`)
    .then((r) => r.data.nome)
    .catch(() => null)

  const usuario: UsuarioLogado = { id: data.id, email: data.email, nome }
  localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario))
  return usuario
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USUARIO_KEY)
}

export function getUsuarioLogado(): UsuarioLogado | null {
  try {
    const salvo = localStorage.getItem(USUARIO_KEY)
    return salvo ? JSON.parse(salvo) : null
  } catch {
    return null
  }
}

export function estaLogado(): boolean {
  return !!localStorage.getItem(TOKEN_KEY)
}
