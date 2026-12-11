import { useEffect, useState } from 'react'
import ClientFormModal from '../components/ClientFormModal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  IconCheckCircle,
  IconClose,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUsers,
} from '../components/Icons'
import { clients as initialClients } from '../data/clients'
import {
  formatDate,
  formatDocument,
  formatPhone,
  getInitials,
  getTodayIsoDate,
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
  const [clients, setClients] = useState(initialClients)
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [deletingClient, setDeletingClient] = useState(null)
  const [notice, setNotice] = useState('')

  // A mensagem de sucesso desaparece sozinha após alguns segundos.
  useEffect(() => {
    if (!notice) {
      return undefined
    }

    const timer = window.setTimeout(() => setNotice(''), 4000)

    return () => window.clearTimeout(timer)
  }, [notice])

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

  function openCreateForm() {
    setEditingClient(null)
    setIsFormOpen(true)
  }

  function openEditForm(client) {
    setEditingClient(client)
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingClient(null)
  }

  function requestDelete(client) {
    setDeletingClient(client)
  }

  function closeDeleteDialog() {
    setDeletingClient(null)
  }

  function confirmDelete() {
    if (!deletingClient) {
      return
    }

    const { id, name } = deletingClient

    // Atualização imutável: `filter` devolve um novo array, sem alterar o
    // estado atual. Um novo array faz o React re-renderizar a lista.
    setClients((current) => current.filter((client) => client.id !== id))
    setNotice(`Cliente “${name}” excluído com sucesso.`)
    setDeletingClient(null)
  }

  function handleSave(data) {
    if (editingClient) {
      setClients((current) =>
        current.map((client) =>
          client.id === editingClient.id ? { ...client, ...data } : client,
        ),
      )
      setNotice('Cliente atualizado com sucesso.')
    } else {
      setClients((current) => {
        const nextNumber =
          current.reduce(
            (max, client) =>
              Math.max(max, Number(client.id.replace(/\D/g, '')) || 0),
            0,
          ) + 1

        const newClient = {
          id: `cli-${String(nextNumber).padStart(3, '0')}`,
          createdAt: getTodayIsoDate(),
          ...data,
        }

        return [newClient, ...current]
      })
      setSearch('')
      setNotice('Cliente cadastrado com sucesso.')
    }

    closeForm()
  }

  return (
    <div className="clients-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Cadastros</p>
          <h1>Clientes</h1>
          <p className="page-description">
            Consulte e gerencie os clientes cadastrados na sua empresa.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          <IconPlus size={18} />
          Novo cliente
        </button>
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
                  <th scope="col" className="col-actions">
                    Ações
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
                    <td className="col-actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="row-action"
                          onClick={() => openEditForm(client)}
                          aria-label={`Editar ${client.name}`}
                          title="Editar cliente"
                        >
                          <IconPencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="row-action is-danger"
                          onClick={() => requestDelete(client)}
                          aria-label={`Excluir ${client.name}`}
                          title="Excluir cliente"
                        >
                          <IconTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : clients.length === 0 ? (
          <div className="clients-empty">
            <span className="clients-empty-icon">
              <IconUsers size={24} />
            </span>
            <h3>Nenhum cliente cadastrado</h3>
            <p>
              Sua lista está vazia. Cadastre o primeiro cliente para começar a
              montar seus orçamentos.
            </p>
            <button type="button" className="btn btn-primary" onClick={openCreateForm}>
              <IconPlus size={18} />
              Novo cliente
            </button>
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

      {isFormOpen && (
        <ClientFormModal
          client={editingClient}
          clients={clients}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {deletingClient && (
        <ConfirmDialog
          title="Excluir cliente?"
          description={`O cliente “${deletingClient.name}” será removido da lista. Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir cliente"
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      )}

      {notice && (
        <div className="clients-toast" role="status" aria-live="polite">
          <IconCheckCircle size={18} />
          <span>{notice}</span>
        </div>
      )}
    </div>
  )
}
