import { useEffect, useRef, useState } from 'react'
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconPencil,
} from '../components/Icons'
import { maskDocument, maskPhone } from '../lib/format'
import { fileToLogoDataUrl } from '../lib/image'
import {
  getCompanySettings,
  saveCompanySettings,
} from '../services/companySettings'
// `.field`, `.field-error` e `.form-error` são a base compartilhada dos
// formulários do projeto. Importar aqui deixa a dependência explícita.
import '../components/FormModal.css'
import './Settings.css'

const EMPTY_VALUES = {
  companyName: '',
  document: '',
  email: '',
  phone: '',
  website: '',
  zipCode: '',
  addressLine: '',
  addressNumber: '',
  addressComplement: '',
  district: '',
  city: '',
  state: '',
  logoDataUrl: '',
  defaultValidityDays: '0',
  defaultNotes: '',
}

/** Configuração do banco → valores do formulário (números viram texto). */
function toFormValues(settings) {
  if (!settings) {
    return { ...EMPTY_VALUES }
  }

  return {
    companyName: settings.companyName ?? '',
    document: maskCompanyDocument(settings.document ?? ''),
    email: settings.email ?? '',
    phone: maskPhone(settings.phone ?? ''),
    website: settings.website ?? '',
    zipCode: maskZipCode(settings.zipCode ?? ''),
    addressLine: settings.addressLine ?? '',
    addressNumber: settings.addressNumber ?? '',
    addressComplement: settings.addressComplement ?? '',
    district: settings.district ?? '',
    city: settings.city ?? '',
    state: settings.state ?? '',
    logoDataUrl: settings.logoDataUrl ?? '',
    defaultValidityDays: String(settings.defaultValidityDays ?? 0),
    defaultNotes: settings.defaultNotes ?? '',
  }
}

/** CPF até 11 dígitos; a partir daí, CNPJ até 14. */
function maskCompanyDocument(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 14)

  return maskDocument(digits, digits.length > 11 ? 'PJ' : 'PF')
}

/** CEP: 00000-000. */
function maskZipCode(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 8)

  return digits.replace(/^(\d{5})(\d)/, '$1-$2')
}

/** UF: duas letras maiúsculas. */
function maskState(value) {
  return String(value ?? '')
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 2)
    .toUpperCase()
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

