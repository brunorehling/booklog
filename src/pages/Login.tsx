import { useEffect, useId, useState } from "react"
import type { ReactNode } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { Capa } from "../components/BookCard"
import { estaLogado, login } from "../services/Auth"
import { criarUsuario } from "../services/Usuarios"
import { getReviews } from "../services/Reviews"
import { getErrorMessage } from "../services/api"
import type { Review } from "../types/ReviewType"

type Modo = "entrar" | "criar"
type CampoNome = "nome" | "email" | "senha"

const REGRAS_SENHA = [
  { id: "tam", texto: "8 caracteres ou mais", ok: (s: string) => s.length >= 8 },
  { id: "min", texto: "Uma letra minúscula", ok: (s: string) => /[a-z]/.test(s) },
  { id: "mai", texto: "Uma letra maiúscula", ok: (s: string) => /[A-Z]/.test(s) },
  { id: "num", texto: "Um número", ok: (s: string) => /[0-9]/.test(s) },
  { id: "sim", texto: "Um símbolo, como ! ou @", ok: (s: string) => /[^a-zA-Z0-9]/.test(s) },
]

const TEXTOS = {
  entrar: {
    titulo: "Entrar no Booklog",
    sub: "Sua lista e suas reviews estão do jeito que você deixou.",
    botao: "Entrar",
    enviando: "Entrando…",
  },
  criar: {
    titulo: "Criar sua conta",
    sub: "Leva menos de um minuto. Depois é só montar sua lista e escrever.",
    botao: "Criar conta",
    enviando: "Criando conta…",
  },
}

const inputClasses =
  "font-ui min-h-12 w-full rounded-[10px] border-2 border-borda bg-superficie px-3.5 text-base text-texto-forte outline-none transition-colors duration-200 placeholder:text-texto-2/70 focus:border-primaria aria-[invalid=true]:border-perigo"

