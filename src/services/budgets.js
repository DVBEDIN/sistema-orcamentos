import { parseDecimal } from '../lib/budget'
import { toLocalIsoDate } from '../lib/format'
import { supabase } from '../lib/supabase'

/**
 * Camada de serviço de orçamentos.
 *
 * Mesmo padrão de `clients.js` e `products.js`: a interface usa camelCase;
 * o banco usa snake_case. Aqui há uma diferença importante: o cabeçalho e os
 * itens são gravados juntos pela função `save_budget` no Postgres, dentro de
 * uma transação. Assim não existe o risco de atualizar o cabeçalho e falhar
 * no meio dos itens.
 *
 * Dinheiro continua em centavos e quantidade é um número (aceita frações).
 */

const TABLE = 'budgets'

/** Linha de budget_items → item usado pela interface. */
function toItem(row) {
  return {
    id: row.id,
    productId: row.product_id ?? '',
    name: row.name,
    unit: row.unit,
    quantity: Number(row.quantity),
    priceCents: row.price_cents,
    position: row.position,
  }
}

/** Linha de budgets (com ou sem itens embutidos) → orçamento da interface. */
function toBudget(row) {
  const items = (row.budget_items ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map(toItem)

  return {
    id: row.id,
    code: row.code,
    clientId: row.client_id ?? '',
    clientName: row.client_name,
    status: row.status,
    issueDate: row.issue_date,
    validUntil: row.valid_until ?? '',
    notes: row.notes ?? '',
    subtotalCents: Number(row.subtotal_cents),
    discountType: row.discount_type,
    discountPercent: Number(row.discount_percent),
    discountCents: Number(row.discount_cents),
    totalCents: Number(row.total_cents),
    createdAt: toLocalIsoDate(row.created_at),
    items,
  }
}

/**
 * Converte erros técnicos do Postgres em mensagens de tela.
 * 23505 = unique_violation, 23503 = foreign_key_violation,
 * 23514 = check_violation, 42501 = sem permissão,
 * PGRST116 = nenhuma linha retornada por .single(),
 * 22003/22P02 = valor numérico fora do limite / formato inválido.
 */
function toFriendlyError(error) {
  if (error?.code === '23505') {
    return new Error('Já existe um orçamento com este número.')
  }

  if (error?.code === '23503') {
    return new Error(
      'O cliente ou item selecionado não existe mais. Atualize a página e tente novamente.',
    )
  }

  if (error?.code === '23514') {
    return new Error(
      'Algum campo não atende às regras de validação. Revise os dados e tente novamente.',
    )
  }

  if (error?.code === '42501') {
    return new Error(
      'Sem permissão para esta operação. Sua sessão pode ter expirado; entre novamente.',
    )
  }

  if (error?.code === 'PGRST116') {
    return new Error('Orçamento não encontrado ou sem permissão para alterar.')
  }

  if (error?.code === '22003') {
    return new Error('Um valor numérico está fora do limite permitido.')
  }

  if (error?.code === '22P02') {
    return new Error('Algum dado foi enviado em formato inválido.')
  }

  return new Error(
    error?.message || 'Não foi possível acessar o banco de dados.',
  )
}

/** Lista os orçamentos da conta, sem os itens (a lista não precisa deles). */
export async function listBudgets() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw toFriendlyError(error)
  }

  return data.map(toBudget)
}

/** Carrega um orçamento completo, com os itens na ordem gravada. */
export async function getBudget(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*, budget_items(*)')
    .eq('id', id)
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toBudget(data)
}

/** Itens da interface → formato esperado pela função save_budget (jsonb). */
function toItemsPayload(items) {
  return items.map((item) => ({
    product_id: item.productId || null,
    name: item.name.trim(),
    unit: item.unit.trim(),
    quantity: parseDecimal(item.quantity),
    price_cents: Math.round(parseDecimal(item.priceCents)),
  }))
}

/**
 * Chama a função transacional do banco e devolve o orçamento já recarregado.
 * `id` nulo cria um novo; com id, atualiza o existente.
 */
async function saveBudgetRecord(id, data) {
  const { data: savedId, error } = await supabase.rpc('save_budget', {
    p_budget_id: id ?? null,
    p_client_id: data.clientId || null,
    p_status: data.status,
    p_issue_date: data.issueDate,
    p_valid_until: data.validUntil || null,
    p_notes: data.notes?.trim() || null,
    p_discount_type: data.discountType,
    p_discount_percent: parseDecimal(data.discountPercent),
    p_discount_cents: Math.round(parseDecimal(data.discountCents)),
    p_items: toItemsPayload(data.items),
  })

  if (error) {
    throw toFriendlyError(error)
  }

  return getBudget(savedId)
}

export function createBudget(data) {
  return saveBudgetRecord(null, data)
}

export function updateBudget(id, data) {
  return saveBudgetRecord(id, data)
}

/**
 * Atualização parcial usada pelos botões de aprovar/recusar da lista.
 * Não reenvia os itens nem recalcula totais.
 */
export async function setBudgetStatus(id, status) {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toBudget(data)
}

export async function deleteBudget(id) {
  // .select('id') permite detectar quando nada foi apagado (RLS ou id inválido).
  // Os itens saem junto por causa do ON DELETE CASCADE.
  const { data, error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', id)
    .select('id')

  if (error) {
    throw toFriendlyError(error)
  }

  if (!data || data.length === 0) {
    throw new Error('Orçamento não encontrado ou sem permissão para excluir.')
  }
}
