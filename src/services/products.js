import { toLocalIsoDate } from '../lib/format'
import { supabase } from '../lib/supabase'

/**
 * Camada de serviço de produtos e serviços.
 *
 * Mesmo padrão de `clients.js`: a interface usa camelCase e strings vazias;
 * o banco usa snake_case e NULL. O preço trafega como inteiro em centavos.
 */

const TABLE = 'products'

/** Linha do banco → objeto usado pela interface. */
function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    description: row.description ?? '',
    category: row.category ?? '',
    unit: row.unit,
    priceCents: row.price_cents,
    isActive: row.is_active,
    createdAt: toLocalIsoDate(row.created_at),
  }
}

/** Campo opcional vazio vira NULL no banco. */
function emptyToNull(value) {
  const trimmed = String(value ?? '').trim()
  return trimmed === '' ? null : trimmed
}

/** Objeto da interface → colunas da tabela. */
function toRow(data) {
  return {
    name: data.name.trim(),
    kind: data.kind,
    description: emptyToNull(data.description),
    category: emptyToNull(data.category),
    unit: data.unit.trim(),
    price_cents: data.priceCents,
    is_active: data.isActive,
  }
}

/**
 * Converte erros técnicos do Postgres em mensagens de tela.
 * 23505 = unique_violation, 23514 = check_violation, 42501 = sem permissão,
 * PGRST116 = nenhuma linha retornada por .single() (RLS ou id inexistente).
 */
function toFriendlyError(error) {
  if (error?.code === '23505') {
    return new Error('Já existe um produto ou serviço com este nome.')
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
    return new Error('Item não encontrado ou sem permissão para alterar.')
  }

  return new Error(
    error?.message || 'Não foi possível acessar o banco de dados.',
  )
}

export async function listProducts() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw toFriendlyError(error)
  }

  return data.map(toProduct)
}

export async function createProduct(data) {
  const { data: row, error } = await supabase
    .from(TABLE)
    .insert(toRow(data))
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toProduct(row)
}

export async function updateProduct(id, data) {
  const { data: row, error } = await supabase
    .from(TABLE)
    .update(toRow(data))
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toProduct(row)
}

/**
 * Atualização parcial usada pelo botão de ativar/desativar da lista.
 * Não reenvia o formulário inteiro; muda apenas a situação.
 */
export async function setProductActive(id, isActive) {
  const { data: row, error } = await supabase
    .from(TABLE)
    .update({ is_active: isActive })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toProduct(row)
}

export async function deleteProduct(id) {
  // .select('id') permite detectar quando nada foi apagado (RLS ou id inválido).
  const { data, error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', id)
    .select('id')

  if (error) {
    throw toFriendlyError(error)
  }

  if (!data || data.length === 0) {
    throw new Error('Item não encontrado ou sem permissão para excluir.')
  }
}
