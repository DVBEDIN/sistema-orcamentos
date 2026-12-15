import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconChevronRight,
  IconClock,
  IconFileText,
  IconPlus,
  IconTrendingUp,
} from '../components/Icons'
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  getInitials,
} from '../lib/format'
import { getDashboardData } from '../services/dashboard'
import './Dashboard.css'

/**
 * Monta o gradiente circular do gráfico de rosca.
 * Cada status ocupa uma fatia proporcional ao seu total. Sem orçamentos,
 * devolve um anel neutro para não gerar um gradiente inválido.
 */
function buildDonutGradient(items, total) {
  if (!total) {
    return 'conic-gradient(from -90deg, #e2e8f0 0% 100%)'
  }

  let current = 0

  const segments = items.map((item) => {
    const start = current
    current += (item.count / total) * 100

    return `${item.color} ${start.toFixed(2)}% ${current.toFixed(2)}%`
  })

  return `conic-gradient(from -90deg, ${segments.join(', ')})`
}

function getTodayLabel() {
  const label = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return label.charAt(0).toUpperCase() + label.slice(1)
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Busca os orçamentos e agrega os indicadores. Roda ao montar (cada visita
  // ao dashboard) e novamente quando "Tentar novamente" incrementa reloadKey.
  useEffect(() => {
    let isActive = true

    getDashboardData()
      .then((result) => {
        if (isActive) {
          setData(result)
        }
      })
      .catch((error) => {
        console.error(error)

        if (isActive) {
          setLoadError(
            'Não foi possível carregar os indicadores. Verifique sua conexão e tente novamente.',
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

  function retryLoad() {
    setIsLoading(true)
    setLoadError('')
    setReloadKey((current) => current + 1)
  }

  const summary = data?.summary ?? null
  const monthlyBudgets = data?.monthlyBudgets ?? []
  const statusSummary = data?.statusSummary ?? []
  const recentBudgets = data?.recentBudgets ?? []

  const totalStatus = statusSummary.reduce((total, item) => total + item.count, 0)
  const maxMonthly = Math.max(1, ...monthlyBudgets.map((item) => item.value))
  const donutGradient = buildDonutGradient(statusSummary, totalStatus)
  const pendingShare =
    summary && summary.totalBudgets > 0
      ? (summary.pending / summary.totalBudgets) * 100
      : 0

  const stats = summary
    ? [
        {
          label: 'Orçamentos no total',
          value: formatNumber(summary.totalBudgets),
          icon: IconFileText,
          tone: 'indigo',
          badge: {
            text: formatNumber(summary.createdThisMonth),
            direction: 'neutral',
          },
          description:
            summary.createdThisMonth === 1
              ? 'criado neste mês'
              : 'criados neste mês',
        },
        {
          label: 'Valor total orçado',
          value: formatCurrency(summary.totalValueCents / 100),
          icon: IconTrendingUp,
          tone: 'sky',
          description:
            summary.activeValueBudgets === 1
              ? 'em 1 orçamento válido'
              : `em ${formatNumber(summary.activeValueBudgets)} orçamentos válidos`,
        },
        {
          label: 'Orçamentos aprovados',
          value: formatNumber(summary.approved),
          icon: IconCheckCircle,
          tone: 'green',
          badge: {
            text: formatPercent(summary.conversionRate),
            direction: 'neutral',
          },
          description: 'de conversão',
        },
        {
          label: 'Orçamentos pendentes',
          value: formatNumber(summary.pending),
          icon: IconClock,
          tone: 'amber',
          badge: {
            text: formatPercent(pendingShare),
            direction: 'neutral',
          },
          description: 'aguardando retorno',
        },
      ]
    : []

  let content

  if (isLoading) {
    content = (
      <section
        className="panel dashboard-state"
        role="status"
        aria-live="polite"
      >
        <span className="dashboard-spinner" aria-hidden="true" />
        <p>Carregando indicadores…</p>
      </section>
    )
  } else if (loadError) {
    content = (
      <section className="panel dashboard-state">
        <span className="dashboard-state-icon is-error">
          <IconAlertTriangle size={24} />
        </span>
        <h2>Não foi possível carregar</h2>
        <p>{loadError}</p>
        <button type="button" className="btn btn-secondary" onClick={retryLoad}>
          Tentar novamente
        </button>
      </section>
    )
  } else if (summary && summary.totalBudgets === 0) {
    content = (
      <>
        <section className="stats-grid" aria-label="Indicadores gerais">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        <section className="panel dashboard-state">
          <span className="dashboard-state-icon">
            <IconFileText size={24} />
          </span>
          <h2>Nenhum orçamento ainda</h2>
          <p>
            Os indicadores, gráficos e orçamentos recentes aparecem aqui assim
            que você criar a primeira proposta.
          </p>
          <Link to="/orcamentos" className="btn btn-primary">
            <IconPlus size={18} />
            Ir para orçamentos
          </Link>
        </section>
      </>
    )
  } else {
    content = (
      <>
        <section className="stats-grid" aria-label="Indicadores gerais">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        <div className="insights-grid">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Orçamentos por mês</h2>
                <p className="panel-subtitle">
                  Volume criado nos últimos seis meses.
                </p>
              </div>
              <span className="panel-chip">Últimos 6 meses</span>
            </div>

            <div
              className="bar-chart"
              role="img"
              aria-label={`Orçamentos por mês: ${monthlyBudgets
                .map((item) => `${item.month}, ${item.value}`)
                .join('; ')}.`}
            >
              {monthlyBudgets.map((item) => (
                <div className="bar-col" key={item.month}>
                  <span className="bar-value">{item.value}</span>
                  <div className="bar-track">
                    <div
                      className={`bar${item.value === 0 ? ' is-empty' : ''}`}
                      style={{
                        height: `${(item.value / maxMonthly) * 100}%`,
                      }}
                      title={`${item.month}: ${item.value} orçamentos`}
                    />
                  </div>
                  <span className="bar-label">{item.month}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Status dos orçamentos</h2>
                <p className="panel-subtitle">
                  Distribuição atual da carteira.
                </p>
              </div>
            </div>

            <div className="status-content">
              <div
                className="donut"
                style={{ background: donutGradient }}
                role="img"
                aria-label={`Distribuição por status: ${statusSummary
                  .map((item) => `${item.label}, ${item.count}`)
                  .join('; ')}.`}
              >
                <div className="donut-center">
                  <strong>{totalStatus}</strong>
                  <span>orçamentos</span>
                </div>
              </div>

              <ul className="legend">
                {statusSummary.map((item) => (
                  <li className="legend-item" key={item.key}>
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="legend-label">{item.label}</span>
                    <span className="legend-value">{item.count}</span>
                    <span className="legend-percent">
                      {formatPercent(
                        totalStatus > 0 ? (item.count / totalStatus) * 100 : 0,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <section className="panel table-panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Orçamentos recentes</h2>
              <p className="panel-subtitle">
                Últimos orçamentos criados e seus status atuais.
              </p>
            </div>
            <Link to="/orcamentos" className="text-link">
              Ver todos
              <IconChevronRight size={16} />
            </Link>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Número</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Data</th>
                  <th scope="col" className="align-right">
                    Valor
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBudgets.map((budget, index) => (
                  <tr key={budget.id}>
                    <td>
                      <span className="budget-code">{budget.code}</span>
                    </td>
                    <td>
                      <div className="client-cell">
                        <span
                          className={`client-avatar tone-${(index % 4) + 1}`}
                          aria-hidden="true"
                        >
                          {getInitials(budget.client)}
                        </span>
                        <span>{budget.client}</span>
                      </div>
                    </td>
                    <td className="muted-cell">
                      {budget.date ? formatDate(budget.date) : '—'}
                    </td>
                    <td className="align-right value-cell">
                      {formatCurrency(budget.amountCents / 100)}
                    </td>
                    <td>
                      <StatusBadge status={budget.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    )
  }

  return (
    <div className="dashboard">
      <header className="page-header">
        <div className="page-heading">
          <p className="page-eyebrow">Dashboard</p>
          <h1>Visão geral</h1>
          <p className="page-description">
            {getTodayLabel()} · Acompanhe os números do seu negócio.
          </p>
        </div>

        <Link to="/orcamentos" className="btn btn-primary">
          <IconPlus size={18} />
          Novo orçamento
        </Link>
      </header>

      {content}
    </div>
  )
}
