import { NavLink } from 'react-router-dom'
import {
  IconBox,
  IconClose,
  IconFileCheck,
  IconFileText,
  IconGrid,
  IconSettings,
  IconUsers,
} from './Icons'

/**
 * Estrutura do menu.
 *
 * Cada item tem: endereço (to), texto (label), componente de ícone (icon),
 * indicação de rota exata (end) e, opcionalmente, um contador (badge).
 * Ao adicionar uma nova tela, basta acrescentar um item aqui.
 */
const navigation = [
  {
    section: 'Principal',
    items: [
      { to: '/', label: 'Dashboard', icon: IconGrid, end: true },
    ],
  },
  {
    section: 'Cadastros',
    items: [
      { to: '/clientes', label: 'Clientes', icon: IconUsers },
      { to: '/produtos', label: 'Produtos e serviços', icon: IconBox },
    ],
  },
  {
    section: 'Operação',
    items: [
      { to: '/orcamentos', label: 'Orçamentos', icon: IconFileText, badge: '23' },
    ],
  },
  {
    section: 'Sistema',
    items: [
      { to: '/configuracoes', label: 'Configurações', icon: IconSettings },
    ],
  },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside
      className={`sidebar${open ? ' is-open' : ''}`}
      aria-label="Menu principal"
    >
      <div className="sidebar-brand">
        <span className="brand-mark">
          <IconFileCheck size={21} strokeWidth={2} />
        </span>
        <div className="brand-text">
          <p className="brand-name">
            Orça<span>Pro</span>
          </p>
          <p className="brand-tagline">Gestão de orçamentos</p>
        </div>
        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Fechar menu"
        >
          <IconClose size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navigation.map((group) => (
          <div className="nav-section" key={group.section}>
            <p className="nav-section-title">{group.section}</p>
            {group.items.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-link${isActive ? ' active' : ''}`
                  }
                >
                  <Icon className="nav-icon" size={19} />
                  <span className="nav-label">{item.label}</span>
                  {item.badge && (
                    <span className="nav-badge" aria-label={`${item.badge} pendentes`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <span className="avatar">AD</span>
          <div className="user-card-info">
            <strong>Empresa Demo</strong>
            <span>Administrador</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
