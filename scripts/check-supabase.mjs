/**
 * Verificação rápida de conexão com o Supabase.
 *
 * Uso: npm.cmd run check:supabase
 *
 * Lê as variáveis de .env.local sem expor a chave na saída: apenas informa se
 * o projeto respondeu ao endpoint de saúde da autenticação.
 */
const url = process.env.VITE_SUPABASE_URL
const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  console.error(
    'Falha: VITE_SUPABASE_URL e/ou VITE_SUPABASE_PUBLISHABLE_KEY ausentes em .env.local.',
  )
  process.exit(1)
}

if (url.includes('seu-projeto') || publishableKey.includes('sua-chave')) {
  console.error('Falha: .env.local ainda está com os valores de exemplo.')
  process.exit(1)
}

const healthUrl = `${url.replace(/\/+$/, '')}/auth/v1/health`

try {
  const response = await fetch(healthUrl, {
    headers: { apikey: publishableKey },
  })

  if (!response.ok) {
    console.error(`Falha: o projeto respondeu HTTP ${response.status}.`)
    process.exit(1)
  }

  const body = await response.json()

  console.log(`OK: projeto Supabase acessível em ${url}`)
  console.log(`Resposta de saúde: ${JSON.stringify(body)}`)
} catch (error) {
  console.error(`Falha de rede ao acessar ${healthUrl}.`)
  console.error(error.message)
  process.exit(1)
}
