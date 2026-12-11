import { toLocalIsoDate } from '../lib/format'
import { supabase } from '../lib/supabase'

/**
 * Camada de serviço de clientes.
 *
 * Toda conversa com o Supabase fica aqui. As páginas trabalham apenas com o
 * formato "de aplicação" (camelCase, strings vazias em vez de null), e este
 * módulo traduz para o formato do banco (snake_case, null).
 *
 * Vantagem: trocar a origem dos dados (memória → banco → API própria) não
 * obriga a mexer na interface.
 */

const TABLE = 'clients'

/** Linha do banco → objeto usado pela interface. */
function toClient(row) {
  return {
    id: row.id,
    name: row.name,
    personType: row.person_type,
    document: row.document ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    city: row.city ?? '',
    state: row.state ?? '',
    createdAt: toLocalIsoDate(row.created_at),
  }
}

/** Campo opcional vazio vira NULL no banco (mantém o índice único parcial). */
function emptyToNull(value) {
  const trimmed = String(value ?? '').trim()
  return trimmed === '' ? null : trimmed
}

/** Objeto da interface → colunas da tabela. */
function toRow(data) {
  return {
    name: data.name.trim(),
    person_type: data.personType,
    document: emptyToNull(data.document),
    email: emptyToNull(data.email),
    phone: emptyToNull(data.phone),
    city: emptyToNull(data.city),
    state: emptyToNull(data.state),
  }
}

/**
 * Converte erros técnicos do Postgres em mensagens que fazem sentido na tela.
 * Os códigos são os "SQLSTATE": 23505 = unique_violation, 23514 = check_violation,
 * 42501 = insufficient_privilege.
 */
function toFriendlyError(error) {
  if (error?.code === '23505') {
    return new Error('Já existe um cliente com este documento.')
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

  return new Error(
    error?.message || 'Não foi possível acessar o banco de dados.',
  )
}

export async function listClients() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw toFriendlyError(error)
  }

  return data.map(toClient)
}

export async function createClient(data) {
  const { data: row, error } = await supabase
    .from(TABLE)
    .insert(toRow(data))
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toClient(row)
}

export async function updateClient(id, data) {
  const { data: row, error } = await supabase
    .from(TABLE)
    .update(toRow(data))
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toClient(row)
}

export async function deleteClient(id) {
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
    throw new Error('Cliente não encontrado ou sem permissão para excluir.')
  }
}
