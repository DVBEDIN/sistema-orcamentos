import { useContext } from 'react'
import { AuthContext } from './auth-context'

/**
 * Hook de acesso ao contexto de autenticação.
 *
 * O erro explícito ajuda a pegar cedo o caso de usar o hook fora do
 * <AuthProvider> (por exemplo, em uma rota que não está sob ele).
 */
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de <AuthProvider>.')
  }

  return context
}
