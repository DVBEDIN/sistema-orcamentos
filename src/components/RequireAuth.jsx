import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import AuthLoading from './AuthLoading'

/**
 * Rota de layout que protege todo o grupo abaixo dela.
 *
 * - Enquanto a sessão inicial é lida, mostra um carregando (sem isso o app
 *   redirecionaria para /login e voltaria, causando "pisca" na tela).
 * - Sem sessão, redireciona para /login guardando a rota de origem, para
 *   voltar ao lugar certo depois do login.
 * - Com sessão, renderiza o <Outlet /> (AppLayout e, dentro dele, a página).
 */
export default function RequireAuth() {
  const { session, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AuthLoading />
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
