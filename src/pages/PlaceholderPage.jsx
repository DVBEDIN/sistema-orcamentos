import { Link } from 'react-router-dom'
import { IconArrowLeft, IconSearch } from '../components/Icons'
import './PlaceholderPage.css'

/**
 * Página provisória usada pelos módulos que ainda serão construídos.
 * Recebe o título, a descrição e o ícone da área correspondente.
 */
export default function PlaceholderPage({ title, description, icon: Icon }) {
  return (
    <div>
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Módulo</p>
          <h1>{title}</h1>
          <p className="page-description">{description}</p>
        </div>
      </header>

      <section className="empty-panel">
        <span className="empty-panel-icon">
          <Icon size={30} />
        </span>
        <h2>Em construção</h2>
        <p>
          Esta área será desenvolvida na próxima etapa do projeto. A estrutura
          de navegação já está pronta para receber o módulo de{' '}
          {title.toLowerCase()}.
        </p>
        <div className="empty-panel-actions">
          <Link to="/" className="btn btn-secondary">
            <IconArrowLeft size={16} />
            Voltar ao dashboard
          </Link>
        </div>
      </section>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <section className="empty-panel not-found">
      <span className="empty-panel-icon">
        <IconSearch size={30} />
      </span>
      <p className="not-found-code">Erro 404</p>
      <h1>Página não encontrada</h1>
      <p>
        O endereço acessado não existe ou foi movido. Verifique o link e tente
        novamente.
      </p>
      <div className="empty-panel-actions">
        <Link to="/" className="btn btn-secondary">
          <IconArrowLeft size={16} />
          Voltar ao dashboard
        </Link>
      </div>
    </section>
  )
}
