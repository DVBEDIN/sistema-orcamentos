-- ============================================================================
-- Verificação das tabelas de orçamentos
--
-- Rode cada consulta separadamente no SQL Editor (o editor mostra apenas o
-- resultado da última instrução).
--
-- IMPORTANTE: rode antes as migrações:
--   20261214120000_create_budgets.sql
--   20261214130000_save_budget_function.sql
-- ============================================================================

-- 1) RLS está ligada? Esperado: as três tabelas com rls_enabled = true.
select c.relname as tabela, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('budgets', 'budget_items', 'budget_counters')
order by c.relname;

-- 2) Políticas criadas. Esperado: 4 em budgets, 4 em budget_items e nenhuma
--    em budget_counters (tabela interna).
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('budgets', 'budget_items', 'budget_counters')
order by tablename, policyname;

-- 3) Privilégios. Esperado: budgets e budget_items só para "authenticated";
--    budget_counters não deve aparecer para anon nem para authenticated.
select table_name, grantee,
       string_agg(privilege_type, ', ' order by privilege_type) as privilegios
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('budgets', 'budget_items', 'budget_counters')
  and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, grantee;

-- 4) Constraints. Esperado: código único por conta, status, desconto, totais,
--    data de validade, nomes e quantidades.
select conrelid::regclass as tabela, conname,
       pg_get_constraintdef(oid) as definicao
from pg_constraint
where conrelid in (
    to_regclass('public.budgets'),
    to_regclass('public.budget_items'),
    to_regclass('public.budget_counters')
  )
order by tabela, conname;

-- 5) Índices. Esperado: ordenação por criação, filtro por status, itens por
--    orçamento e chave única do código.
select tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in ('budgets', 'budget_items', 'budget_counters')
order by tablename, indexname;

-- 6) Triggers. Esperado: budgets_set_code (INSERT) e budgets_set_updated_at
--    (UPDATE).
select event_object_table as tabela, trigger_name, event_manipulation, action_timing
from information_schema.triggers
where trigger_schema = 'public'
  and event_object_table in ('budgets', 'budget_items')
order by event_object_table, trigger_name;

-- 7) Funções de trigger. Esperado: set_budget_code e set_updated_at.
select p.proname as funcao,
       p.prosecdef as security_definer,
       pg_get_functiondef(p.oid) as definicao
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('set_budget_code', 'set_updated_at')
order by p.proname;

-- 8) Contadores existentes (descomente depois de rodar a migração).
--    Esperado: vazio antes do primeiro orçamento.
-- select * from public.budget_counters order by user_id;

-- 9) Função transacional. Esperado: save_budget existe e é SECURITY INVOKER
--    (security_definer = false), pois a RLS deve valer para quem chama.
select p.proname as funcao, p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'save_budget';

-- 10) Permissões da função. Esperado: "authenticated" com EXECUTE;
--     "anon" e "public" não devem aparecer.
select grantee, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name = 'save_budget'
order by grantee;
