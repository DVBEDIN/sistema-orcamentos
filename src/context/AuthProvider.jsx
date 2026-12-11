import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { AuthContext } from './auth-context'

/**
 * Disponibiliza a sessão do Supabase para toda a árvore de componentes.
 *
 * Por que Context: sessão é um dado "global" da aplicação. Sem Context,
 * teríamos que passar `session`/`user` por props até o Topbar e a página de
 * login. O Context evita esse "prop drilling".
 *
 * A sessão fica no localStorage (padrão do Supabase), então recarregar a
 * página mantém o usuário conectado até ele sair.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    // 1) Lê a sessão salva no navegador (rápido, sem rede).
    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) {
        return
      }

      if (error) {
        console.error('Falha ao ler a sessão:', error)
      }

      setSession(data.session ?? null)
      setIsLoading(false)
    })

    // 2) Escuta login, logout e renovação de token.
    // O callback NÃO deve ser async: o Supabase espera que ele retorne rápido.
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession)
        setIsLoading(false)
      },
    )

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      throw error
    }
  }

  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      throw error
    }

    // Se a confirmação de e-mail estiver ligada no projeto, `session` vem
    // nula e o usuário precisa confirmar o e-mail antes de entrar.
    return data
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw error
    }
  }

  const value = {
    session,
    user: session?.user ?? null,
    isLoading,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
