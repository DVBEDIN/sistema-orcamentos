/**
 * Cálculos de orçamento.
 *
 * A mesma regra existe no banco, na função `save_budget`. Aqui ela serve para
 * atualizar os totais em tempo real enquanto o usuário digita. O valor que
 * fica gravado é sempre o recalculado pelo Postgres, que é a fonte da verdade.
 */

/**
 * Converte texto digitado em número, aceitando vírgula ou ponto decimal.
 * "1,5" → 1.5; "10" → 10; texto vazio ou inválido → 0.
 */
export function parseDecimal(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0
  }

  let text = String(value ?? '').trim()

  if (!text) {
    return 0
  }

  // Formato brasileiro com vírgula: "1.234,5" → "1234.5".
  if (text.includes(',')) {
    text = text.replace(/\./g, '').replace(',', '.')
  }

  const number = Number(text)

  return Number.isFinite(number) ? number : 0
}

/** Total de uma linha: quantidade × preço unitário, arredondado para centavos. */
export function calculateItemTotalCents(quantity, priceCents) {
  return Math.round(parseDecimal(quantity) * parseDecimal(priceCents))
}

/**
 * Calcula subtotal, desconto aplicado e total.
 *
 * - `discountType === 'percent'`: usa `discountPercent` (0 a 100).
 * - qualquer outro valor: usa `discountCents` como valor fixo em centavos.
 *
 * O desconto nunca passa do subtotal, para o total não ficar negativo.
 */
export function calculateBudgetTotals(
  items,
  discountType,
  discountPercent,
  discountCents,
) {
  const subtotalCents = items.reduce(
    (total, item) =>
      total + calculateItemTotalCents(item.quantity, item.priceCents),
    0,
  )

  let appliedDiscountCents

  if (discountType === 'percent') {
    const percent = Math.min(Math.max(parseDecimal(discountPercent), 0), 100)
    appliedDiscountCents = Math.round((subtotalCents * percent) / 100)
  } else {
    appliedDiscountCents = Math.max(parseDecimal(discountCents), 0)
  }

  appliedDiscountCents = Math.min(appliedDiscountCents, subtotalCents)

  return {
    subtotalCents,
    discountCents: appliedDiscountCents,
    totalCents: subtotalCents - appliedDiscountCents,
  }
}
