/**
 * Funções de formatação.
 *
 * Mantemos os dados "crus" (números e datas ISO) e formatamos apenas na hora
 * de exibir. Assim, no futuro, os mesmos dados poderão ser usados em cálculos
 * ou enviados ao Supabase sem precisar converter texto de volta para número.
 */

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const numberFormatter = new Intl.NumberFormat('pt-BR')

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatCurrency(value) {
  return currencyFormatter.format(value)
}

export function formatNumber(value) {
  return numberFormatter.format(value)
}

/**
 * Recebe uma data no formato "2026-12-05" e devolve "05/12/2026".
 * O horário fixo ao meio-dia evita que o fuso horário altere o dia.
 */
export function formatDate(isoDate) {
  return dateFormatter.format(new Date(`${isoDate}T12:00:00`))
}

/**
 * Recebe um percentual já calculado (ex.: 43.75) e devolve "43,8%".
 */
export function formatPercent(value) {
  return percentFormatter.format(value / 100)
}

/**
 * Gera as iniciais de um nome: "Padaria Pão & Cia" -> "PC".
 */
export function getInitials(name) {
  const words = name
    .replace(/&/g, '')
    .split(' ')
    .map((word) => word.trim())
    .filter(Boolean)

  if (words.length === 0) {
    return '?'
  }

  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ''

  return `${first}${last}`.toUpperCase()
}
