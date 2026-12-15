-- ============================================================================
-- Verificação das configurações da empresa
--
-- Rode cada consulta separadamente no SQL Editor (o editor mostra apenas o
-- resultado da última instrução).
--
-- IMPORTANTE: rode antes a migração
--   20261214140000_create_company_settings.sql
-- ============================================================================

-- 1) RLS está ligada? Esperado: rls_enabled = true.
select c.relname as tabela, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname = 'company_settings';

-- 2) Políticas criadas. Esperado: select, insert e update para "authenticated".
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'company_settings'
order by policyname;

-- 3) Privilégios. Esperado: apenas "authenticated" com select, insert e update;
--    "anon" não deve aparecer.
select table_name, grantee,
       string_agg(privilege_type, ', ' order by privilege_type) as privilegios
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'company_settings'
  and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by grantee;

-- 4) Chave primária. Esperado: user_id como única coluna da chave.
select a.attname as coluna, i.indisprimary as chave_primaria
from pg_index i
join pg_attribute a
  on a.attrelid = i.indrelid
 and a.attnum = any (i.indkey)
where i.indrelid = to_regclass('public.company_settings')
  and i.indisprimary;

-- 5) Constraints. Esperado: tamanhos, formatos de documento/telefone/UF/CEP,
--    logo (tamanho e data URL) e faixa da validade padrão.
select conname, pg_get_constraintdef(oid) as definicao
from pg_constraint
where conrelid = to_regclass('public.company_settings')
order by conname;

-- 6) Trigger de updated_at. Esperado: company_settings_set_updated_at em UPDATE.
select event_object_table as tabela, trigger_name, event_manipulation, action_timing
from information_schema.triggers
where trigger_schema = 'public'
  and event_object_table = 'company_settings'
order by trigger_name;

-- 7) Linhas existentes (descomente depois de salvar o formulário).
--    Esperado: uma linha por conta que abriu Configurações.
-- select user_id, company_name, city, state, default_validity_days,
--        char_length(logo_data_url) as logo_chars
-- from public.company_settings
-- order by created_at;
