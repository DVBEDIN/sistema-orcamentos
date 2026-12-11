-- ============================================================================
-- Verificação da tabela products
--
-- Rode cada consulta separadamente no SQL Editor (o editor mostra apenas o
-- resultado da última instrução).
-- ============================================================================

-- 1) RLS está ligada? Esperado: rls_enabled = true
select c.relname as tabela, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname = 'products';

-- 2) Políticas criadas. Esperado: 4 linhas (SELECT, INSERT, UPDATE, DELETE)
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'products'
order by policyname;

-- 3) Privilégios. Esperado: só "authenticated"; "anon" não deve aparecer.
select grantee, string_agg(privilege_type, ', ' order by privilege_type) as privilegios
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'products'
  and grantee in ('anon', 'authenticated')
group by grantee
order by grantee;

-- 4) Constraints. Esperado: regras de nome, tipo, descrição, categoria,
--    unidade e faixa de preço.
select conname, pg_get_constraintdef(oid) as definicao
from pg_constraint
where conrelid = 'public.products'::regclass
order by conname;

-- 5) Índices. Esperado: chave primária, nome único por conta (lower(btrim(name))),
--    ordenação por criação e filtro por situação.
select indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename = 'products'
order by indexname;
