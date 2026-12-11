import { useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import ProductFormModal from '../components/ProductFormModal'
import {
  IconAlertTriangle,
  IconBox,
  IconCheckCircle,
  IconClose,
  IconPencil,
  IconPlus,
  IconPower,
  IconSearch,
  IconTrash,
} from '../components/Icons'
import { formatCurrency, formatDate } from '../lib/format'
import {
  createProduct as createProductRecord,
  deleteProduct as deleteProductRecord,
  listProducts,
  setProductActive,
  updateProduct as updateProductRecord,
} from '../services/products'
import './Products.css'

const STATUS_TABS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
]

export default function Products() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [kindFilter, setKindFilter] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [deletingProduct, setDeletingProduct] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [notice, setNotice] = useState(null)

  // Busca os itens da conta logada. Roda na montagem e quando "Tentar
  // novamente" incrementa reloadKey.
  useEffect(() => {
    let isActive = true

    listProducts()
      .then((rows) => {
        if (isActive) {
          setProducts(rows)
        }
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setLoadError(
            'Não foi possível carregar os produtos e serviços. Verifique sua conexão e tente novamente.',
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

  // A mensagem de sucesso/erro desaparece sozinha após alguns segundos.
  useEffect(() => {
    if (!notice) {
      return undefined
    }

    const timer = window.setTimeout(() => setNotice(null), 4000)

    return () => window.clearTimeout(timer)
  }, [notice])

  const query = search.trim().toLocaleLowerCase('pt-BR')
  const activeCount = products.filter((product) => product.isActive).length
  const inactiveCount = products.length - activeCount

  const filteredProducts = products.filter((product) => {
    if (statusFilter === 'active' && !product.isActive) {
      return false
    }

    if (statusFilter === 'inactive' && product.isActive) {
      return false
    }

    if (kindFilter !== 'all' && product.kind !== kindFilter) {
      return false
    }

    if (!query) {
      return true
    }

    return [product.name, product.category, product.description].some(
      (value) => value.toLocaleLowerCase('pt-BR').includes(query),
    )
  })

  const hasFilters =
    Boolean(query) || statusFilter !== 'all' || kindFilter !== 'all'

  function openCreateForm() {
    setEditingProduct(null)
    setIsFormOpen(true)
  }

  function openEditForm(product) {
    setEditingProduct(product)
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingProduct(null)
  }

  function requestDelete(product) {
    setDeletingProduct(product)
  }

  function closeDeleteDialog() {
    setDeletingProduct(null)
  }

  function retryLoad() {
    setIsLoading(true)
    setLoadError('')
    setReloadKey((current) => current + 1)
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setKindFilter('all')
  }

  /**
   * Chamado pelo modal depois da validação da interface.
   * Se o serviço lançar erro, a exceção sobe para o modal, que permanece
   * aberto e mostra a mensagem. Em caso de sucesso, fecha o modal.
   */
  async function handleSave(data) {
    if (editingProduct) {
      const updated = await updateProductRecord(editingProduct.id, data)

      setProducts((current) =>
        current.map((product) =>
          product.id === updated.id ? updated : product,
        ),
      )
      setNotice({
        type: 'success',
        text: 'Item atualizado com sucesso.',
      })
    } else {
      const created = await createProductRecord(data)

      setProducts((current) => [created, ...current])
      // Limpa filtros para o item recém-criado ficar visível.
      clearFilters()
      setNotice({
        type: 'success',
        text: 'Item cadastrado com sucesso.',
      })
    }

    closeForm()
  }

  async function handleToggleActive(product) {
    setTogglingId(product.id)

    try {
      const updated = await setProductActive(product.id, !product.isActive)

      setProducts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      setNotice({
        type: 'success',
        text: `“${updated.name}” ${updated.isActive ? 'ativado' : 'desativado'} com sucesso.`,
      })
    } catch (error) {
      console.error(error)
      setNotice({
        type: 'error',
        text:
          error.message || 'Não foi possível alterar a situação do item.',
      })
    } finally {
      setTogglingId(null)
    }
  }

  async function confirmDelete() {
    if (!deletingProduct) {
      return
    }

    const { id, name } = deletingProduct

    await deleteProductRecord(id)

    setProducts((current) => current.filter((product) => product.id !== id))
    setNotice({
      type: 'success',
      text: `“${name}” excluído com sucesso.`,
    })
    setDeletingProduct(null)
  }

  const summary = isLoading
    ? 'Carregando produtos e serviços…'
    : hasFilters
      ? `${filteredProducts.length} de ${products.length} itens encontrados`
      : `${products.length} ${products.length === 1 ? 'item cadastrado' : 'itens cadastrados'}`

  let content

  if (isLoading) {
    content = (
      <div className="products-loading" role="status" aria-live="polite">
        <span className="products-loading-spinner" aria-hidden="true" />
        <p>Carregando produtos e serviços…</p>
      </div>
    )
  } else if (loadError) {
    content = (
      <div className="products-empty">
        <span className="products-empty-icon is-error">
          <IconAlertTriangle size={24} />
        </span>
        <h3>Não foi possível carregar</h3>
        <p>{loadError}</p>
        <button type="button" className="btn btn-secondary" onClick={retryLoad}>
          Tentar novamente
        </button>
      </div>
    )
  } else if (products.length === 0) {
    content = (
      <div className="products-empty">
        <span className="products-empty-icon">
          <IconBox size={24} />
        </span>
        <h3>Nenhum item cadastrado</h3>
        <p>
          Cadastre produtos e serviços para agilizar a montagem dos seus
          orçamentos.
        </p>
        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          <IconPlus size={18} />
          Novo item
        </button>
      </div>
    )
  } else if (filteredProducts.length === 0) {
    content = (
      <div className="products-empty">
        <span className="products-empty-icon">
          <IconSearch size={24} />
        </span>
        <h3>Nenhum item encontrado</h3>
        <p>
          Ajuste a busca ou os filtros para encontrar o produto ou serviço
          desejado.
        </p>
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
      <div className="products-table-wrap">
        <table className="products-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="col-kind">
                Tipo
              </th>
              <th scope="col" className="col-category">
                Categoria
              </th>
              <th scope="col" className="col-unit">
                Un.
              </th>
              <th scope="col" className="col-price">
                Preço
              </th>
              <th scope="col">Situação</th>
              <th scope="col" className="col-created">
                Cadastro
              </th>
              <th scope="col" className="col-actions">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="products-item-cell">
                    <span
                      className={`products-item-icon is-${product.kind}`}
                      aria-hidden="true"
                    >
                      <IconBox size={17} />
                    </span>
                    <div className="products-item-info">
                      <span className="products-item-name">{product.name}</span>
                      {product.description && (
                        <span
                          className="products-item-description"
                          title={product.description}
                        >
                          {product.description}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="col-kind">
                  <span className={`product-tag is-${product.kind}`}>
                    {product.kind === 'product' ? 'Produto' : 'Serviço'}
                  </span>
                </td>
                <td className="col-category products-category">
                  {product.category || '—'}
                </td>
                <td className="col-unit products-unit">{product.unit}</td>
                <td className="col-price products-price">
                  {formatCurrency(product.priceCents / 100)}
                </td>
                <td>
                  <span
                    className={`product-status ${
                      product.isActive ? 'is-active' : 'is-inactive'
                    }`}
                  >
                    <span
                      className="product-status-dot"
                      aria-hidden="true"
                    />
                    {product.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="col-created products-created">
                  {product.createdAt ? formatDate(product.createdAt) : '—'}
                </td>
                <td className="col-actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => handleToggleActive(product)}
                      disabled={togglingId === product.id}
                      aria-label={`${product.isActive ? 'Desativar' : 'Ativar'} ${product.name}`}
                      title={
                        product.isActive ? 'Desativar item' : 'Ativar item'
                      }
                    >
                      <IconPower size={16} />
                    </button>
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => openEditForm(product)}
                      aria-label={`Editar ${product.name}`}
                      title="Editar item"
                    >
                      <IconPencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="row-action is-danger"
                      onClick={() => requestDelete(product)}
                      aria-label={`Excluir ${product.name}`}
                      title="Excluir item"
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
    <div className="products-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Cadastros</p>
          <h1>Produtos e serviços</h1>
          <p className="page-description">
            Organize o catálogo de itens e preços usados nos orçamentos.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          <IconPlus size={18} />
          Novo item
        </button>
      </header>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h2 className="panel-title">Catálogo</h2>
            <p className="panel-subtitle">{summary}</p>
          </div>

          <div className="products-controls">
            <div className="products-search">
              <IconSearch size={17} className="products-search-icon" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setSearch('')
                  }
                }}
                placeholder="Buscar por nome, categoria ou descrição..."
                aria-label="Buscar produtos e serviços"
              />
              {search && (
                <button
                  type="button"
                  className="products-search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Limpar busca"
                >
                  <IconClose size={15} />
                </button>
              )}
            </div>

            <select
              className="products-kind-filter"
              value={kindFilter}
              onChange={(event) => setKindFilter(event.target.value)}
              aria-label="Filtrar por tipo"
            >
              <option value="all">Todos os tipos</option>
              <option value="product">Produtos</option>
              <option value="service">Serviços</option>
            </select>
          </div>
        </div>

        <div className="products-tabs" role="group" aria-label="Filtrar por situação">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.value === 'active'
                ? activeCount
                : tab.value === 'inactive'
                  ? inactiveCount
                  : products.length

            return (
              <button
                key={tab.value}
                type="button"
                className={`products-tab${
                  statusFilter === tab.value ? ' is-active' : ''
                }`}
                onClick={() => setStatusFilter(tab.value)}
                aria-pressed={statusFilter === tab.value}
              >
                {tab.label}
                <span className="products-tab-count">{count}</span>
              </button>
            )
          })}
        </div>

        {content}
      </section>

      {isFormOpen && (
        <ProductFormModal
          product={editingProduct}
          products={products}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {deletingProduct && (
        <ConfirmDialog
          title="Excluir item?"
          description={`O item “${deletingProduct.name}” será removido do catálogo. Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir item"
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      )}

      {notice && (
        <div
          className={`products-toast${notice.type === 'error' ? ' is-error' : ''}`}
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
