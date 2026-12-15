import { useEffect, useRef, useState } from 'react'
import {
  calculateBudgetTotals,
  calculateItemTotalCents,
  parseDecimal,
} from '../lib/budget'
import {
  addDaysToIsoDate,
  formatCentsForInput,
  formatCurrency,
  getTodayIsoDate,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../lib/format'
import { listClients } from '../services/clients'
import { listProducts } from '../services/products'
import { IconAlertTriangle, IconClose, IconPlus, IconTrash } from './Icons'
import './FormModal.css'
import './BudgetFormModal.css'

/** Número → texto editável com vírgula, sem separador de milhar: 1000.5 → "1000,5". */
function formatQuantityInput(value) {
  return String(Number(value)).replace('.', ',')
}

/** Número → texto editável de percentual, sem separador de milhar. */
function formatPercentInput(value) {
  return String(Number(value)).replace('.', ',')
}

function getInitialValues(budget, settings) {
  if (!budget) {
    const issueDate = getTodayIsoDate()
    const validityDays = Number(settings?.defaultValidityDays) || 0

    return {
      clientId: '',
      status: 'pending',
      issueDate,
      // Preferência da empresa: validade padrão em dias a partir da emissão.
      validUntil:
        validityDays > 0 ? addDaysToIsoDate(issueDate, validityDays) : '',
      notes: settings?.defaultNotes ?? '',
      discountType: 'fixed',
      discountValue: '',
      items: [],
    }
  }

  return {
    clientId: budget.clientId ?? '',
    status: budget.status ?? 'pending',
    issueDate: budget.issueDate || getTodayIsoDate(),
    validUntil: budget.validUntil ?? '',
    notes: budget.notes ?? '',
    discountType: budget.discountType ?? 'fixed',
    discountValue:
      budget.discountType === 'percent'
        ? budget.discountPercent > 0
          ? formatPercentInput(budget.discountPercent)
          : ''
        : budget.discountCents > 0
          ? formatCentsForInput(budget.discountCents)
          : '',
    items: (budget.items ?? []).map((item) => ({
      productId: item.productId ?? '',
      name: item.name,
      unit: item.unit,
      priceCents: item.priceCents,
      quantity: formatQuantityInput(item.quantity),
    })),
  }
}

function FieldError({ id, children }) {
  if (!children) {
    return null
  }

  return (
    <span className="field-error" id={id}>
      {children}
    </span>
  )
}

export default function BudgetFormModal({ budget, settings, onClose, onSave }) {
  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const clientSelectRef = useRef(null)
  const [values, setValues] = useState(() =>
    getInitialValues(budget, settings),
  )
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)
  const [optionsError, setOptionsError] = useState('')
  const [optionsReloadKey, setOptionsReloadKey] = useState(0)
  const [selectedProductId, setSelectedProductId] = useState('')
  const isEditing = Boolean(budget)

  // Abre o <dialog> nativo e fecha no cleanup (quando o pai desmonta o modal).
  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  // Carrega o que o formulário precisa: clientes e catálogo ativo.
  useEffect(() => {
    let isActive = true

    Promise.all([listClients(), listProducts()])
      .then(([clientRows, productRows]) => {
        if (!isActive) {
          return
        }

        setClients(
          clientRows
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        )
        setProducts(
          productRows
            .filter((product) => product.isActive)
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        )
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setOptionsError(
            'Não foi possível carregar clientes e produtos. Verifique sua conexão e tente novamente.',
          )
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingOptions(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [optionsReloadKey])

  // O seletor de cliente só existe depois que as opções carregam.
  useEffect(() => {
    if (!isLoadingOptions && !optionsError) {
      clientSelectRef.current?.focus()
    }
  }, [isLoadingOptions, optionsError])

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setSubmitError('')
    setErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleDiscountTypeChange(nextType) {
    // Trocar o tipo zera o valor para não interpretar "10" como R$ 0,10
    // depois de o usuário ter digitado 10%.
    setValues((current) => ({
      ...current,
      discountType: nextType,
      discountValue: '',
    }))
    setSubmitError('')
    setErrors((current) => {
      if (!current.discountValue) {
        return current
      }

      const next = { ...current }
      delete next.discountValue
      return next
    })
  }

  function addSelectedItem() {
    const product = products.find((item) => item.id === selectedProductId)

    if (!product) {
      return
    }

    setValues((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          productId: product.id,
          name: product.name,
          unit: product.unit,
          priceCents: product.priceCents,
          quantity: '1',
        },
      ],
    }))
    setSelectedProductId('')
    setErrors((current) => {
      if (!current.items) {
        return current
      }

      const next = { ...current }
      delete next.items
      return next
    })
  }

  function updateItemQuantity(index, quantity) {
    setValues((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, quantity } : item,
      ),
    }))
    setErrors((current) => {
      if (!current[`item-${index}`]) {
        return current
      }

      const next = { ...current }
      delete next[`item-${index}`]
      return next
    })
  }

  function removeItem(index) {
    setValues((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }))
    setErrors((current) => {
      const next = { ...current }

      Object.keys(next).forEach((key) => {
        if (key.startsWith('item-')) {
          delete next[key]
        }
      })

      return next
    })
  }

  const totals = calculateBudgetTotals(
    values.items,
    values.discountType,
    parseDecimal(values.discountValue),
    parseCurrencyToCents(values.discountValue),
  )

  function validate() {
    const nextErrors = {}

    if (!values.clientId) {
      nextErrors.clientId = 'Selecione um cliente.'
    }

    if (!values.issueDate) {
      nextErrors.issueDate = 'Informe a data de emissão.'
    }

    if (
      values.validUntil &&
      values.issueDate &&
      values.validUntil < values.issueDate
    ) {
      nextErrors.validUntil = 'A validade não pode ser anterior à emissão.'
    }

    if (values.items.length === 0) {
      nextErrors.items = 'Adicione pelo menos um item ao orçamento.'
    }

    values.items.forEach((item, index) => {
      const quantity = parseDecimal(item.quantity)

      if (quantity <= 0) {
        nextErrors[`item-${index}`] = 'Informe uma quantidade maior que zero.'
      } else if (quantity > 999999) {
        nextErrors[`item-${index}`] = 'Quantidade máxima: 999.999.'
      }
    })

    if (values.discountType === 'percent') {
      const rawPercent = String(values.discountValue).trim().replace(',', '.')
      const percent = Number(rawPercent)

      if (
        rawPercent !== '' &&
        (!Number.isFinite(percent) || percent < 0 || percent > 100)
      ) {
        nextErrors.discountValue = 'Informe um percentual entre 0 e 100.'
      }
    } else if (parseCurrencyToCents(values.discountValue) > totals.subtotalCents) {
      nextErrors.discountValue = 'O desconto não pode ser maior que o subtotal.'
    }

    if (values.notes.trim().length > 1000) {
      nextErrors.notes = 'As observações devem ter no máximo 1.000 caracteres.'
    }

    return nextErrors
  }

  async function saveBudget() {
    // Chamada apenas pelo clique no botão principal. Não há botão de submit,
    // então Enter dentro de um campo de quantidade não salva o orçamento.
    const form = formRef.current
    const nextErrors = validate()
    setErrors(nextErrors)
    setSubmitError('')

    const firstError = Object.keys(nextErrors)[0]

    if (firstError) {
      const field = form?.elements.namedItem(firstError)
      field?.focus()
      return
    }

    setIsSaving(true)

    try {
      // O pai grava no banco e fecha o modal em caso de sucesso.
      // Se der erro, a exceção cai no catch e o modal continua aberto.
      await onSave({
        clientId: values.clientId,
        status: values.status,
        issueDate: values.issueDate,
        validUntil: values.validUntil,
        notes: values.notes.trim(),
        discountType: values.discountType,
        discountPercent:
          values.discountType === 'percent'
            ? parseDecimal(values.discountValue)
            : 0,
        discountCents:
          values.discountType === 'fixed'
            ? parseCurrencyToCents(values.discountValue)
            : 0,
        items: values.items.map((item) => ({
          productId: item.productId,
          name: item.name,
          unit: item.unit,
          priceCents: item.priceCents,
          quantity: parseDecimal(item.quantity),
        })),
      })
    } catch (error) {
      console.error(error)
      setSubmitError(
        error.message || 'Não foi possível salvar o orçamento. Tente novamente.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const cannotSave =
    isSaving || isLoadingOptions || Boolean(optionsError) || clients.length === 0

  return (
    <dialog
      ref={dialogRef}
      className="modal budget-modal"
      aria-labelledby="budget-modal-title"
      aria-describedby="budget-modal-subtitle"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose()
        }
      }}
    >
      <form
        ref={formRef}
        className="modal-form"
        noValidate
        onSubmit={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          // Enter em campos de texto não deve enviar o formulário.
          if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
            event.preventDefault()
          }
        }}
      >
        <header className="modal-head">
          <div>
            <p className="modal-eyebrow">{isEditing ? 'Edição' : 'Novo'}</p>
            <h2 className="modal-title" id="budget-modal-title">
              {isEditing ? `Editar ${budget.code}` : 'Novo orçamento'}
            </h2>
            <p className="modal-subtitle" id="budget-modal-subtitle">
              {isEditing
                ? 'Atualize o cliente, os itens, o desconto e o status.'
                : 'Monte o orçamento com cliente, itens e desconto.'}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Fechar formulário"
          >
            <IconClose size={20} />
          </button>
        </header>

        <div className="modal-body">
          {isLoadingOptions ? (
            <div className="budget-modal-loading" role="status" aria-live="polite">
              <span className="budget-modal-spinner" aria-hidden="true" />
              <p>Carregando clientes e produtos…</p>
            </div>
          ) : optionsError ? (
            <div className="budget-modal-error">
              <span className="budget-modal-error-icon" aria-hidden="true">
                <IconAlertTriangle size={22} />
              </span>
              <p>{optionsError}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsLoadingOptions(true)
                  setOptionsError('')
                  setOptionsReloadKey((current) => current + 1)
                }}
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <div className="form-grid">
                <div
                  className={`field field-budget-client${errors.clientId ? ' has-error' : ''}`}
                >
                  <label htmlFor="budget-client">
                    Cliente
                    <span className="field-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    ref={clientSelectRef}
                    id="budget-client"
                    name="clientId"
                    value={values.clientId}
                    onChange={(event) => setField('clientId', event.target.value)}
                    aria-invalid={Boolean(errors.clientId)}
                    aria-describedby={
                      errors.clientId ? 'budget-client-error' : undefined
                    }
                    required
                  >
                    <option value="">Selecione um cliente…</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                  {clients.length === 0 && (
                    <span className="field-hint">
                      Nenhum cliente cadastrado. Cadastre um cliente para criar
                      o orçamento.
                    </span>
                  )}
                  <FieldError id="budget-client-error">
                    {errors.clientId}
                  </FieldError>
                </div>

                <div className="field field-budget-status">
                  <label htmlFor="budget-status">Status</label>
                  <select
                    id="budget-status"
                    name="status"
                    value={values.status}
                    onChange={(event) => setField('status', event.target.value)}
                  >
                    <option value="pending">Pendente</option>
                    <option value="approved">Aprovado</option>
                    <option value="rejected">Recusado</option>
                  </select>
                </div>

                <div
                  className={`field field-budget-issue${errors.issueDate ? ' has-error' : ''}`}
                >
                  <label htmlFor="budget-issue">
                    Emissão
                    <span className="field-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="budget-issue"
                    name="issueDate"
                    type="date"
                    value={values.issueDate}
                    onChange={(event) =>
                      setField('issueDate', event.target.value)
                    }
                    aria-invalid={Boolean(errors.issueDate)}
                    aria-describedby={
                      errors.issueDate ? 'budget-issue-error' : undefined
                    }
                    required
                  />
                  <FieldError id="budget-issue-error">
                    {errors.issueDate}
                  </FieldError>
                </div>

                <div
                  className={`field field-budget-valid${errors.validUntil ? ' has-error' : ''}`}
                >
                  <label htmlFor="budget-valid">Validade</label>
                  <input
                    id="budget-valid"
                    name="validUntil"
                    type="date"
                    value={values.validUntil}
                    min={values.issueDate || undefined}
                    onChange={(event) =>
                      setField('validUntil', event.target.value)
                    }
                    aria-invalid={Boolean(errors.validUntil)}
                    aria-describedby={
                      errors.validUntil ? 'budget-valid-error' : undefined
                    }
                  />
                  <FieldError id="budget-valid-error">
                    {errors.validUntil}
                  </FieldError>
                </div>
              </div>

              <section className="budget-items-section">
                <div className="budget-items-head">
                  <div>
                    <h3 className="budget-items-title">Itens do orçamento</h3>
                    <p className="budget-items-subtitle">
                      Selecione itens do catálogo e informe as quantidades.
                    </p>
                  </div>

                  <div className="budget-add-item">
                    <select
                      name="items"
                      value={selectedProductId}
                      onChange={(event) =>
                        setSelectedProductId(event.target.value)
                      }
                      aria-label="Produto ou serviço para adicionar"
                      disabled={products.length === 0}
                    >
                      <option value="">Selecione um item…</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — {formatCurrency(product.priceCents / 100)}{' '}
                          / {product.unit}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={addSelectedItem}
                      disabled={!selectedProductId}
                    >
                      <IconPlus size={16} />
                      Adicionar
                    </button>
                  </div>
                </div>

                {products.length === 0 && (
                  <p className="budget-items-hint">
                    Nenhum produto ou serviço ativo no catálogo. Cadastre um item
                    em Produtos e serviços para adicioná-lo ao orçamento.
                  </p>
                )}

                {values.items.length === 0 ? (
                  <p
                    className={`budget-items-empty${errors.items ? ' has-error' : ''}`}
                  >
                    {errors.items || 'Nenhum item adicionado ainda.'}
                  </p>
                ) : (
                  <div className="budget-items-scroll">
                    <table className="budget-items-table">
                      <thead>
                        <tr>
                          <th scope="col">Item</th>
                          <th scope="col" className="budget-qty-col">
                            Qtd.
                          </th>
                          <th scope="col" className="budget-price-col">
                            Preço
                          </th>
                          <th scope="col" className="budget-line-col">
                            Total
                          </th>
                          <th scope="col" className="budget-remove-col">
                            <span className="visually-hidden">Remover</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {values.items.map((item, index) => (
                          <tr key={`${item.productId}-${index}`}>
                            <td>
                              <span className="budget-item-name">{item.name}</span>
                              <span className="budget-item-unit">{item.unit}</span>
                            </td>
                            <td className="budget-qty-col">
                              <input
                                id={`budget-item-${index}`}
                                name={`item-${index}`}
                                className={`budget-qty-input${errors[`item-${index}`] ? ' has-error' : ''}`}
                                type="text"
                                inputMode="decimal"
                                value={item.quantity}
                                onChange={(event) =>
                                  updateItemQuantity(index, event.target.value)
                                }
                                aria-label={`Quantidade de ${item.name}`}
                                aria-invalid={Boolean(errors[`item-${index}`])}
                                aria-describedby={
                                  errors[`item-${index}`]
                                    ? `budget-item-${index}-error`
                                    : undefined
                                }
                              />
                              {errors[`item-${index}`] && (
                                <span
                                  className="field-error"
                                  id={`budget-item-${index}-error`}
                                >
                                  {errors[`item-${index}`]}
                                </span>
                              )}
                            </td>
                            <td className="budget-price-col">
                              {formatCurrency(item.priceCents / 100)}
                            </td>
                            <td className="budget-line-col">
                              {formatCurrency(
                                calculateItemTotalCents(
                                  item.quantity,
                                  item.priceCents,
                                ) / 100,
                              )}
                            </td>
                            <td className="budget-remove-col">
                              <button
                                type="button"
                                className="row-action is-danger"
                                onClick={() => removeItem(index)}
                                aria-label={`Remover ${item.name}`}
                                title="Remover item"
                              >
                                <IconTrash size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="budget-summary">
                <div className="budget-summary-fields">
                  <div className="field">
                    <label htmlFor="budget-discount-type">
                      Tipo de desconto
                    </label>
                    <select
                      id="budget-discount-type"
                      name="discountType"
                      value={values.discountType}
                      onChange={(event) =>
                        handleDiscountTypeChange(event.target.value)
                      }
                    >
                      <option value="fixed">Valor fixo (R$)</option>
                      <option value="percent">Percentual (%)</option>
                    </select>
                  </div>

                  <div
                    className={`field${errors.discountValue ? ' has-error' : ''}`}
                  >
                    <label htmlFor="budget-discount-value">
                      {values.discountType === 'percent'
                        ? 'Desconto (%)'
                        : 'Desconto (R$)'}
                    </label>
                    {values.discountType === 'percent' ? (
                      <input
                        id="budget-discount-value"
                        name="discountValue"
                        type="text"
                        inputMode="decimal"
                        value={values.discountValue}
                        onChange={(event) =>
                          setField('discountValue', event.target.value)
                        }
                        placeholder="0"
                        maxLength={6}
                        aria-invalid={Boolean(errors.discountValue)}
                        aria-describedby={
                          errors.discountValue
                            ? 'budget-discount-error'
                            : undefined
                        }
                      />
                    ) : (
                      <input
                        id="budget-discount-value"
                        name="discountValue"
                        type="text"
                        inputMode="numeric"
                        value={values.discountValue}
                        onChange={(event) =>
                          setField(
                            'discountValue',
                            maskCurrencyInput(event.target.value),
                          )
                        }
                        placeholder="0,00"
                        maxLength={14}
                        aria-invalid={Boolean(errors.discountValue)}
                        aria-describedby={
                          errors.discountValue
                            ? 'budget-discount-error'
                            : undefined
                        }
                      />
                    )}
                    <FieldError id="budget-discount-error">
                      {errors.discountValue}
                    </FieldError>
                  </div>
                </div>

                <dl className="budget-totals">
                  <div className="budget-total-row">
                    <dt>Subtotal</dt>
                    <dd>{formatCurrency(totals.subtotalCents / 100)}</dd>
                  </div>
                  <div className="budget-total-row">
                    <dt>Desconto</dt>
                    <dd>− {formatCurrency(totals.discountCents / 100)}</dd>
                  </div>
                  <div className="budget-total-row is-total">
                    <dt>Total</dt>
                    <dd>{formatCurrency(totals.totalCents / 100)}</dd>
                  </div>
                </dl>
              </section>

              <div
                className={`field budget-notes${errors.notes ? ' has-error' : ''}`}
              >
                <label htmlFor="budget-notes">Observações</label>
                <textarea
                  id="budget-notes"
                  name="notes"
                  value={values.notes}
                  onChange={(event) => setField('notes', event.target.value)}
                  placeholder="Condições de pagamento, prazo de entrega, observações…"
                  maxLength={1000}
                  rows={3}
                  aria-invalid={Boolean(errors.notes)}
                  aria-describedby={
                    errors.notes ? 'budget-notes-error' : undefined
                  }
                />
                <FieldError id="budget-notes-error">{errors.notes}</FieldError>
              </div>

              {submitError && (
                <p className="form-error" role="alert">
                  {submitError}
                </p>
              )}
            </>
          )}
        </div>

        <footer className="modal-foot">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={saveBudget}
            disabled={cannotSave}
          >
            {isSaving
              ? 'Salvando…'
              : isEditing
                ? 'Salvar alterações'
                : 'Criar orçamento'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
