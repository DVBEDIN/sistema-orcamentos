import { useEffect, useRef, useState } from 'react'
import { IconClose } from './Icons'
import {
  formatCentsForInput,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../lib/format'
import './FormModal.css'
import './ProductFormModal.css'

const UNIT_OPTIONS = [
  'un',
  'pç',
  'm',
  'm²',
  'm³',
  'kg',
  'g',
  'l',
  'h',
  'dia',
  'mês',
  'caixa',
  'pacote',
]

const EMPTY_FORM = {
  name: '',
  kind: 'product',
  price: '',
  unit: 'un',
  category: '',
  description: '',
  isActive: true,
}

function getInitialValues(product) {
  if (!product) {
    return EMPTY_FORM
  }

  return {
    name: product.name ?? '',
    kind: product.kind ?? 'product',
    price: formatCentsForInput(product.priceCents),
    unit: product.unit ?? 'un',
    category: product.category ?? '',
    description: product.description ?? '',
    isActive: product.isActive ?? true,
  }
}

function validate(values, products, editingId) {
  const errors = {}
  const name = values.name.trim()

  if (!name) {
    errors.name = 'Informe o nome do produto ou serviço.'
  } else if (name.length < 3) {
    errors.name = 'O nome deve ter pelo menos 3 caracteres.'
  } else {
    // O banco usa lower(btrim(name)); aqui espelhamos a mesma regra para
    // avisar antes de enviar.
    const normalized = name.toLocaleLowerCase('pt-BR')
    const duplicated = products.some(
      (product) =>
        product.id !== editingId &&
        product.name.trim().toLocaleLowerCase('pt-BR') === normalized,
    )

    if (duplicated) {
      errors.name = 'Já existe um item com este nome.'
    }
  }

  const priceCents = parseCurrencyToCents(values.price)

  if (priceCents <= 0) {
    errors.price = 'Informe um preço maior que zero.'
  }

  const unit = values.unit.trim()

  if (!unit) {
    errors.unit = 'Informe a unidade (un, m², kg, h…).'
  } else if (unit.length > 10) {
    errors.unit = 'A unidade deve ter no máximo 10 caracteres.'
  }

  if (values.category.trim().length > 60) {
    errors.category = 'A categoria deve ter no máximo 60 caracteres.'
  }

  if (values.description.trim().length > 500) {
    errors.description = 'A descrição deve ter no máximo 500 caracteres.'
  }

  return errors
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

export default function ProductFormModal({
  product,
  products,
  onClose,
  onSave,
}) {
  const dialogRef = useRef(null)
  const nameInputRef = useRef(null)
  const [values, setValues] = useState(() => getInitialValues(product))
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const isEditing = Boolean(product)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    nameInputRef.current?.focus()

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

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

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate(values, products, product?.id)
    setErrors(nextErrors)
    setSubmitError('')

    const firstError = Object.keys(nextErrors)[0]

    if (firstError) {
      const field = event.currentTarget.elements.namedItem(firstError)
      field?.focus()
      return
    }

    setIsSaving(true)

    try {
      // O pai grava no Supabase e fecha o modal em caso de sucesso.
      // Se der erro, a exceção cai no catch e o modal continua aberto.
      await onSave({
        name: values.name.trim(),
        kind: values.kind,
        priceCents: parseCurrencyToCents(values.price),
        unit: values.unit.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        isActive: values.isActive,
      })
    } catch (error) {
      console.error(error)
      setSubmitError(
        error.message || 'Não foi possível salvar o item. Tente novamente.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const categoryOptions = [
    ...new Set(products.map((item) => item.category).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="product-modal-title"
      aria-describedby="product-modal-subtitle"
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
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <header className="modal-head">
          <div>
            <p className="modal-eyebrow">
              {isEditing ? 'Edição' : 'Cadastro'}
            </p>
            <h2 className="modal-title" id="product-modal-title">
              {isEditing ? 'Editar item' : 'Novo produto ou serviço'}
            </h2>
            <p className="modal-subtitle" id="product-modal-subtitle">
              {isEditing
                ? 'Atualize os dados do item selecionado.'
                : 'Cadastre um item para usar nos orçamentos.'}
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
          <div className="form-grid">
            <div
              className={`field field-product-name${errors.name ? ' has-error' : ''}`}
            >
              <label htmlFor="product-name">
                Nome do item
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                ref={nameInputRef}
                id="product-name"
                name="name"
                type="text"
                value={values.name}
                onChange={(event) => setField('name', event.target.value)}
                placeholder="Ex.: Cimento CP II 50 kg"
                maxLength={120}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'product-name-error' : undefined}
                required
              />
              <FieldError id="product-name-error">{errors.name}</FieldError>
            </div>

            <div className="field field-product-kind">
              <label htmlFor="product-kind">Tipo</label>
              <select
                id="product-kind"
                name="kind"
                value={values.kind}
                onChange={(event) => setField('kind', event.target.value)}
              >
                <option value="product">Produto</option>
                <option value="service">Serviço</option>
              </select>
            </div>

            <div
              className={`field field-product-price${errors.price ? ' has-error' : ''}`}
            >
              <label htmlFor="product-price">
                Preço unitário (R$)
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="product-price"
                name="price"
                type="text"
                inputMode="numeric"
                value={values.price}
                onChange={(event) =>
                  setField('price', maskCurrencyInput(event.target.value))
                }
                placeholder="0,00"
                maxLength={14}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={
                  errors.price ? 'product-price-error' : undefined
                }
                required
              />
              <FieldError id="product-price-error">{errors.price}</FieldError>
            </div>

            <div
              className={`field field-product-unit${errors.unit ? ' has-error' : ''}`}
            >
              <label htmlFor="product-unit">
                Unidade
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="product-unit"
                name="unit"
                type="text"
                list="product-unit-options"
                value={values.unit}
                onChange={(event) => setField('unit', event.target.value)}
                placeholder="un"
                maxLength={10}
                aria-invalid={Boolean(errors.unit)}
                aria-describedby={errors.unit ? 'product-unit-error' : undefined}
                required
              />
              <datalist id="product-unit-options">
                {UNIT_OPTIONS.map((unit) => (
                  <option key={unit} value={unit} />
                ))}
              </datalist>
              <FieldError id="product-unit-error">{errors.unit}</FieldError>
            </div>

            <div
              className={`field field-product-category${errors.category ? ' has-error' : ''}`}
            >
              <label htmlFor="product-category">Categoria</label>
              <input
                id="product-category"
                name="category"
                type="text"
                list="product-category-options"
                value={values.category}
                onChange={(event) => setField('category', event.target.value)}
                placeholder="Ex.: Materiais"
                maxLength={60}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={
                  errors.category ? 'product-category-error' : undefined
                }
              />
              <datalist id="product-category-options">
                {categoryOptions.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
              <FieldError id="product-category-error">
                {errors.category}
              </FieldError>
            </div>

            <div
              className={`field field-product-description${errors.description ? ' has-error' : ''}`}
            >
              <label htmlFor="product-description">Descrição</label>
              <textarea
                id="product-description"
                name="description"
                value={values.description}
                onChange={(event) => setField('description', event.target.value)}
                placeholder="Detalhes opcionais do item (marca, medida, escopo do serviço…)"
                maxLength={500}
                rows={3}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? 'product-description-error' : undefined
                }
              />
              <FieldError id="product-description-error">
                {errors.description}
              </FieldError>
            </div>

            <div className="field field-product-active">
              <label htmlFor="product-active">
                <input
                  id="product-active"
                  name="isActive"
                  type="checkbox"
                  checked={values.isActive}
                  onChange={(event) =>
                    setField('isActive', event.target.checked)
                  }
                />
                Item ativo
              </label>
              <span className="field-hint">
                Itens inativos continuam no cadastro, mas não aparecem na
                seleção de novos orçamentos.
              </span>
            </div>
          </div>

          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}
        </div>

        <footer className="modal-foot">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving
              ? 'Salvando…'
              : isEditing
                ? 'Salvar alterações'
                : 'Cadastrar item'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
