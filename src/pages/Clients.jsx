import { useEffect, useState } from 'react'
import ClientFormModal from '../components/ClientFormModal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClose,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUsers,
} from '../components/Icons'
import {
  formatDate,
  formatDocument,
  formatPhone,
  getInitials,
} from '../lib/format'
import {
  createClient as createClientRecord,
  deleteClient as deleteClientRecord,
  listClients,
  updateClient as updateClientRecord,
} from '../services/clients'
import './Clients.css'

/**
 * Define uma cor estável para o avatar a partir do id.
 * Com UUIDs no banco, um hash da string é mais confiável do que somar dígitos.
 */
function getAvatarTone(id) {
  let hash = 0

  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) % 4
  }

  return hash + 1
}

export default function Clients() {
  const [clients, setClients] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [deletingClient, setDeletingClient] = useState(null)
  const [notice, setNotice] = useState('')

  // Busca os clientes da conta logada. Roda na montagem e quando "Tentar
  // novamente" incrementa reloadKey.
  useEffect(() => {
    let isActive = true

    listClients()
      .then((rows) => {
        if (isActive) {
          setClients(rows)
        }
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setLoadError(
            'Não foi possível carregar os clientes. Verifique sua conexão e tente novamente.',
          )
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    // Em StrictMode o efeito roda duas vezes em desenvolvimento. O flag evita
    // gravar resultado de uma requisição antiga depois de desmontar.
    return () => {
      isActive = false
    }
  }, [reloadKey])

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

  function retryLoad() {
    setIsLoading(true)
    setLoadError('')
    setReloadKey((current) => current + 1)
  }

  /**
   * Chamado pelo modal depois que a validação da interface passou.
   * Se o serviço lançar erro, a exceção sobe para o modal, que permanece
   * aberto e mostra a mensagem. Em caso de sucesso, fecha o modal.
   */
  async function handleSave(data) {
    if (editingClient) {
      const updated = await updateClientRecord(editingClient.id, data)

      setClients((current) =>
        current.map((client) =>
          client.id === updated.id ? updated : client,
        ),
      )
      setNotice('Cliente atualizado com sucesso.')
    } else {
      const created = await createClientRecord(data)

      setClients((current) => [created, ...current])
      setSearch('')
      setNotice('Cliente cadastrado com sucesso.')
    }

    closeForm()
  }

  async function confirmDelete() {
    if (!deletingClient) {
      return
    }

    const { id, name } = deletingClient

    await deleteClientRecord(id)

    setClients((current) => current.filter((client) => client.id !== id))
    setNotice(`Cliente “${name}” excluído com sucesso.`)
    setDeletingClient(null)
  }

  const summary = isLoading
    ? 'Carregando clientes…'
    : query
      ? `${filteredClients.length} de ${clients.length} clientes encontrados`
      : `${clients.length} ${clients.length === 1 ? 'cliente cadastrado' : 'clientes cadastrados'}`

  let content

  if (isLoading) {
    content = (
      <div className="clients-loading" role="status" aria-live="polite">
        <span className="clients-loading-spinner" aria-hidden="true" />
        <p>Carregando clientes…</p>
      </div>
    )
  } else if (loadError) {
    content = (
      <div className="clients-empty">
        <span className="clients-empty-icon is-error">
          <IconAlertTriangle size={24} />
        </span>
        <h3>Não foi possível carregar</h3>
        <p>{loadError}</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={retryLoad}
        >
          Tentar novamente
        </button>
      </div>
    )
  } else if (clients.length === 0) {
    content = (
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
    )
  } else if (filteredClients.length === 0) {
    content = (
      <div className="clients-empty">
        <span className="clients-empty-icon">
          <IconSearch size={24} />
        </span>
        <h3>Nenhum cliente encontrado</h3>
        <p>
          Não encontramos resultados para “{search}”. Tente buscar por outro
          nome, documento ou e-mail.
        </p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setSearch('')}
        >
          Limpar busca
        </button>
      </div>
    )
  } else {
    content = (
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
                  {client.city ? `${client.city}/${client.state}` : '—'}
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
    )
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
            <p className="panel-subtitle">{summary}</p>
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

        {content}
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
