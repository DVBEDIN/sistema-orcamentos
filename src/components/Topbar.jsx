import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import { IconBell, IconLogout, IconMenu, IconSearch } from './Icons'

export default function Topbar({ onMenuClick }) {
  const { user, signOut } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const email = user?.email ?? ''
  const emailName = email.split('@')[0]
  const initials = email.slice(0, 2).toUpperCase() || 'OP'

  async function handleSignOut() {
    setIsMenuOpen(false)

    try {
      await signOut()
    } catch (error) {
      console.error('Falha ao sair:', error)
    }
  }

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-button menu-button"
        onClick={onMenuClick}
        aria-label="Abrir menu"
      >
        <IconMenu size={21} />
      </button>

      <div className="topbar-search">
        <IconSearch size={18} className="topbar-search-icon" />
        <input
          type="search"
          placeholder="Buscar clientes, produtos ou orçamentos..."
          aria-label="Buscar clientes, produtos ou orçamentos"
        />
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-button notification-button"
          aria-label="Notificações"
        >
          <IconBell size={20} />
          <span className="notification-dot" aria-hidden="true" />
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <div
          className="topbar-user"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsMenuOpen(false)
            }
          }}
        >
          <button
            type="button"
            className="topbar-profile"
            onClick={() => setIsMenuOpen((current) => !current)}
            aria-label="Menu do usuário"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <span className="avatar avatar-sm" aria-hidden="true">
              {initials}
            </span>
            <span className="topbar-profile-text">
              <strong title={email}>{emailName || 'Minha conta'}</strong>
              <span title={email}>{email}</span>
            </span>
          </button>

          {isMenuOpen && (
            <>
              <button
                type="button"
                className="topbar-user-backdrop"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Fechar menu do usuário"
                tabIndex={-1}
              />
              <div className="topbar-menu" role="menu">
                <p className="topbar-menu-email" title={email}>
                  {email}
                </p>
                <button
                  type="button"
                  className="topbar-menu-item"
                  role="menuitem"
                  onClick={handleSignOut}
                >
                  <IconLogout size={16} />
                  Sair
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
