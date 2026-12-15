import { listBudgets } from './budgets'

/**
 * Camada de dados do dashboard.
 *
 * Por enquanto a agregação acontece no navegador: `listBudgets()` já traz os
 * orçamentos da conta (com RLS) e aqui calculamos indicadores, série mensal,
 * distribuição por status e recentes. Se o volume crescer, basta trocar a
 * implementação desta função por uma RPC no Postgres sem mexer na tela.
 *
 * Dinheiro continua em centavos até a formatação na interface.
 */

const MONTHS_IN_SERIES = 6
const RECENT_LIMIT = 5

const MONTH_LABELS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
]

const STATUS_TEMPLATE = [
  { key: 'approved', label: 'Aprovados', color: '#10b981' },
  { key: 'pending', label: 'Pendentes', color: '#f59e0b' },
  { key: 'rejected', label: 'Recusados', color: '#ef4444' },
]

/**
 * Série dos últimos seis meses (incluindo o atual), contando orçamentos pela
 * data de criação no fuso local. Meses sem orçamento aparecem com zero para
 * manter o gráfico alinhado.
 */
function buildMonthlySeries(budgets, referenceDate) {
  const year = referenceDate.getFullYear()
  const month = referenceDate.getMonth()

  const series = []

  for (let offset = MONTHS_IN_SERIES - 1; offset >= 0; offset -= 1) {
    const date = new Date(year, month - offset, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

    series.push({
      key,
      month: MONTH_LABELS[date.getMonth()],
      value: 0,
    })
  }

  const byKey = new Map(series.map((item) => [item.key, item]))

  for (const budget of budgets) {
    // createdAt chega como "AAAA-MM-DD"; a chave do mês é "AAAA-MM".
    const key = String(budget.createdAt ?? '').slice(0, 7)
    const entry = byKey.get(key)

    if (entry) {
      entry.value += 1
    }
  }

  return series
}

/** Busca os orçamentos e monta todos os dados exibidos no dashboard. */
export async function getDashboardData() {
  const budgets = await listBudgets()
  const now = new Date()
  const monthlySeries = buildMonthlySeries(budgets, now)

  const statusCounts = { approved: 0, pending: 0, rejected: 0 }
  let totalValueCents = 0

  for (const budget of budgets) {
    if (Object.hasOwn(statusCounts, budget.status)) {
      statusCounts[budget.status] += 1
    }

    // O indicador de valor total considera apenas propostas válidas:
    // aprovadas e pendentes. Recusados ficam de fora.
    if (budget.status !== 'rejected') {
      totalValueCents += budget.totalCents
    }
  }

  const totalBudgets = budgets.length
  const approved = statusCounts.approved
  const pending = statusCounts.pending

  return {
    summary: {
      totalBudgets,
      totalValueCents,
      activeValueBudgets: approved + pending,
      approved,
      pending,
      rejected: statusCounts.rejected,
      conversionRate: totalBudgets > 0 ? (approved / totalBudgets) * 100 : 0,
      createdThisMonth: monthlySeries[monthlySeries.length - 1]?.value ?? 0,
    },
    monthlyBudgets: monthlySeries.map(({ month, value }) => ({ month, value })),
    statusSummary: STATUS_TEMPLATE.map((item) => ({
      ...item,
      count: statusCounts[item.key],
    })),
    recentBudgets: budgets.slice(0, RECENT_LIMIT).map((budget) => ({
      id: budget.id,
      code: budget.code,
      client: budget.clientName,
      date: budget.createdAt,
      amountCents: budget.totalCents,
      status: budget.status,
    })),
  }
}
