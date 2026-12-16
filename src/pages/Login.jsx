import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import AuthLoading from '../components/AuthLoading'
import { useAuth } from '../context/useAuth'
import './Login.css'

/**
 * Traduz os erros mais comuns do Supabase Auth para mensagens em português.
 * A mensagem original continua disponível no console para depuração.
 */
function translateAuthError(error) {
  const message = error?.message ?? ''

  if (/invalid login credentials/i.test(message)) {
    return 'E-mail ou senha incorretos.'
  }

  if (/email not confirmed/i.test(message)) {
    return 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
  }

  if (/user already registered/i.test(message)) {
    return 'Já existe uma conta com este e-mail. Use “Entrar”.'
  }

  if (/password should be at least/i.test(message)) {
    return 'A senha deve ter pelo menos 6 caracteres.'
  }

  if (/unable to validate email address/i.test(message)) {
    return 'Informe um endereço de e-mail válido.'
  }

  if (/rate limit|too many requests/i.test(message)) {
    return 'Muitas tentativas em pouco tempo. Aguarde alguns instantes.'
  }

  if (/failed to fetch|network/i.test(message)) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet.'
  }

  return 'Não foi possível concluir a operação. Tente novamente.'
}

export default function Login() {
  const { session, isLoading, signIn, signUp } = useAuth()
  const location = useLocation()

  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // O cadastro público fica escondido por padrão porque o projeto fecha novos
  // cadastros no Supabase (Authentication → Sign In / Providers → "Allow new
  // users to sign up"). Para exibir a criação de conta, defina
  // VITE_ALLOW_SIGNUP=true no .env.local ou no build.
  const allowSignup = import.meta.env.VITE_ALLOW_SIGNUP === 'true'
  const isSignup = allowSignup && mode === 'signup'
  const from = location.state?.from?.pathname ?? '/'

  if (isLoading) {
    return <AuthLoading />
  }

  // Depois do login (ou se já havia sessão), volta para a rota de origem.
  if (session) {
    return <Navigate to={from} replace />
  }

  function switchMode() {
    if (!allowSignup) {
      return
    }

    setMode(isSignup ? 'login' : 'signup')
    setError('')
    setInfo('')
    setPassword('')
    setConfirmPassword('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Informe seu e-mail.')
      return
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    if (isSignup && password !== confirmPassword) {
      setError('As senhas não conferem.')
      return
    }

    setIsSubmitting(true)

    try {
      if (isSignup) {
        const data = await signUp(trimmedEmail, password)

        // Sem sessão significa que o projeto exige confirmação de e-mail.
        if (!data.session) {
          setInfo('Conta criada! Confirme o e-mail e depois faça login.')
          setMode('login')
          setPassword('')
          setConfirmPassword('')
        }
      } else {
        await signIn(trimmedEmail, password)
      }
    } catch (authError) {
      console.error(authError)
      setError(translateAuthError(authError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <header className="login-brand">
          <span className="login-brand-mark" aria-hidden="true">
            O
          </span>
          <div>
            <p className="login-brand-name">OrçaPro</p>
            <p className="login-brand-tagline">Gestão de orçamentos</p>
          </div>
        </header>

        <h1 className="login-title">
          {isSignup ? 'Criar sua conta' : 'Entrar na sua conta'}
        </h1>
        <p className="login-subtitle">
          {isSignup
            ? 'Leva menos de um minuto. Cada conta acessa apenas os próprios dados.'
            : 'Acesse o painel para gerenciar clientes e orçamentos.'}
        </p>

        {error && (
          <div className="login-alert is-error" role="alert">
            {error}
          </div>
        )}

        {info && (
          <div className="login-alert is-info" role="status">
            {info}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@empresa.com.br"
              autoComplete="email"
              maxLength={120}
              autoFocus
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo de 6 caracteres"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
          </div>

          {isSignup && (
            <div className="login-field">
              <label htmlFor="login-confirm-password">Confirmar senha</label>
              <input
                id="login-confirm-password"
                name="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repita a senha"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Aguarde…'
              : isSignup
                ? 'Criar conta'
                : 'Entrar'}
          </button>
        </form>

        {allowSignup && (
          <div className="login-switch">
            <span>{isSignup ? 'Já tem uma conta?' : 'Ainda não tem conta?'}</span>
            <button
              type="button"
              className="login-switch-button"
              onClick={switchMode}
            >
              {isSignup ? 'Entrar' : 'Criar conta'}
            </button>
          </div>
        )}
      </div>

      <p className="login-footnote">
        Projeto de demonstração — seus dados ficam isolados por conta.
      </p>
    </div>
  )
}
