import { createClient } from '@supabase/supabase-js'

/**
 * Cliente único do Supabase para o front-end.
 *
 * As variáveis precisam começar com VITE_ para o Vite expô-las ao código do
 * navegador. A "publishable key" é pública por definição: quem protege os
 * dados é a RLS configurada no banco. NUNCA use a "secret key" no front-end.
 *
 * Arquivo de configuração local: `.env.local` (ignorado pelo Git).
 * Modelo para novos ambientes: `.env.example`.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY em .env.local.',
  )
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey)
