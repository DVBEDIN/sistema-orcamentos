import { useEffect, useRef, useState } from 'react'
import { IconClose } from './Icons'
import {
  formatDocument,
  formatPhone,
  maskDocument,
  maskPhone,
} from '../lib/format'
import './ClientFormModal.css'

const EMPTY_FORM = {
  name: '',
  personType: 'PF',
  document: '',
  email: '',
  phone: '',
  city: '',
  state: '',
}

function getInitialValues(client) {
  if (!client) {
    return EMPTY_FORM
  }

  return {
    name: client.name ?? '',
    personType: client.personType ?? 'PF',
    document: formatDocument(client.document),
    email: client.email ?? '',
    phone: formatPhone(client.phone),
    city: client.city ?? '',
    state: client.state ?? '',
  }
}

function validate(values, clients, editingId) {
  const errors = {}
  const name = values.name.trim()

  if (!name) {
    errors.name = 'Informe o nome ou a razão social.'
  } else if (name.length < 3) {
    errors.name = 'O nome deve ter pelo menos 3 caracteres.'
  }

  const documentDigits = values.document.replace(/\D/g, '')

  if (documentDigits) {
    const expectedLength = values.personType === 'PJ' ? 14 : 11

    if (documentDigits.length !== expectedLength) {
      errors.document =
        values.personType === 'PJ'
          ? 'O CNPJ deve ter 14 dígitos.'
          : 'O CPF deve ter 11 dígitos.'
    } else {
      const duplicated = clients.some(
        (client) =>
          client.document === documentDigits && client.id !== editingId,
      )

      if (duplicated) {
        errors.document = 'Já existe um cliente com este documento.'
      }
    }
  }

  const email = values.email.trim()

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  const phoneDigits = values.phone.replace(/\D/g, '')

  if (phoneDigits && ![10, 11].includes(phoneDigits.length)) {
    errors.phone = 'Informe um telefone com DDD (10 ou 11 dígitos).'
  }

  const state = values.state.trim()

  if (state && !/^[A-Za-z]{2}$/.test(state)) {
    errors.state = 'Informe a UF com 2 letras.'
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

export default function ClientFormModal({ client, clients, onClose, onSave }) {
  const dialogRef = useRef(null)
  const nameInputRef = useRef(null)
  const [values, setValues] = useState(() => getInitialValues(client))
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const isEditing = Boolean(client)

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

  function handlePersonTypeChange(event) {
    const personType = event.target.value

    setValues((current) => ({
      ...current,
      personType,
      document: '',
    }))
    setSubmitError('')
    setErrors((current) => ({ ...current, personType: undefined, document: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate(values, clients, client?.id)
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
        personType: values.personType,
        document: values.document.replace(/\D/g, ''),
        email: values.email.trim(),
        phone: values.phone.replace(/\D/g, ''),
        city: values.city.trim(),
        state: values.state.trim().toUpperCase(),
      })
    } catch (error) {
      console.error(error)
      setSubmitError(
        error.message || 'Não foi possível salvar o cliente. Tente novamente.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="client-modal"
      aria-labelledby="client-modal-title"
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
      <form className="client-form" onSubmit={handleSubmit} noValidate>
        <header className="client-modal-head">
          <div>
            <p className="client-modal-eyebrow">
              {isEditing ? 'Edição' : 'Cadastro'}
            </p>
            <h2 className="client-modal-title" id="client-modal-title">
              {isEditing ? 'Editar cliente' : 'Novo cliente'}
            </h2>
            <p className="client-modal-subtitle">
              {isEditing
                ? 'Atualize os dados do cliente selecionado.'
                : 'Preencha os dados para incluir um novo cliente.'}
            </p>
          </div>

          <button
            type="button"
            className="client-modal-close"
            onClick={onClose}
            aria-label="Fechar formulário"
          >
            <IconClose size={20} />
          </button>
        </header>

        <div className="client-form-body">
          <div className="client-form-grid">
            <div className={`field field-name${errors.name ? ' has-error' : ''}`}>
              <label htmlFor="client-name">
                Nome / Razão social
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                ref={nameInputRef}
                id="client-name"
                name="name"
                type="text"
                value={values.name}
                onChange={(event) => setField('name', event.target.value)}
                placeholder="Ex.: Padaria Pão & Cia"
                maxLength={100}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'client-name-error' : undefined}
                required
              />
              <FieldError id="client-name-error">{errors.name}</FieldError>
            </div>

            <div className="field field-person-type">
              <label htmlFor="client-person-type">Tipo de pessoa</label>
              <select
                id="client-person-type"
                name="personType"
                value={values.personType}
                onChange={handlePersonTypeChange}
              >
                <option value="PF">Pessoa física (PF)</option>
                <option value="PJ">Pessoa jurídica (PJ)</option>
              </select>
            </div>

            <div className={`field field-document${errors.document ? ' has-error' : ''}`}>
              <label htmlFor="client-document">
                {values.personType === 'PJ' ? 'CNPJ' : 'CPF'}
              </label>
              <input
                id="client-document"
                name="document"
                type="text"
                inputMode="numeric"
                value={values.document}
                onChange={(event) =>
                  setField(
                    'document',
                    maskDocument(event.target.value, values.personType),
                  )
                }
                placeholder={
                  values.personType === 'PJ'
                    ? '00.000.000/0000-00'
                    : '000.000.000-00'
                }
                maxLength={values.personType === 'PJ' ? 18 : 14}
                aria-invalid={Boolean(errors.document)}
                aria-describedby={
                  errors.document ? 'client-document-error' : undefined
                }
              />
              <FieldError id="client-document-error">
                {errors.document}
              </FieldError>
            </div>

            <div className={`field field-email${errors.email ? ' has-error' : ''}`}>
              <label htmlFor="client-email">E-mail</label>
              <input
                id="client-email"
                name="email"
                type="email"
                value={values.email}
                onChange={(event) => setField('email', event.target.value)}
                placeholder="cliente@empresa.com.br"
                maxLength={120}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'client-email-error' : undefined}
              />
              <FieldError id="client-email-error">{errors.email}</FieldError>
            </div>

            <div className={`field field-phone${errors.phone ? ' has-error' : ''}`}>
              <label htmlFor="client-phone">Telefone</label>
              <input
                id="client-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                value={values.phone}
                onChange={(event) =>
                  setField('phone', maskPhone(event.target.value))
                }
                placeholder="(00) 00000-0000"
                maxLength={15}
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'client-phone-error' : undefined}
              />
              <FieldError id="client-phone-error">{errors.phone}</FieldError>
            </div>

            <div className="field field-city">
              <label htmlFor="client-city">Cidade</label>
              <input
                id="client-city"
                name="city"
                type="text"
                value={values.city}
                onChange={(event) => setField('city', event.target.value)}
                placeholder="Ex.: Lajeado"
                maxLength={80}
                autoComplete="address-level2"
              />
            </div>

            <div className={`field field-state${errors.state ? ' has-error' : ''}`}>
              <label htmlFor="client-state">UF</label>
              <input
                id="client-state"
                name="state"
                type="text"
                value={values.state}
                onChange={(event) =>
                  setField(
                    'state',
                    event.target.value
                      .replace(/[^a-zA-Z]/g, '')
                      .toUpperCase()
                      .slice(0, 2),
                  )
                }
                placeholder="RS"
                maxLength={2}
                autoComplete="address-level1"
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? 'client-state-error' : undefined}
              />
              <FieldError id="client-state-error">{errors.state}</FieldError>
            </div>
          </div>

          {submitError && (
            <p className="client-form-error" role="alert">
              {submitError}
            </p>
          )}
        </div>

        <footer className="client-modal-foot">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving
              ? 'Salvando…'
              : isEditing
                ? 'Salvar alterações'
                : 'Cadastrar cliente'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