export default function Login({ modo }: { modo: Modo }) {
  const navigate = useNavigate()
  const location = useLocation()
  const destino = (location.state as { from?: string } | null)?.from ?? "/"
  const criar = modo === "criar"
  const t = TEXTOS[modo]

  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [tocado, setTocado] = useState<Partial<Record<CampoNome, boolean>>>({})
  const [enviando, setEnviando] = useState(false)
  const [erroGeral, setErroGeral] = useState("")
  const [trechos, setTrechos] = useState<Review[]>([])

  const uid = useId()
  const ids = { nome: `${uid}-nome`, email: `${uid}-email`, senha: `${uid}-senha` }

  const [modoAnterior, setModoAnterior] = useState(modo)
  if (modo !== modoAnterior) {
    setModoAnterior(modo)
    setTocado({})
    setErroGeral("")
  }

  useEffect(() => {
    getReviews()
      .then((rs) =>
        setTrechos(
          rs
            .filter((r) => r.conteudo && r.livro)
            .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
            .slice(0, 3)
        )
      )
      .catch(() => setTrechos([]))
  }, [])

  if (estaLogado()) return <Navigate to={destino} replace />

  const erros: Record<CampoNome, string> = {
    nome: criar && !nome.trim() ? "Conta pra gente seu nome." : "",
    email: !email.trim()
      ? "Digite seu e-mail."
      : !/^\S+@\S+\.\S+$/.test(email.trim())
        ? "Esse e-mail parece incompleto."
        : "",
    senha: !senha
      ? "Digite sua senha."
      : criar && !REGRAS_SENHA.every((r) => r.ok(senha))
        ? "A senha ainda não cumpre todas as regras."
        : "",
  }
  const erroVisivel = (c: CampoNome) => (tocado[c] ? erros[c] : "")
  const tocar = (c: CampoNome) => () => setTocado((t) => ({ ...t, [c]: true }))

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setTocado({ nome: true, email: true, senha: true })

    const campos: CampoNome[] = criar ? ["nome", "email", "senha"] : ["email", "senha"]
    const primeiroErro = campos.find((c) => erros[c])
    if (primeiroErro) {
      document.getElementById(ids[primeiroErro])?.focus()
      return
    }

    setEnviando(true)
    setErroGeral("")
    try {
      const emailLimpo = email.trim().toLowerCase()
      if (criar) await criarUsuario({ nome: nome.trim(), email: emailLimpo, senha })
      await login({ email: emailLimpo, senha })
      navigate(destino, { replace: true })
    } catch (err) {
      setErroGeral(getErrorMessage(err))
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto grid max-w-6xl items-start gap-16 px-4 py-10 sm:py-14 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-24">
      <section aria-labelledby="auth-titulo">
        <h1 id="auth-titulo" className="font-titulo text-[2.6rem] leading-[1.05] font-bold text-balance text-texto-forte sm:text-5xl">
          {t.titulo}
        </h1>
        <p className="mt-3 leading-relaxed text-texto-2">{t.sub}</p>

        <nav aria-label="Entrar ou criar conta" className="mt-8 flex border-b-2 border-borda">
          <AbaAuth to="/login" ativa={!criar} state={location.state}>Entrar</AbaAuth>
          <AbaAuth to="/cadastro" ativa={criar} state={location.state}>Criar conta</AbaAuth>
        </nav>

        <form onSubmit={enviar} noValidate className="mt-7 flex flex-col gap-5">
          {criar && (
            <Campo id={ids.nome} label="Nome" erro={erroVisivel("nome")}>
              <input
                id={ids.nome}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                onBlur={tocar("nome")}
                maxLength={45}
                autoComplete="name"
                autoFocus
                placeholder="Como a turma vai te ver"
                aria-invalid={!!erroVisivel("nome")}
                aria-describedby={erroVisivel("nome") ? `${ids.nome}-erro` : undefined}
                className={inputClasses}
              />
            </Campo>
          )}

          <Campo id={ids.email} label="E-mail" erro={erroVisivel("email")}>
            <input
              id={ids.email}
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={tocar("email")}
              maxLength={45}
              autoComplete="email"
              autoFocus={!criar}
              placeholder="voce@email.com"
              aria-invalid={!!erroVisivel("email")}
              aria-describedby={erroVisivel("email") ? `${ids.email}-erro` : undefined}
              className={inputClasses}
            />
          </Campo>

          <Campo id={ids.senha} label="Senha" erro={erroVisivel("senha")}>
            <div className="relative">
              <input
                id={ids.senha}
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                onBlur={tocar("senha")}
                maxLength={60}
                autoComplete={criar ? "new-password" : "current-password"}
                aria-invalid={!!erroVisivel("senha")}
                aria-describedby={[criar && `${ids.senha}-regras`, erroVisivel("senha") && `${ids.senha}-erro`].filter(Boolean).join(" ") || undefined}
                className={`${inputClasses} pr-12`}
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? "Esconder senha" : "Mostrar senha"}
                aria-pressed={mostrarSenha}
                className="absolute top-1/2 right-0.5 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-texto-2 transition-colors duration-200 hover:text-primaria focus-visible:outline-3 focus-visible:outline-primaria"
              >
                {mostrarSenha ? <IconeOlhoFechado /> : <IconeOlho />}
              </button>
            </div>

            {criar && (
              <ul id={`${ids.senha}-regras`} className="font-ui mt-1 grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                {REGRAS_SENHA.map((r) => {
                  const ok = r.ok(senha)
                  return (
                    <li key={r.id} className={`flex items-center gap-2 transition-colors duration-200 ${ok ? "text-texto" : "text-texto-2"}`}>
                      <span
                        aria-hidden="true"
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${ok ? "border-cta bg-cta text-white" : "border-borda"}`}
                      >
                        {ok && (
                          <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                        )}
                      </span>
                      {r.texto}
                      <span className="sr-only">{ok ? "(cumprida)" : "(pendente)"}</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </Campo>

          {erroGeral && (
            <p role="alert" className="font-ui border-l-[3px] border-perigo py-1 pl-3 text-sm text-perigo">
              {erroGeral}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            aria-busy={enviando}
            className="font-ui mt-1 min-h-12 w-full cursor-pointer rounded-[10px] bg-primaria font-semibold text-sobre-primaria transition-colors duration-200 hover:bg-primaria-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primaria disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? t.enviando : t.botao}
          </button>
        </form>
      </section>

      {trechos.length > 0 && (
        <aside aria-label="Últimas reviews da turma" className="hidden border-l-2 border-borda pt-4 pl-10 md:block lg:pl-14">
          <p className="font-ui text-xs font-bold tracking-[0.08em] text-primaria uppercase">Enquanto isso, na turma</p>
          <ul>
            {trechos.map((r) => (
              <li key={r.id} className="grid grid-cols-[56px_minmax(0,1fr)] gap-5 border-b-2 border-borda py-6 last:border-b-0">
                <Capa livro={r.livro} compacta />
                <figure>
                  <blockquote className="line-clamp-4 text-lg leading-relaxed text-texto-forte italic">{r.conteudo}</blockquote>
                  <figcaption className="font-ui mt-2 text-sm text-texto-2">
                    @{r.usuario?.nome ?? "anônimo"} sobre <strong className="font-semibold text-texto">{r.livro.nome}</strong> · {r.nota}/5
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </main>
  )
}

function AbaAuth({ to, ativa, state, children }: { to: string; ativa: boolean; state: unknown; children: ReactNode }) {
  return (
    <Link
      to={to}
      state={state}
      replace
      aria-current={ativa ? "page" : undefined}
      className={`font-ui -mb-0.5 inline-flex min-h-11 items-center border-b-[3px] px-4 font-semibold transition-colors duration-200 first:pl-0 focus-visible:outline-3 focus-visible:outline-primaria ${
        ativa ? "border-primaria text-texto-forte" : "border-transparent text-texto-2 hover:text-primaria"
      }`}
    >
      {children}
    </Link>
  )
}

function Campo({ id, label, erro, children }: { id: string; label: string; erro: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-ui text-sm font-semibold text-texto-forte">
        {label}
      </label>
      {children}
      {erro && (
        <p id={`${id}-erro`} className="font-ui text-sm text-perigo">
          {erro}
        </p>
      )}
    </div>
  )
}

function IconeOlho() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function IconeOlhoFechado() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m2 2 20 20" />
    </svg>
  )
}
