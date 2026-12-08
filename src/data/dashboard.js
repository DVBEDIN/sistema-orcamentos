/**
 * Dados de demonstração do dashboard.
 *
 * Nesta etapa ainda não existe banco de dados: estes números simulam o que
 * virá do Supabase. Quando conectarmos o banco, apenas substituiremos estes
 * arrays por consultas reais, mantendo os mesmos componentes de tela.
 */

export const summary = {
  totalBudgets: 96,
  totalValue: 84320,
  approved: 42,
  pending: 23,
  conversionRate: 43.8,
}

export const monthlyBudgets = [
  { month: 'Jul', value: 14 },
  { month: 'Ago', value: 18 },
  { month: 'Set', value: 16 },
  { month: 'Out', value: 22 },
  { month: 'Nov', value: 19 },
  { month: 'Dez', value: 26 },
]

export const statusSummary = [
  { key: 'aprovado', label: 'Aprovados', count: 42, color: '#10b981' },
  { key: 'pendente', label: 'Pendentes', count: 23, color: '#f59e0b' },
  { key: 'recusado', label: 'Recusados', count: 31, color: '#ef4444' },
]

export const recentBudgets = [
  {
    code: 'ORC-2026-012',
    client: 'Padaria Pão & Cia',
    date: '2026-12-05',
    amount: 4850,
    status: 'aprovado',
  },
  {
    code: 'ORC-2026-011',
    client: 'Metalúrgica Silva',
    date: '2026-12-04',
    amount: 12300,
    status: 'pendente',
  },
  {
    code: 'ORC-2026-010',
    client: 'Studio Nova Design',
    date: '2026-12-02',
    amount: 2180,
    status: 'aprovado',
  },
  {
    code: 'ORC-2026-009',
    client: 'Mercado Bom Preço',
    date: '2026-11-28',
    amount: 7640,
    status: 'recusado',
  },
  {
    code: 'ORC-2026-008',
    client: 'Clínica Vida Saudável',
    date: '2026-11-27',
    amount: 9950,
    status: 'pendente',
  },
]
