-- ============================================================================
-- OrçaPro — tabela de clientes
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- O script é seguro para rodar mais de uma vez (usa IF NOT EXISTS e recria as
-- políticas). Ele NÃO insere dados: a lista começa vazia e o app mostra o
-- estado vazio com o botão "Novo cliente".
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabela
-- ----------------------------------------------------------------------------

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),

  -- Dono do registro. O default preenche sozinho com o usuário logado,
  -- então o front-end nunca precisa (nem deve) enviar este campo.
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,

  name text not null,
  person_type text not null default 'PF',
  document text,
  email text,
  phone text,
  city text,
  state text,

  -- created_at com hora serve para ordenar "mais recentes primeiro";
  -- updated_at é mantido pelo trigger abaixo.
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- As regras abaixo espelham a validação da interface. Validação no
  -- navegador melhora a experiência; a do banco garante a integridade.
  constraint clients_name_length
    check (char_length(btrim(name)) between 3 and 100),
  constraint clients_person_type
    check (person_type in ('PF', 'PJ')),
  constraint clients_document_format
    check (
      document is null
      or (
        document ~ '^[0-9]+$'
        and (
          (person_type = 'PF' and char_length(document) = 11)
          or (person_type = 'PJ' and char_length(document) = 14)
        )
      )
    ),
  constraint clients_email_format
    check (
      email is null
      or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  constraint clients_phone_format
    check (phone is null or phone ~ '^[0-9]{10,11}$'),
  constraint clients_city_length
    check (city is null or char_length(city) <= 80),
  constraint clients_state_format
    check (state is null or state ~ '^[A-Z]{2}$')
);

comment on table public.clients is
  'Clientes cadastrados por cada usuário do OrçaPro.';

-- ----------------------------------------------------------------------------
-- Índices
-- ----------------------------------------------------------------------------

-- Um documento não pode repetir dentro da mesma conta. Documento é opcional,
-- então o índice único é parcial (ignora registros sem documento).
create unique index if not exists clients_user_document_key
  on public.clients (user_id, document)
  where document is not null;

-- Ordenação da listagem: clientes mais recentes primeiro.
create index if not exists clients_user_created_idx
  on public.clients (user_id, created_at desc);

-- Busca por nome dentro da conta.
create index if not exists clients_user_name_idx
  on public.clients (user_id, name);

-- ----------------------------------------------------------------------------
-- updated_at automático
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists clients_set_updated_at on public.clients;

create trigger clients_set_updated_at
  before update on public.clients
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
--
-- Sem RLS, qualquer pessoa com a publishable key poderia ler a tabela inteira.
-- Com as políticas abaixo, cada usuário autenticado só enxerga e altera as
-- próprias linhas. O papel `anon` (sem login) não recebe nenhum privilégio.
-- ----------------------------------------------------------------------------

alter table public.clients enable row level security;

drop policy if exists "clients_select_own" on public.clients;
create policy "clients_select_own"
  on public.clients
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "clients_insert_own" on public.clients;
create policy "clients_insert_own"
  on public.clients
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "clients_update_own" on public.clients;
create policy "clients_update_own"
  on public.clients
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "clients_delete_own" on public.clients;
create policy "clients_delete_own"
  on public.clients
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Permissões
--
-- Como desmarcamos "Grant API access automatically" na criação do projeto,
-- liberamos explicitamente apenas o necessário para usuários autenticados.
-- ----------------------------------------------------------------------------

revoke all on table public.clients from anon;

grant select, insert, update, delete
  on table public.clients
  to authenticated;
