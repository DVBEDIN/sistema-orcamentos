-- ============================================================================
-- OrçaPro — endurece as permissões das funções do schema public
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- Rode depois de todas as migrações anteriores.
--
-- Por que este script existe:
--   No PostgreSQL, toda função nova recebe EXECUTE para o papel PUBLIC por
--   padrão. No Supabase, o schema public é exposto pela API (PostgREST), então
--   uma função SECURITY DEFINER sem restrição pode ser chamada por qualquer
--   visitante, mesmo sem login.
--
--   O Security Advisor aponta isso como "Public Can Execute SECURITY DEFINER
--   Function". As funções de gatilho (trigger) do projeto não precisam ser
--   chamadas pela API: elas rodam sozinhas quando um insert/update acontece.
--   O PostgreSQL não verifica o privilégio EXECUTE no momento em que o gatilho
--   dispara, apenas na criação do gatilho. Portanto, revogar o acesso é seguro
--   e não quebra o cadastro de clientes, produtos, orçamentos nem configurações.
--
--   A única função que deve continuar acessível pela API é save_budget, e
--   somente para usuários autenticados.
--
-- O script é seguro para rodar mais de uma vez.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Funções de gatilho
--
-- set_budget_code   → gera o código ORC-AAAA-0001 (SECURITY DEFINER)
-- set_updated_at    → preenche updated_at automaticamente
--
-- Nenhuma das duas deve ser chamada pela API.
-- ----------------------------------------------------------------------------

revoke all on function public.set_budget_code() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- Função de gatilho de evento criada pelo próprio Supabase
--
-- rls_auto_enable() liga RLS automaticamente em tabelas novas do schema public.
-- Ela é SECURITY DEFINER e também aparece no Security Advisor. Não é usada pela
-- aplicação; só é executada pelo evento de criação de tabela.
--
-- O bloco abaixo só executa o REVOKE se a função existir, para o script
-- funcionar em projetos onde o evento não foi criado.
-- ----------------------------------------------------------------------------

do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- Função transacional de orçamentos
--
-- save_budget é chamada pelo app via RPC, então precisa continuar disponível
-- para usuários logados. Reforçamos: PUBLIC e anon não podem executar.
-- ----------------------------------------------------------------------------

revoke all on function public.save_budget(
  uuid, uuid, text, date, date, text, text, numeric, bigint, jsonb
) from public, anon;

grant execute on function public.save_budget(
  uuid, uuid, text, date, date, text, text, numeric, bigint, jsonb
) to authenticated;
