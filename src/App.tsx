import { Routes, Route } from 'react-router-dom'
import TopBar from './components/TopBar'
import Feed from './pages/Feed'
import MinhaLista from './pages/MinhaLista'
import Pesquisa from './pages/Pesquisa'
import Login from './pages/Login'

function App() {
  return (
    <>
      <TopBar />
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/Minhalista" element={<MinhaLista />} />
        <Route path="/busca" element={<Pesquisa/>} />
        <Route path="/login" element={<Login modo="entrar" />} />
        <Route path="/cadastro" element={<Login modo="criar" />} />
      </Routes>
    </>
  )
}

export default App
