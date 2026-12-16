-- ============================================================================
-- Verificação das permissões das funções do schema public
--
-- Rode cada consulta separadamente no SQL Editor (o editor mostra apenas o
-- resultado da última instrução).
--
-- IMPORTANTE: rode antes a migração
--   20261215120000_harden_function_permissions.sql
--
-- Esperado:
--   save_budget        → anon: false | authenticated: true
--   set_budget_code    → anon: false | authenticated: false
--   set_updated_at     → anon: false | authenticated: false
--   rls_auto_enable    → anon: false | authenticated: false
-- ============================================================================

-- 1) Quem pode executar cada função do schema public.
select p.proname as funcao,
       pg_get_function_identity_arguments(p.oid) as argumentos,
       p.prosecdef as security_definer,
       has_function_privilege('anon', p.oid, 'execute') as anon_pode_executar,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated_pode_executar
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prokind = 'f'
order by p.proname;

-- 2) Privilégios explícitos concedidos a anon/authenticated/PUBLIC.
--    Esperado: apenas o EXECUTE de save_budget para authenticated.
select p.proname as funcao,
       pg_get_function_identity_arguments(p.oid) as argumentos,
       acl.grantee::regrole as papel,
       acl.privilege_type as privilegio
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) as acl
where n.nspname = 'public'
  and p.prokind = 'f'
  and acl.grantee in (0, 'anon'::regrole, 'authenticated'::regrole)
order by p.proname, privilegio;

-- 3) Gatilhos continuam instalados.
--    Esperado: budgets_set_code, budgets_set_updated_at, etc.
select event_object_table as tabela, trigger_name, event_manipulation, action_timing
from information_schema.triggers
where trigger_schema = 'public'
order by event_object_table, trigger_name;

-- 4) Teste real do fluxo de orçamento (rode logado no app, não aqui):
--    crie um orçamento em /orcamentos e confira se o código ORC-AAAA-0001
--    foi gerado. Depois edite o orçamento e veja se updated_at mudou.
