import { useState } from 'react'
import { IconClose, IconSearch } from '../components/Icons'
import { clients } from '../data/clients'
import {
  formatDate,
  formatDocument,
  formatPhone,
  getInitials,
} from '../lib/format'
import './Clients.css'

/**
 * Define uma cor estável para o avatar a partir do id.
 * Assim a cor não muda quando a lista é filtrada.
 */
function getAvatarTone(id) {
  const numericId = Number(id.replace(/\D/g, ''))

  return (Number.isNaN(numericId) ? 0 : numericId % 4) + 1
}

export default function Clients() {
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const digits = search.replace(/\D/g, '')

  const filteredClients = query
    ? clients.filter((client) => {
        const matchesName = client.name.toLowerCase().includes(query)
        const matchesEmail = client.email.toLowerCase().includes(query)
        const matchesDocument =
          formatDocument(client.document).includes(query) ||
          (digits.length > 0 && client.document.includes(digits))

        return matchesName || matchesEmail || matchesDocument
      })
    : clients

  return (
    <div className="clients-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Cadastros</p>
          <h1>Clientes</h1>
          <p className="page-description">
            Consulte e encontre os clientes cadastrados na sua empresa.
          </p>
        </div>
      </header>

      <section className="panel clients-panel">
        <div className="clients-toolbar">
          <div>
            <h2 className="panel-title">Clientes cadastrados</h2>
            <p className="panel-subtitle">
              {query
                ? `${filteredClients.length} de ${clients.length} clientes encontrados`
                : `${clients.length} clientes na base de demonstração`}
            </p>
          </div>

          <div className="clients-search">
            <IconSearch size={17} className="clients-search-icon" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setSearch('')
                }
              }}
              placeholder="Buscar por nome, documento ou e-mail..."
              aria-label="Buscar clientes por nome, documento ou e-mail"
            />
            {search && (
              <button
                type="button"
                className="clients-search-clear"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
              >
                <IconClose size={15} />
              </button>
            )}
          </div>
        </div>

        {filteredClients.length > 0 ? (
          <div className="clients-table-wrap">
            <table className="clients-table">
              <thead>
                <tr>
                  <th scope="col">Cliente</th>
                  <th scope="col" className="col-document">
                    Documento
                  </th>
                  <th scope="col" className="col-phone">
                    Telefone
                  </th>
                  <th scope="col" className="col-city">
                    Cidade/UF
                  </th>
                  <th scope="col" className="col-created">
                    Cadastro
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td>
                      <div className="clients-client-cell">
                        <span
                          className={`clients-avatar tone-${getAvatarTone(client.id)}`}
                          aria-hidden="true"
                        >
                          {getInitials(client.name)}
                        </span>
                        <div className="clients-client-info">
                          <span className="clients-client-name">
                            {client.name}
                            <span
                              className={`person-tag is-${client.personType.toLowerCase()}`}
                              title={
                                client.personType === 'PF'
                                  ? 'Pessoa física'
                                  : 'Pessoa jurídica'
                              }
                            >
                              {client.personType}
                            </span>
                          </span>
                          <span className="clients-client-email">
                            {client.email || 'Sem e-mail'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="clients-document col-document">
                      {formatDocument(client.document) || '—'}
                    </td>
                    <td className="clients-phone col-phone">
                      {formatPhone(client.phone) || '—'}
                    </td>
                    <td className="col-city">
                      {client.city
                        ? `${client.city}/${client.state}`
                        : '—'}
                    </td>
                    <td className="clients-created col-created">
                      {formatDate(client.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="clients-empty">
            <span className="clients-empty-icon">
              <IconSearch size={24} />
            </span>
            <h3>Nenhum cliente encontrado</h3>
            <p>
              Não encontramos resultados para “{search}”. Tente buscar por
              outro nome, documento ou e-mail.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearch('')}
            >
              Limpar busca
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
