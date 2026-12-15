import { BrowserRouter, Route, Routes } from 'react-router-dom'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from './context/AuthProvider'
import AppLayout from './layouts/AppLayout'
import Budgets from './pages/Budgets'
import Clients from './pages/Clients'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import { NotFoundPage } from './pages/PlaceholderPage'
import Products from './pages/Products'
import Settings from './pages/Settings'

/**
 * Mapa de rotas da aplicação.
 *
 * - /login fica fora da moldura administrativa.
 * - <RequireAuth /> protege o grupo inteiro: sem sessão, redireciona.
 * - <AppLayout /> é a moldura (sidebar + topbar) e o <Outlet /> dentro dele
 *   troca apenas o conteúdo conforme o endereço acessado.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />

              <Route path="clientes" element={<Clients />} />

              <Route path="produtos" element={<Products />} />

              <Route path="orcamentos" element={<Budgets />} />

              <Route path="configuracoes" element={<Settings />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
