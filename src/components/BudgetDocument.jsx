import { calculateItemTotalCents } from '../lib/budget'
import {
  formatCurrency,
  formatDate,
  formatDocument,
  formatPercent,
  formatPhone,
  getTodayIsoDate,
} from '../lib/format'
import StatusBadge from './StatusBadge'

/**
 * Documento do orçamento.
 *
 * Componente apenas de apresentação: recebe o orçamento completo (cabeçalho +
 * itens) e, opcionalmente, as configurações da empresa. Desenha o "papel" que
 * o cliente vê. É usado em dois lugares:
 *
 * - dentro do modal de visualização, na tela;
 * - em um contêiner separado (`.budget-print-root`), visível só na impressão.
 *
 * Como não guarda estado nem acessa o banco, o mesmo markup serve para a tela e
 * para o PDF. O CSS decide o que aparece em cada contexto.
 */

/** 1.5 → "1,5"; 1000 → "1.000". Quantidades podem ter até 3 casas. */
function formatQuantity(value) {
  return Number(value).toLocaleString('pt-BR', {
    maximumFractionDigits: 3,
  })
}

/** "12345678000190" → "CNPJ 12.345.678/0001-90"; CPF recebe o rótulo CPF. */
function formatDocumentLabel(value) {
  const digits = String(value ?? '').replace(/\D/g, '')

  if (!digits) {
    return ''
  }

  const label = digits.length === 14 ? 'CNPJ' : 'CPF'
  return `${label} ${formatDocument(digits)}`
}

/** CEP: "01310100" → "01310-100". */
function formatZipCode(value) {
  const digits = String(value ?? '').replace(/\D/g, '')

  if (digits.length !== 8) {
    return value ?? ''
  }

  return digits.replace(/^(\d{5})(\d{3})$/, '$1-$2')
}

/** Linha única com endereço e contato da empresa para o rodapé. */
function buildContactLine(settings) {
  if (!settings) {
    return ''
  }

  const parts = []
  const street = [settings.addressLine, settings.addressNumber]
    .filter(Boolean)
    .join(', ')

  if (street) {
    parts.push(street)
  }

  if (settings.addressComplement) {
    parts.push(settings.addressComplement)
  }

  if (settings.district) {
    parts.push(settings.district)
  }

  const cityState = [settings.city, settings.state]
    .filter(Boolean)
    .join('/')

  if (cityState) {
    parts.push(cityState)
  }

  if (settings.zipCode) {
    parts.push(`CEP ${formatZipCode(settings.zipCode)}`)
  }

  if (settings.phone) {
    parts.push(formatPhone(settings.phone))
  }

  if (settings.email) {
    parts.push(settings.email)
  }

  if (settings.website) {
    parts.push(settings.website)
  }

  return parts.join(' · ')
}

/** Dados de marca do topo: empresa configurada ou a marca provisória. */
function buildBrand(settings) {
  const name = settings?.companyName?.trim()

  if (!name) {
    return {
      name: 'OrçaPro',
      tagline: 'Gestão de orçamentos',
      logoDataUrl: '',
      initial: 'O',
    }
  }

  const documentLabel = formatDocumentLabel(settings.document)

  return {
    name,
    tagline: documentLabel || 'Orçamento',
    logoDataUrl: settings.logoDataUrl || '',
    initial: name.charAt(0).toUpperCase(),
  }
}

export default function BudgetDocument({ budget, settings }) {
  const brand = buildBrand(settings)
  const contactLine = buildContactLine(settings)
  const discountLabel =
    budget.discountType === 'percent'
      ? `Desconto (${formatPercent(budget.discountPercent)})`
      : 'Desconto'

  return (
    <article className="budget-doc">
      <header className="budget-doc-head">
        <div className="budget-doc-brand">
          {brand.logoDataUrl ? (
            <img
              className="budget-doc-logo"
              src={brand.logoDataUrl}
              alt=""
            />
          ) : (
            <span className="budget-doc-mark" aria-hidden="true">
              {brand.initial}
            </span>
          )}
          <div>
            <strong className="budget-doc-brand-name">{brand.name}</strong>
            <span className="budget-doc-brand-tag">{brand.tagline}</span>
          </div>
        </div>

        <div className="budget-doc-heading">
          <span className="budget-doc-eyebrow">Orçamento</span>
          <strong className="budget-doc-number">{budget.code}</strong>
          <StatusBadge status={budget.status} />
        </div>
      </header>

      <dl className="budget-doc-info">
        <div className="budget-doc-info-client">
          <dt>Cliente</dt>
          <dd>{budget.clientName}</dd>
        </div>
        <div>
          <dt>Emissão</dt>
          <dd>{budget.issueDate ? formatDate(budget.issueDate) : '—'}</dd>
        </div>
        <div>
          <dt>Validade</dt>
          <dd>{budget.validUntil ? formatDate(budget.validUntil) : '—'}</dd>
        </div>
      </dl>

      <div className="budget-doc-items-wrap">
        <table className="budget-doc-items">
          <caption className="visually-hidden">
            Itens do orçamento {budget.code}
          </caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="budget-doc-col-qty">
                Qtd.
              </th>
              <th scope="col" className="budget-doc-col-unit">
                Un.
              </th>
              <th scope="col" className="budget-doc-col-money">
                Preço unit.
              </th>
              <th scope="col" className="budget-doc-col-money">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {(budget.items ?? []).map((item, index) => (
              <tr key={item.id ?? `${item.name}-${index}`}>
                <td className="budget-doc-col-name">{item.name}</td>
                <td className="budget-doc-col-qty">
                  {formatQuantity(item.quantity)}
                </td>
                <td className="budget-doc-col-unit">{item.unit}</td>
                <td className="budget-doc-col-money">
                  {formatCurrency(item.priceCents / 100)}
                </td>
                <td className="budget-doc-col-money is-strong">
                  {formatCurrency(
                    calculateItemTotalCents(item.quantity, item.priceCents) /
                      100,
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="budget-doc-bottom">
        <div className="budget-doc-notes">
          <h3>Observações</h3>
          <p>{budget.notes || 'Sem observações.'}</p>
        </div>

        <dl className="budget-doc-totals">
          <div className="budget-doc-total-row">
            <dt>Subtotal</dt>
            <dd>{formatCurrency(budget.subtotalCents / 100)}</dd>
          </div>
          <div className="budget-doc-total-row">
            <dt>{discountLabel}</dt>
            <dd>− {formatCurrency(budget.discountCents / 100)}</dd>
          </div>
          <div className="budget-doc-total-row is-total">
            <dt>Total</dt>
            <dd>{formatCurrency(budget.totalCents / 100)}</dd>
          </div>
        </dl>
      </div>

      <footer className="budget-doc-footnote">
        {contactLine && (
          <span className="budget-doc-contact">{contactLine}</span>
        )}
        <span>
          Documento gerado pelo OrçaPro em {formatDate(getTodayIsoDate())}.
        </span>
      </footer>
    </article>
  )
}
