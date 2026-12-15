import { supabase } from '../lib/supabase'

/**
 * Camada de serviço das configurações da empresa.
 *
 * Há uma linha por conta. A interface usa camelCase; o banco usa snake_case.
 * Como não existe lista, `getCompanySettings` devolve `null` quando a conta
 * ainda não salvou nada — e a tela começa com o formulário vazio.
 */

const TABLE = 'company_settings'

/** Linha do banco → objeto da interface. */
function toSettings(row) {
  if (!row) {
    return null
  }

  return {
    companyName: row.company_name ?? '',
    document: row.document ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    website: row.website ?? '',
    zipCode: row.zip_code ?? '',
    addressLine: row.address_line ?? '',
    addressNumber: row.address_number ?? '',
    addressComplement: row.address_complement ?? '',
    district: row.district ?? '',
    city: row.city ?? '',
    state: row.state ?? '',
    logoDataUrl: row.logo_data_url ?? '',
    defaultValidityDays: Number(row.default_validity_days ?? 0),
    defaultNotes: row.default_notes ?? '',
  }
}

/** Texto opcional: tira espaços e devolve `null` quando fica vazio. */
function optionalText(value) {
  const text = String(value ?? '').trim()
  return text || null
}

/** Remove máscara: "12.345.678/0001-90" → "12345678000190". */
function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '')
}

/** Objeto da interface → linha do banco. */
function toRow(data) {
  return {
    company_name: String(data.companyName ?? '').trim(),
    document: optionalText(onlyDigits(data.document)),
    email: optionalText(data.email),
    phone: optionalText(onlyDigits(data.phone)),
    website: optionalText(data.website),
    zip_code: optionalText(onlyDigits(data.zipCode)),
    address_line: optionalText(data.addressLine),
    address_number: optionalText(data.addressNumber),
    address_complement: optionalText(data.addressComplement),
    district: optionalText(data.district),
    city: optionalText(data.city),
    state: optionalText(data.state),
    logo_data_url: optionalText(data.logoDataUrl),
    default_validity_days: Number(data.defaultValidityDays) || 0,
    default_notes: optionalText(data.defaultNotes),
  }
}

/**
 * Converte erros técnicos do Postgres em mensagens de tela.
 * 23505 = unique_violation, 23514 = check_violation,
 * 42501 = sem permissão, 22001 = texto maior que a coluna.
 */
function toFriendlyError(error) {
  if (error?.code === '23514') {
    return new Error(
      'Algum campo não atende às regras de validação. Revise os dados e tente novamente.',
    )
  }

  if (error?.code === '42501') {
    return new Error(
      'Sem permissão para salvar as configurações. Sua sessão pode ter expirado; entre novamente.',
    )
  }

  if (error?.code === '22001') {
    return new Error('Um dos textos é maior do que o limite permitido.')
  }

  return new Error(
    error?.message || 'Não foi possível acessar as configurações no banco.',
  )
}

/** Carrega a configuração da conta logada, ou `null` se ainda não existir. */
export async function getCompanySettings() {
  const { data, error } = await supabase.from(TABLE).select('*').maybeSingle()

  if (error) {
    throw toFriendlyError(error)
  }

  return toSettings(data)
}

/**
 * Cria ou atualiza a configuração da conta em uma única chamada.
 *
 * `upsert` com `onConflict: 'user_id'` faz INSERT quando não existe e UPDATE
 * quando já existe. O `user_id` não vai no payload: o banco preenche com
 * `auth.uid()`, e a política de RLS confere o valor.
 */
export async function saveCompanySettings(data) {
  const row = toRow(data)

  if (row.company_name.length < 2) {
    throw new Error('Informe o nome da empresa.')
  }

  if (row.logo_data_url && row.logo_data_url.length > 400000) {
    throw new Error(
      'O logotipo é grande demais. Escolha uma imagem menor ou mais simples.',
    )
  }

  const { data: saved, error } = await supabase
    .from(TABLE)
    .upsert(row, { onConflict: 'user_id' })
    .select()
    .single()

  if (error) {
    throw toFriendlyError(error)
  }

  return toSettings(saved)
}
