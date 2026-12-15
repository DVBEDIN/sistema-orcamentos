import { useEffect, useState } from 'react'
import BudgetFormModal from '../components/BudgetFormModal'
import BudgetViewModal from '../components/BudgetViewModal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClose,
  IconEye,
  IconFileText,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from '../components/Icons'
import { formatCurrency, formatDate } from '../lib/format'
import {
  createBudget as createBudgetRecord,
  deleteBudget as deleteBudgetRecord,
  getBudget,
  listBudgets,
  setBudgetStatus,
  updateBudget as updateBudgetRecord,
} from '../services/budgets'
import { getCompanySettings } from '../services/companySettings'
import './Budgets.css'

const STATUS_TABS = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'approved', label: 'Aprovados' },
  { value: 'rejected', label: 'Recusados' },
]

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendente' },
  { value: 'approved', label: 'Aprovado' },
  { value: 'rejected', label: 'Recusado' },
]

export default function Budgets() {
  const [budgets, setBudgets] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [viewingBudget, setViewingBudget] = useState(null)
  const [loadingBudgetId, setLoadingBudgetId] = useState(null)
  const [deletingBudget, setDeletingBudget] = useState(null)
  const [savingStatusId, setSavingStatusId] = useState(null)
  const [statusDrafts, setStatusDrafts] = useState({})
  const [notice, setNotice] = useState(null)
  const [companySettings, setCompanySettings] = useState(null)

  // Busca os orçamentos da conta logada. Roda na montagem e quando "Tentar
  // novamente" incrementa reloadKey.
  useEffect(() => {
    let isActive = true

    listBudgets()
      .then((rows) => {
        if (isActive) {
          setBudgets(rows)
        }
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setLoadError(
            'Não foi possível carregar os orçamentos. Verifique sua conexão e tente novamente.',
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

  // Configurações da empresa: usadas no documento (marca e contato) e como
  // padrões de validade e observações no novo orçamento. Se a leitura falhar,
  // os orçamentos continuam funcionando com os valores padrão.
  useEffect(() => {
    let isActive = true

    getCompanySettings()
      .then((settings) => {
        if (isActive) {
          setCompanySettings(settings)
        }
      })
      .catch((error) => {
        console.error(error)
      })

    return () => {
      isActive = false
    }
  }, [])

  // A mensagem de sucesso/erro desaparece sozinha após alguns segundos.
  useEffect(() => {
    if (!notice) {
      return undefined
    }

    const timer = window.setTimeout(() => setNotice(null), 4000)

    return () => window.clearTimeout(timer)
  }, [notice])

  const query = search.trim().toLocaleLowerCase('pt-BR')
  const pendingCount = budgets.filter((budget) => budget.status === 'pending').length
  const approvedCount = budgets.filter(
    (budget) => budget.status === 'approved',
  ).length
  const rejectedCount = budgets.filter(
    (budget) => budget.status === 'rejected',
  ).length

  const filteredBudgets = budgets.filter((budget) => {
    if (statusFilter !== 'all' && budget.status !== statusFilter) {
      return false
    }

    if (!query) {
      return true
    }

    return [budget.code, budget.clientName].some((value) =>
      value.toLocaleLowerCase('pt-BR').includes(query),
    )
  })

  const hasFilters = Boolean(query) || statusFilter !== 'all'

  /**
   * Rebusca as configurações da empresa. Chamada ao abrir a visualização e o
   * formulário para refletir alterações feitas em outra aba ou logo antes.
   * Em caso de erro, mantém o que já estava carregado.
   */
  async function refreshCompanySettings() {
    try {
      const settings = await getCompanySettings()
      setCompanySettings(settings)
      return settings
    } catch (error) {
      console.error(error)
      return null
    }
  }

  async function openCreateForm() {
    // Garante que os padrões (validade/observações) estejam atualizados antes
    // de o modal calcular os valores iniciais.
    await refreshCompanySettings()
    setEditingBudget(null)
    setIsFormOpen(true)
  }

  async function openViewBudget(budget) {
    setLoadingBudgetId(budget.id)

    try {
      // A lista traz só o cabeçalho; o documento precisa dos itens.
      // As configurações são buscadas em paralelo para o PDF usar a marca atual.
      const [fullBudget] = await Promise.all([
        getBudget(budget.id),
        refreshCompanySettings(),
      ])

      setViewingBudget(fullBudget)
    } catch (error) {
      console.error(error)
      setNotice({
        type: 'error',
        text: error.message || 'Não foi possível carregar o orçamento.',
      })
    } finally {
      setLoadingBudgetId(null)
    }
  }

  function closeView() {
    setViewingBudget(null)
  }

  function editViewedBudget() {
    // O orçamento visualizado já veio completo do banco; reaproveitamos os
    // dados no formulário em vez de buscar tudo de novo.
    const budget = viewingBudget

    setViewingBudget(null)

    if (budget) {
      setEditingBudget(budget)
      setIsFormOpen(true)
    }
  }

  async function openEditForm(budget) {
    setLoadingBudgetId(budget.id)

    try {
      // A lista traz só o cabeçalho; para editar, precisamos dos itens.
      const fullBudget = await getBudget(budget.id)
      setEditingBudget(fullBudget)
      setIsFormOpen(true)
    } catch (error) {
      console.error(error)
      setNotice({
        type: 'error',
        text: error.message || 'Não foi possível carregar o orçamento.',
      })
    } finally {
      setLoadingBudgetId(null)
    }
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingBudget(null)
  }

  function requestDelete(budget) {
    setDeletingBudget(budget)
  }

  function closeDeleteDialog() {
    setDeletingBudget(null)
  }

  function retryLoad() {
    setIsLoading(true)
    setLoadError('')
    setReloadKey((current) => current + 1)
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
  }

  /**
   * Chamado pelo modal depois da validação da interface.
   * Se o serviço lançar erro, a exceção sobe para o modal, que permanece
   * aberto e mostra a mensagem. Em caso de sucesso, fecha o modal.
   */
  async function handleSave(data) {
    if (editingBudget) {
      const updated = await updateBudgetRecord(editingBudget.id, data)

      setBudgets((current) =>
        current.map((budget) =>
          budget.id === updated.id ? updated : budget,
        ),
      )
      setNotice({
        type: 'success',
        text: `Orçamento ${updated.code} atualizado com sucesso.`,
      })
    } else {
      const created = await createBudgetRecord(data)

      setBudgets((current) => [created, ...current])
      // Limpa filtros para o orçamento recém-criado ficar visível.
      clearFilters()
      setNotice({
        type: 'success',
        text: `Orçamento ${created.code} criado com sucesso.`,
      })
    }

    closeForm()
  }

  async function handleStatusChange(budget, nextStatus) {
    if (nextStatus === budget.status) {
      return
    }

    // Mostra o novo valor no <select> imediatamente. Se a gravação falhar,
    // o draft é removido e o controle volta ao status antigo.
    setStatusDrafts((current) => ({ ...current, [budget.id]: nextStatus }))
    setSavingStatusId(budget.id)

    try {
      const updated = await setBudgetStatus(budget.id, nextStatus)

      setBudgets((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      setNotice({
        type: 'success',
        text: `Orçamento ${updated.code}: status alterado com sucesso.`,
      })
    } catch (error) {
      console.error(error)
      setNotice({
        type: 'error',
        text: error.message || 'Não foi possível alterar o status.',
      })
    } finally {
      setSavingStatusId(null)
      setStatusDrafts((current) => {
        const next = { ...current }
        delete next[budget.id]
        return next
      })
    }
  }

  async function confirmDelete() {
    if (!deletingBudget) {
      return
    }

    const { id, code } = deletingBudget

    await deleteBudgetRecord(id)

    setBudgets((current) => current.filter((budget) => budget.id !== id))
    setNotice({
      type: 'success',
      text: `Orçamento ${code} excluído com sucesso.`,
    })
    setDeletingBudget(null)
  }

  const summary = isLoading
    ? 'Carregando orçamentos…'
    : hasFilters
      ? `${filteredBudgets.length} de ${budgets.length} orçamentos encontrados`
      : `${budgets.length} ${budgets.length === 1 ? 'orçamento' : 'orçamentos'}`

  let content

  if (isLoading) {
    content = (
      <div className="budgets-loading" role="status" aria-live="polite">
        <span className="budgets-loading-spinner" aria-hidden="true" />
        <p>Carregando orçamentos…</p>
      </div>
    )
  } else if (loadError) {
    content = (
      <div className="budgets-empty">
        <span className="budgets-empty-icon is-error">
          <IconAlertTriangle size={24} />
        </span>
        <h3>Não foi possível carregar</h3>
        <p>{loadError}</p>
        <button type="button" className="btn btn-secondary" onClick={retryLoad}>
          Tentar novamente
        </button>
      </div>
    )
  } else if (budgets.length === 0) {
    content = (
      <div className="budgets-empty">
        <span className="budgets-empty-icon">
          <IconFileText size={24} />
        </span>
        <h3>Nenhum orçamento cadastrado</h3>
        <p>
          Crie o primeiro orçamento selecionando um cliente e os itens do seu
          catálogo.
        </p>
        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          <IconPlus size={18} />
          Novo orçamento
        </button>
      </div>
    )
  } else if (filteredBudgets.length === 0) {
    content = (
      <div className="budgets-empty">
        <span className="budgets-empty-icon">
          <IconSearch size={24} />
        </span>
        <h3>Nenhum orçamento encontrado</h3>
        <p>Ajuste a busca ou o filtro de status para encontrar o orçamento.</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={clearFilters}
        >
          Limpar filtros
        </button>
      </div>
    )
  } else {
    content = (
      <div className="budgets-table-wrap">
        <table className="budgets-table">
          <thead>
            <tr>
              <th scope="col">Número</th>
              <th scope="col">Cliente</th>
              <th scope="col" className="col-issue">
                Emissão
              </th>
              <th scope="col" className="col-valid">
                Validade
              </th>
              <th scope="col" className="col-total">
                Total
              </th>
              <th scope="col">Status</th>
              <th scope="col" className="col-actions">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredBudgets.map((budget) => (
              <tr key={budget.id}>
                <td>
                  <span className="budgets-code">{budget.code}</span>
                </td>
                <td>
                  <span className="budgets-client">{budget.clientName}</span>
                </td>
                <td className="col-issue budgets-date">
                  {budget.issueDate ? formatDate(budget.issueDate) : '—'}
                </td>
                <td className="col-valid budgets-date">
                  {budget.validUntil ? formatDate(budget.validUntil) : '—'}
                </td>
                <td className="col-total budgets-total">
                  {formatCurrency(budget.totalCents / 100)}
                </td>
                <td>
                  <select
                    className={`budgets-status is-${
                      statusDrafts[budget.id] ?? budget.status
                    }`}
                    value={statusDrafts[budget.id] ?? budget.status}
                    onChange={(event) =>
                      handleStatusChange(budget, event.target.value)
                    }
                    disabled={savingStatusId !== null}
                    aria-label={`Status do orçamento ${budget.code}`}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="col-actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => openViewBudget(budget)}
                      disabled={loadingBudgetId === budget.id}
                      aria-label={`Visualizar ${budget.code}`}
                      title="Visualizar orçamento"
                    >
                      <IconEye size={16} />
                    </button>
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => openEditForm(budget)}
                      disabled={loadingBudgetId === budget.id}
                      aria-label={`Editar ${budget.code}`}
                      title="Editar orçamento"
                    >
                      <IconPencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="row-action is-danger"
                      onClick={() => requestDelete(budget)}
                      aria-label={`Excluir ${budget.code}`}
                      title="Excluir orçamento"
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
    <div className="budgets-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Operação</p>
          <h1>Orçamentos</h1>
          <p className="page-description">
            Crie propostas, acompanhe o status e mantenha o histórico dos seus
            orçamentos.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          <IconPlus size={18} />
          Novo orçamento
        </button>
      </header>

      <section className="panel budgets-panel">
        <div className="budgets-toolbar">
          <div>
            <h2 className="panel-title">Histórico</h2>
            <p className="panel-subtitle">{summary}</p>
          </div>

          <div className="budgets-search">
            <IconSearch size={17} className="budgets-search-icon" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setSearch('')
                }
              }}
              placeholder="Buscar por número ou cliente..."
              aria-label="Buscar orçamentos"
            />
            {search && (
              <button
                type="button"
                className="budgets-search-clear"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
              >
                <IconClose size={15} />
              </button>
            )}
          </div>
        </div>

        <div className="budgets-tabs" role="group" aria-label="Filtrar por status">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.value === 'pending'
                ? pendingCount
                : tab.value === 'approved'
                  ? approvedCount
                  : tab.value === 'rejected'
                    ? rejectedCount
                    : budgets.length

            return (
              <button
                key={tab.value}
                type="button"
                className={`budgets-tab${
                  statusFilter === tab.value ? ' is-active' : ''
                }`}
                onClick={() => setStatusFilter(tab.value)}
                aria-pressed={statusFilter === tab.value}
              >
                {tab.label}
                <span className="budgets-tab-count">{count}</span>
              </button>
            )
          })}
        </div>

        {content}
      </section>

      {viewingBudget && (
        <BudgetViewModal
          budget={viewingBudget}
          settings={companySettings}
          onClose={closeView}
          onEdit={editViewedBudget}
        />
      )}

      {isFormOpen && (
        <BudgetFormModal
          budget={editingBudget}
          settings={companySettings}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {deletingBudget && (
        <ConfirmDialog
          title="Excluir orçamento?"
          description={`O orçamento ${deletingBudget.code} e todos os seus itens serão removidos. Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir orçamento"
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      )}

      {notice && (
        <div
          className={`budgets-toast${notice.type === 'error' ? ' is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {notice.type === 'error' ? (
            <IconAlertTriangle size={18} />
          ) : (
            <IconCheckCircle size={18} />
          )}
          <span>{notice.text}</span>
        </div>
      )}
    </div>
  )
}
