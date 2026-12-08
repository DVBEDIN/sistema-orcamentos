import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import PlaceholderPage, { NotFoundPage } from './pages/PlaceholderPage'
import {
  IconBox,
  IconFileText,
  IconSettings,
  IconUsers,
} from './components/Icons'

/**
 * Mapa de rotas da aplicação.
 *
 * O AppLayout é a moldura (sidebar + topbar) e o <Outlet /> dentro dele
 * troca apenas o conteúdo conforme o endereço acessado.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="clientes"
            element={
              <PlaceholderPage
                title="Clientes"
                description="Cadastro, consulta e edição dos seus clientes."
                icon={IconUsers}
              />
            }
          />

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
      </Routes>
    </BrowserRouter>
  )
}
