import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { estaLogado, getUsuarioLogado, logout } from '../services/Auth'

export default function TopBar(){
    // useLocation faz o TopBar renderizar de novo a cada navegação (ex.: depois do login)
    const location = useLocation()
    const navigate = useNavigate()
    const logado = estaLogado()
    const usuario = getUsuarioLogado()
    const naTelaDeLogin = location.pathname === '/login' || location.pathname === '/cadastro'

    function sair() {
        logout()
        navigate('/')
    }

    return (
        <div className="flex justify-between">
            <h1>Booklog</h1>
            <div className='flex gap-6'>
                <NavLink to="/" end className={({ isActive }) => isActive ? 'text-primaria border-b-2 border-primaria' : 'text-texto-2'}> Reviews </NavLink>
                <NavLink to="/busca" className={({ isActive }) => isActive ? 'text-primaria border-b-2 border-primaria' : 'text-texto-2'}> Buscar</NavLink>
                <NavLink to="/Minhalista" end className={({ isActive }) => isActive ? 'text-primaria border-b-2 border-primaria' : 'text-texto-2'}> Minha Lista</NavLink>
            </div>
            <div className='font-ui flex items-center gap-3'>
                {logado ? (
                    <>
                        <span className='text-sm text-texto-2'>Olá, {usuario?.nome ?? usuario?.email}</span>
                        <button onClick={sair} className='min-h-11 cursor-pointer rounded-[10px] border-2 border-borda px-4 font-semibold text-texto transition-colors duration-200 hover:border-primaria hover:text-primaria'>Sair</button>
                    </>
                ) : !naTelaDeLogin && (
                    // guarda a página atual pra voltar pra ela depois de entrar
                    <Link to="/login" state={{ from: location.pathname }} className='inline-flex min-h-11 items-center rounded-[10px] border-2 border-borda px-4 font-semibold text-texto transition-colors duration-200 hover:border-primaria hover:text-primaria'>Entrar</Link>
                )}
            </div>
        </div>
    )
}