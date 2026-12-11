import './AuthLoading.css'

/**
 * Tela de espera exibida enquanto a sessão inicial é lida do navegador.
 * Evita o "pisca" de redirecionar para /login antes de saber se há sessão.
 */
export default function AuthLoading({ message = 'Carregando sua sessão…' }) {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <span className="auth-loading-spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
