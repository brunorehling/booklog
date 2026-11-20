import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { estaLogado, getUsuarioLogado, logout } from '../services/Auth'

const TEMA_KEY = 'booklog_tema'
type Tema = 'light' | 'dark'

function temaAtual(): Tema {
  const salvo = localStorage.getItem(TEMA_KEY)
  if (salvo === 'light' || salvo === 'dark') return salvo
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const classeAba = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center justify-center px-3 text-[.78rem] font-bold tracking-[.09em] uppercase border-b-2 -mb-px transition-colors ${
    isActive ? 'border-primaria text-texto-forte' : 'border-transparent text-texto-2 hover:text-texto-forte'
  }`

function Abas({ className }: { className: string }) {
  return (
    <nav aria-label="Seções" className={className}>
      <NavLink to="/" end className={classeAba}>Reviews</NavLink>
      <NavLink to="/Minhalista" className={classeAba}>Minha lista</NavLink>
    </nav>
  )
}

export default function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const logado = estaLogado()
  const usuario = getUsuarioLogado()
  const naTelaDeLogin = location.pathname === '/login' || location.pathname === '/cadastro'

  const [termo, setTermo] = useState(location.pathname === '/busca' ? params.get('q') ?? '' : '')

  const [tema, setTema] = useState<Tema>(temaAtual)
  useEffect(() => {
    document.documentElement.dataset.theme = tema
  }, [tema])
  function trocarTema() {
    const novo = tema === 'dark' ? 'light' : 'dark'
    localStorage.setItem(TEMA_KEY, novo)
    setTema(novo)
  }

  function buscar(e: React.SyntheticEvent) {
    e.preventDefault()
    if (termo.trim()) navigate(`/busca?q=${encodeURIComponent(termo.trim())}`)
  }

  function sair() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-10 border-b border-borda bg-fundo/90 backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-2.5 md:h-16 md:flex-nowrap md:gap-6 md:py-0">
        <Link to="/" aria-label="Booklog, início" className="flex items-center gap-2 font-titulo text-[1.6rem] leading-none font-bold tracking-tight text-texto-forte">
          <svg className="size-6 text-primaria" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
            <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
          </svg>
          Booklog
        </Link>

        <Abas className="hidden self-stretch md:flex" />

        <form
          role="search"
          onSubmit={buscar}
          className="order-3 flex h-9.5 w-full items-center gap-1.5 rounded-full border border-transparent bg-superficie-2 px-3 transition-colors focus-within:border-primaria focus-within:bg-superficie md:order-0 md:ml-auto md:w-60"
        >
          <svg className="size-4 shrink-0 text-texto-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label htmlFor="busca-topo" className="sr-only">Buscar livro ou autor</label>
          <input
            id="busca-topo"
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Buscar livro ou autor"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-texto-2"
          />
        </form>

        <div className="ml-auto flex min-w-0 items-center gap-1.5 md:ml-0">
          {logado && (
            <span className="hidden max-w-[14ch] truncate text-sm text-texto-2 sm:inline">
              Olá, {usuario?.nome ?? usuario?.email}
            </span>
          )}

          <button
            type="button"
            onClick={trocarTema}
            title="Trocar tema"
            aria-label={tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
            className="grid size-10 place-items-center rounded-lg text-texto-2 transition-colors hover:text-texto-forte"
          >
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
            </svg>
          </button>

          {logado ? (
            <button type="button" onClick={sair} className="btn bg-transparent">Sair</button>
          ) : !naTelaDeLogin && (
            <>
              <Link to="/login" state={{ from: location.pathname }} className="btn bg-transparent">Entrar</Link>
              <Link to="/cadastro" state={{ from: location.pathname }} className="btn btn-cta hidden sm:inline-flex">Criar conta</Link>
            </>
          )}
        </div>
      </div>

      <Abas className="mx-auto flex max-w-6xl border-t border-borda px-4 md:hidden [&>a]:min-h-11 [&>a]:flex-1" />
    </header>
  )
}
