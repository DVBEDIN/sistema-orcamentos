import { IconBell, IconMenu, IconSearch } from './Icons'

export default function Topbar({ onMenuClick }) {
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

        <button type="button" className="topbar-profile" aria-label="Menu do usuário">
          <span className="avatar avatar-sm">AD</span>
          <span className="topbar-profile-text">
            <strong>Empresa Demo</strong>
            <span>Administrador</span>
          </span>
        </button>
      </div>
    </header>
  )
}
