import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import {
  IconCheckCircle,
  IconChevronRight,
  IconClock,
  IconFileText,
  IconPlus,
  IconTrendingUp,
} from '../components/Icons'
import {
  monthlyBudgets,
  recentBudgets,
  statusSummary,
  summary,
} from '../data/dashboard'
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  getInitials,
} from '../lib/format'
import './Dashboard.css'

/**
 * Monta o gradiente circular do gráfico de rosca.
 * Cada status ocupa uma fatia proporcional ao seu total.
 */
function buildDonutGradient(items, total) {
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
  const totalStatus = statusSummary.reduce((total, item) => total + item.count, 0)
  const maxMonthly = Math.max(...monthlyBudgets.map((item) => item.value))
  const donutGradient = buildDonutGradient(statusSummary, totalStatus)
  const pendingShare = (summary.pending / summary.totalBudgets) * 100

  const stats = [
    {
      label: 'Orçamentos no total',
      value: formatNumber(summary.totalBudgets),
      icon: IconFileText,
      tone: 'indigo',
      badge: { text: '+12', direction: 'up' },
      description: 'criados este mês',
    },
    {
      label: 'Valor total orçado',
      value: formatCurrency(summary.totalValue),
      icon: IconTrendingUp,
      tone: 'sky',
      badge: { text: '+8,4%', direction: 'up' },
      description: 'vs. mês anterior',
    },
    {
      label: 'Orçamentos aprovados',
      value: formatNumber(summary.approved),
      icon: IconCheckCircle,
      tone: 'green',
      badge: { text: formatPercent(summary.conversionRate), direction: 'up' },
      description: 'de conversão',
    },
    {
      label: 'Orçamentos pendentes',
      value: formatNumber(summary.pending),
      icon: IconClock,
      tone: 'amber',
      badge: { text: formatPercent(pendingShare), direction: 'neutral' },
      description: 'aguardando retorno',
    },
  ]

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

      <section className="stats-grid" aria-label="Indicadores do mês">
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
                    className="bar"
                    style={{ height: `${(item.value / maxMonthly) * 100}%` }}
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
                    {formatPercent((item.count / totalStatus) * 100)}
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
                <tr key={budget.code}>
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
                  <td className="muted-cell">{formatDate(budget.date)}</td>
                  <td className="align-right value-cell">
                    {formatCurrency(budget.amount)}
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
    </div>
  )
}