export default function Settings() {
  const formRef = useRef(null)
  const logoInputRef = useRef(null)
  const [values, setValues] = useState(EMPTY_VALUES)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [logoError, setLogoError] = useState('')
  const [isProcessingLogo, setIsProcessingLogo] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [hasSavedSettings, setHasSavedSettings] = useState(false)
  const [notice, setNotice] = useState(null)

  // Carrega a configuração da conta. A tela continua utilizável quando não há
  // linha salva: o formulário começa vazio.
  useEffect(() => {
    let isActive = true

    getCompanySettings()
      .then((settings) => {
        if (!isActive) {
          return
        }

        setValues(toFormValues(settings))
        setHasSavedSettings(Boolean(settings))
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setLoadError(
            'Não foi possível carregar as configurações. Verifique sua conexão e tente novamente.',
          )
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [reloadKey])

  // A mensagem de sucesso desaparece sozinha depois de alguns segundos.
  useEffect(() => {
    if (!notice) {
      return undefined
    }

    const timer = window.setTimeout(() => setNotice(null), 4000)

    return () => window.clearTimeout(timer)
  }, [notice])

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

  function retryLoad() {
    setIsLoading(true)
    setLoadError('')
    setReloadKey((current) => current + 1)
  }

  async function handleLogoChange(event) {
    const file = event.target.files?.[0]

    // Limpa o input para permitir escolher o mesmo arquivo de novo.
    event.target.value = ''

    if (!file) {
      return
    }

    setLogoError('')
    setIsProcessingLogo(true)

    try {
      const dataUrl = await fileToLogoDataUrl(file)
      setField('logoDataUrl', dataUrl)
    } catch (error) {
      console.error(error)
      setLogoError(
        error.message || 'Não foi possível processar a imagem escolhida.',
      )
    } finally {
      setIsProcessingLogo(false)
    }
  }

  function validate() {
    const nextErrors = {}
    const companyName = values.companyName.trim()

    if (companyName.length < 2) {
      nextErrors.companyName = 'Informe o nome da empresa.'
    } else if (companyName.length > 160) {
      nextErrors.companyName = 'O nome deve ter no máximo 160 caracteres.'
    }

    const documentDigits = values.document.replace(/\D/g, '')

    if (
      documentDigits &&
      documentDigits.length !== 11 &&
      documentDigits.length !== 14
    ) {
      nextErrors.document = 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).'
    }

    const email = values.email.trim()

    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      nextErrors.email = 'Informe um e-mail válido.'
    } else if (email.length > 160) {
      nextErrors.email = 'O e-mail deve ter no máximo 160 caracteres.'
    }

    const phoneDigits = values.phone.replace(/\D/g, '')

    if (phoneDigits && phoneDigits.length < 10) {
      nextErrors.phone = 'Informe o telefone com DDD (10 ou 11 dígitos).'
    }

    if (values.website.trim().length > 200) {
      nextErrors.website = 'O site deve ter no máximo 200 caracteres.'
    }

    const zipDigits = values.zipCode.replace(/\D/g, '')

    if (zipDigits && zipDigits.length !== 8) {
      nextErrors.zipCode = 'Informe o CEP com 8 dígitos.'
    }

    if (values.state && !/^[A-Z]{2}$/.test(values.state)) {
      nextErrors.state = 'Informe a UF com 2 letras.'
    }

    const validityDays = Number(values.defaultValidityDays)

    if (
      values.defaultValidityDays !== '' &&
      (!Number.isInteger(validityDays) ||
        validityDays < 0 ||
        validityDays > 365)
    ) {
      nextErrors.defaultValidityDays = 'Informe um número entre 0 e 365.'
    }

    if (values.defaultNotes.trim().length > 1000) {
      nextErrors.defaultNotes =
        'As observações devem ter no máximo 1.000 caracteres.'
    }

    return nextErrors
  }

  async function handleSave() {
    const nextErrors = validate()
    setErrors(nextErrors)
    setSubmitError('')
    setLogoError('')

    const firstError = Object.keys(nextErrors)[0]

    if (firstError) {
      const field = formRef.current?.elements.namedItem(firstError)
      field?.focus()
      return
    }

    setIsSaving(true)

    try {
      const saved = await saveCompanySettings(values)

      setValues(toFormValues(saved))
      setHasSavedSettings(true)
      setNotice({
        type: 'success',
        text: 'Configurações salvas com sucesso.',
      })
    } catch (error) {
      console.error(error)
      setSubmitError(
        error.message ||
          'Não foi possível salvar as configurações. Tente novamente.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="settings-page">
        <header className="page-header">
          <div className="page-heading">
            <p className="page-eyebrow">Ajustes</p>
            <h1>Configurações</h1>
            <p className="page-description">
              Dados da empresa usados nos orçamentos e no PDF.
            </p>
          </div>
        </header>

        <section className="panel settings-state" role="status" aria-live="polite">
          <span className="settings-spinner" aria-hidden="true" />
          <p>Carregando configurações…</p>
        </section>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="settings-page">
        <header className="page-header">
          <div className="page-heading">
            <p className="page-eyebrow">Ajustes</p>
            <h1>Configurações</h1>
            <p className="page-description">
              Dados da empresa usados nos orçamentos e no PDF.
            </p>
          </div>
        </header>

        <section className="panel settings-state">
          <span className="settings-state-icon is-error">
            <IconAlertTriangle size={24} />
          </span>
          <h2>Não foi possível carregar</h2>
          <p>{loadError}</p>
          <button type="button" className="btn btn-secondary" onClick={retryLoad}>
            Tentar novamente
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="settings-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Ajustes</p>
          <h1>Configurações</h1>
          <p className="page-description">
            Dados da empresa usados nos orçamentos e no PDF.
          </p>
        </div>
      </header>

      <form
        ref={formRef}
        className="settings-form"
        noValidate
        onSubmit={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          // Enter em campo de texto não deve salvar sem querer.
          if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
            event.preventDefault()
          }
        }}
      >
        <section className="panel settings-card">
          <div className="settings-card-head">
            <div>
              <h2 className="panel-title">Identidade</h2>
              <p className="panel-subtitle">
                Aparece no cabeçalho do orçamento e no PDF.
              </p>
            </div>
            {!hasSavedSettings && (
              <span className="settings-badge">Ainda não configurado</span>
            )}
          </div>

          <div className="settings-logo">
            <div className="settings-logo-preview">
              {values.logoDataUrl ? (
                <img src={values.logoDataUrl} alt="Prévia do logotipo" />
              ) : (
                <span>Logo</span>
              )}
            </div>

            <div className="settings-logo-info">
              <span className="settings-logo-title">Logotipo</span>
              <p>
                PNG, JPG ou WebP. A imagem é reduzida para até 400 × 200 pixels
                antes de ser salva.
              </p>

              <div className="settings-logo-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={isProcessingLogo}
                >
                  {isProcessingLogo
                    ? 'Processando…'
                    : values.logoDataUrl
                      ? 'Trocar imagem'
                      : 'Escolher imagem'}
                </button>
                <input
                  ref={logoInputRef}
                  id="settings-logo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="visually-hidden"
                  onChange={handleLogoChange}
                  tabIndex={-1}
                />
                {values.logoDataUrl && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setField('logoDataUrl', '')}
                  >
                    Remover
                  </button>
                )}
              </div>

              {logoError && (
                <p className="field-error" role="alert">
                  {logoError}
                </p>
              )}
            </div>
          </div>

          <div className="settings-grid">
            <div
              className={`field settings-span-4${errors.companyName ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-company">
                Nome / Razão social
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="settings-company"
                name="companyName"
                value={values.companyName}
                onChange={(event) =>
                  setField('companyName', event.target.value)
                }
                placeholder="Minha Empresa Ltda."
                maxLength={160}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={
                  errors.companyName ? 'settings-company-error' : undefined
                }
                required
              />
              <FieldError id="settings-company-error">
                {errors.companyName}
              </FieldError>
            </div>

            <div
              className={`field settings-span-2${errors.document ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-document">CPF / CNPJ</label>
              <input
                id="settings-document"
                name="document"
                value={values.document}
                onChange={(event) =>
                  setField('document', maskCompanyDocument(event.target.value))
                }
                placeholder="00.000.000/0000-00"
                inputMode="numeric"
                aria-invalid={Boolean(errors.document)}
                aria-describedby={
                  errors.document ? 'settings-document-error' : undefined
                }
              />
              <FieldError id="settings-document-error">
                {errors.document}
              </FieldError>
            </div>

            <div
              className={`field settings-span-3${errors.email ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-email">E-mail</label>
              <input
                id="settings-email"
                name="email"
                type="email"
                value={values.email}
                onChange={(event) => setField('email', event.target.value)}
                placeholder="contato@empresa.com.br"
                maxLength={160}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'settings-email-error' : undefined
                }
              />
              <FieldError id="settings-email-error">{errors.email}</FieldError>
            </div>

            <div
              className={`field settings-span-3${errors.phone ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-phone">Telefone</label>
              <input
                id="settings-phone"
                name="phone"
                value={values.phone}
                onChange={(event) =>
                  setField('phone', maskPhone(event.target.value))
                }
                placeholder="(11) 99999-9999"
                inputMode="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? 'settings-phone-error' : undefined
                }
              />
              <FieldError id="settings-phone-error">{errors.phone}</FieldError>
            </div>

            <div
              className={`field settings-span-6${errors.website ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-website">Site</label>
              <input
                id="settings-website"
                name="website"
                value={values.website}
                onChange={(event) => setField('website', event.target.value)}
                placeholder="www.empresa.com.br"
                maxLength={200}
                aria-invalid={Boolean(errors.website)}
                aria-describedby={
                  errors.website ? 'settings-website-error' : undefined
                }
              />
              <FieldError id="settings-website-error">
                {errors.website}
              </FieldError>
            </div>
          </div>
        </section>

        <section className="panel settings-card">
          <div className="settings-card-head">
            <div>
              <h2 className="panel-title">Endereço</h2>
              <p className="panel-subtitle">
                Usado no rodapé do orçamento impresso.
              </p>
            </div>
          </div>

          <div className="settings-grid">
            <div
              className={`field settings-span-2${errors.zipCode ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-zip">CEP</label>
              <input
                id="settings-zip"
                name="zipCode"
                value={values.zipCode}
                onChange={(event) =>
                  setField('zipCode', maskZipCode(event.target.value))
                }
                placeholder="00000-000"
                inputMode="numeric"
                aria-invalid={Boolean(errors.zipCode)}
                aria-describedby={
                  errors.zipCode ? 'settings-zip-error' : undefined
                }
              />
              <FieldError id="settings-zip-error">{errors.zipCode}</FieldError>
            </div>

            <div className="field settings-span-3">
              <label htmlFor="settings-address">Rua / Avenida</label>
              <input
                id="settings-address"
                name="addressLine"
                value={values.addressLine}
                onChange={(event) =>
                  setField('addressLine', event.target.value)
                }
                placeholder="Rua das Flores"
                maxLength={200}
              />
            </div>

            <div className="field settings-span-1">
              <label htmlFor="settings-number">Número</label>
              <input
                id="settings-number"
                name="addressNumber"
                value={values.addressNumber}
                onChange={(event) =>
                  setField('addressNumber', event.target.value)
                }
                placeholder="123"
                maxLength={20}
              />
            </div>

            <div className="field settings-span-3">
              <label htmlFor="settings-complement">Complemento</label>
              <input
                id="settings-complement"
                name="addressComplement"
                value={values.addressComplement}
                onChange={(event) =>
                  setField('addressComplement', event.target.value)
                }
                placeholder="Sala 2"
                maxLength={120}
              />
            </div>

            <div className="field settings-span-3">
              <label htmlFor="settings-district">Bairro</label>
              <input
                id="settings-district"
                name="district"
                value={values.district}
                onChange={(event) => setField('district', event.target.value)}
                placeholder="Centro"
                maxLength={120}
              />
            </div>

            <div className="field settings-span-4">
              <label htmlFor="settings-city">Cidade</label>
              <input
                id="settings-city"
                name="city"
                value={values.city}
                onChange={(event) => setField('city', event.target.value)}
                placeholder="São Paulo"
                maxLength={120}
              />
            </div>

            <div
              className={`field settings-span-2${errors.state ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-state">UF</label>
              <input
                id="settings-state"
                name="state"
                value={values.state}
                onChange={(event) =>
                  setField('state', maskState(event.target.value))
                }
                placeholder="SP"
                maxLength={2}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={
                  errors.state ? 'settings-state-error' : undefined
                }
              />
              <FieldError id="settings-state-error">{errors.state}</FieldError>
            </div>
          </div>
        </section>

        <section className="panel settings-card">
          <div className="settings-card-head">
            <div>
              <h2 className="panel-title">Preferências de orçamento</h2>
              <p className="panel-subtitle">
                Valores iniciais aplicados ao criar um novo orçamento.
              </p>
            </div>
          </div>

          <div className="settings-grid">
            <div
              className={`field settings-span-2${errors.defaultValidityDays ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-validity">Validade padrão (dias)</label>
              <input
                id="settings-validity"
                name="defaultValidityDays"
                type="number"
                min="0"
                max="365"
                step="1"
                value={values.defaultValidityDays}
                onChange={(event) =>
                  setField('defaultValidityDays', event.target.value)
                }
                aria-invalid={Boolean(errors.defaultValidityDays)}
                aria-describedby={
                  errors.defaultValidityDays
                    ? 'settings-validity-error'
                    : 'settings-validity-hint'
                }
              />
              <span className="field-hint" id="settings-validity-hint">
                Use 0 para não preencher a validade automaticamente.
              </span>
              <FieldError id="settings-validity-error">
                {errors.defaultValidityDays}
              </FieldError>
            </div>

            <div
              className={`field settings-span-4${errors.defaultNotes ? ' has-error' : ''}`}
            >
              <label htmlFor="settings-notes">Observações padrão</label>
              <textarea
                id="settings-notes"
                name="defaultNotes"
                value={values.defaultNotes}
                onChange={(event) =>
                  setField('defaultNotes', event.target.value)
                }
                placeholder="Condições de pagamento, prazo de entrega…"
                maxLength={1000}
                rows={3}
                aria-invalid={Boolean(errors.defaultNotes)}
                aria-describedby={
                  errors.defaultNotes ? 'settings-notes-error' : undefined
                }
              />
              <FieldError id="settings-notes-error">
                {errors.defaultNotes}
              </FieldError>
            </div>
          </div>
        </section>

        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="settings-actions">
          <p>
            As alterações valem para novos orçamentos e para o documento
            impresso.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={isSaving || isProcessingLogo}
          >
            <IconPencil size={16} />
            {isSaving ? 'Salvando…' : 'Salvar configurações'}
          </button>
        </div>
      </form>

      {notice && (
        <div
          className={`settings-toast${notice.type === 'error' ? ' is-error' : ''}`}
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
