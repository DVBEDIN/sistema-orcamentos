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

/**
 * Máscara de preço enquanto o usuário digita.
 *
 * A digitação é interpretada como centavos: "1" → "0,01"; "123456" →
 * "1.234,56". Assim o campo sempre mostra duas casas decimais e o valor
 * nunca perde precisão. Retorna string vazia quando não há dígitos.
 */
export function maskCurrencyInput(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 9) // até R$ 9.999.999,99

  if (!digits) {
    return ''
  }

  return (Number(digits) / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Centavos (inteiro) → texto editável "1.234,56". */
export function formatCentsForInput(cents) {
  if (cents === null || cents === undefined || cents === '') {
    return ''
  }

  return (Number(cents) / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Texto mascarado → centavos inteiros.
 * "1.234,56" → 123456. Texto vazio → 0.
 */
export function parseCurrencyToCents(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits ? Number(digits) : 0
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

/**
 * Formata CPF (11 dígitos) ou CNPJ (14 dígitos).
 * Guardamos apenas os números no banco e formatamos na exibição.
 */
export function formatDocument(value) {
  const digits = String(value ?? '').replace(/\D/g, '')

  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  }

  if (digits.length === 14) {
    return digits.replace(
      /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
      '$1.$2.$3/$4-$5',
    )
  }

  return value ?? ''
}

/**
 * Formata telefone fixo (10 dígitos) ou celular (11 dígitos).
 */
export function formatPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')

  if (digits.length === 11) {
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }

  if (digits.length === 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
  }

  return value ?? ''
}

/**
 * Aplica a máscara de CPF ou CNPJ enquanto o usuário digita.
 * Diferente de formatDocument, aceita valores incompletos.
 */
export function maskDocument(value, personType) {
  const maxDigits = personType === 'PJ' ? 14 : 11
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, maxDigits)

  if (personType === 'PJ') {
    return digits
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
  }

  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/**
 * Aplica a máscara de telefone enquanto o usuário digita.
 */
export function maskPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 11)

  if (digits.length > 10) {
    return digits
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
  }

  return digits
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

/**
 * Converte qualquer data (Date ou texto ISO) para "AAAA-MM-DD" no fuso local.
 * Usado para exibir `created_at` do Supabase sem o dia "pular" por causa do UTC.
 */
export function toLocalIsoDate(value) {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60 * 1000,
  )

  return localDate.toISOString().slice(0, 10)
}

/**
 * Retorna a data local de hoje no formato "AAAA-MM-DD".
 * O ajuste de fuso evita que o dia mude por causa do UTC.
 */
export function getTodayIsoDate() {
  return toLocalIsoDate(new Date())
}

/**
 * Soma dias a uma data "AAAA-MM-DD" e devolve outra no mesmo formato.
 * Constrói a data com ano/mês/dia locais para não depender de UTC.
 */
export function addDaysToIsoDate(isoDate, days) {
  if (!isoDate) {
    return ''
  }

  const [year, month, day] = String(isoDate).split('-').map(Number)

  if (!year || !month || !day) {
    return ''
  }

  const date = new Date(year, month - 1, day)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  date.setDate(date.getDate() + (Number(days) || 0))

  return toLocalIsoDate(date)
}


