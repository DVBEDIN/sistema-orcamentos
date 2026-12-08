import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import './AppLayout.css'

/**
 * Estrutura base de todas as telas internas.
 *
 * - Sidebar: menu lateral fixo no desktop e gaveta no celular.
 * - Topbar: busca, notificações e perfil.
 * - Outlet: aqui o React Router renderiza a página da rota atual.
 */
export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  // Ao trocar de rota, volta para o topo da página.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Impede a rolagem do conteúdo enquanto a gaveta estiver aberta no celular.
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [sidebarOpen])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div
        className={`sidebar-backdrop${sidebarOpen ? ' is-visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <div className="app-main">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main id="conteudo" className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
