import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { IconBox, IconFileText, IconSettings } from './components/Icons'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from './context/AuthProvider'
import AppLayout from './layouts/AppLayout'
import Clients from './pages/Clients'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import PlaceholderPage, { NotFoundPage } from './pages/PlaceholderPage'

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

              <Route
                path="produtos"
                element={
                  <PlaceholderPage
                    title="Produtos e serviços"
                    description="Catálogo de itens, preços, categorias e situação."
                    icon={IconBox}
                  />
                }
              />

              <Route
                path="orcamentos"
                element={
                  <PlaceholderPage
                    title="Orçamentos"
                    description="Criação, histórico e controle de status dos orçamentos."
                    icon={IconFileText}
                  />
                }
              />

              <Route
                path="configuracoes"
                element={
                  <PlaceholderPage
                    title="Configurações"
                    description="Dados da empresa, logotipo e preferências de apresentação."
                    icon={IconSettings}
                  />
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
