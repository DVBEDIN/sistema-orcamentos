-- ============================================================================
-- OrçaPro — configurações da empresa
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- O script é seguro para rodar mais de uma vez (usa IF NOT EXISTS e recria as
-- políticas). Ele NÃO insere dados: cada conta cria a própria linha ao salvar
-- o formulário de Configurações.
--
-- Uma linha por usuário: a chave primária é o próprio `user_id`. Assim não há
-- como a mesma conta ter duas configurações.
--
-- O logotipo é guardado como data URL (base64) na coluna `logo_data_url`.
-- Limite de 400.000 caracteres, o que comporta uma imagem de até ~300 KB.
-- Vantagem: o PDF funciona mesmo sem rede e não há bucket para configurar.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabela
-- ----------------------------------------------------------------------------

create table if not exists public.company_settings (
  -- A chave é o dono. O default preenche sozinho com o usuário logado.
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,

  company_name text not null,

  -- Documento guardado como somente dígitos, igual a clients/products.
  document text,

  email text,
  phone text,
  website text,

  zip_code text,
  address_line text,
  address_number text,
  address_complement text,
  district text,
  city text,
  state text,

  -- "data:image/png;base64,..." — imagem pequena já redimensionada no front.
  logo_data_url text,

  -- Preferências usadas ao criar um novo orçamento.
  default_validity_days integer not null default 0,
  default_notes text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- As regras abaixo espelham a validação da interface. A validação no
  -- navegador melhora a experiência; a do banco garante a integridade.
  constraint company_settings_name_length
    check (char_length(btrim(company_name)) between 2 and 160),
  constraint company_settings_document_format
    check (document is null or document ~ '^([0-9]{11}|[0-9]{14})$'),
  constraint company_settings_email_length
    check (email is null or char_length(email) <= 160),
  constraint company_settings_email_format
    check (
      email is null
      or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  constraint company_settings_phone_format
    check (phone is null or phone ~ '^[0-9]{10,11}$'),
  constraint company_settings_website_length
    check (website is null or char_length(website) <= 200),
  constraint company_settings_zip_format
    check (zip_code is null or zip_code ~ '^[0-9]{8}$'),
  constraint company_settings_address_length
    check (address_line is null or char_length(btrim(address_line)) <= 200),
  constraint company_settings_address_number_length
    check (address_number is null or char_length(btrim(address_number)) <= 20),
  constraint company_settings_complement_length
    check (
      address_complement is null
      or char_length(btrim(address_complement)) <= 120
    ),
  constraint company_settings_district_length
    check (district is null or char_length(btrim(district)) <= 120),
  constraint company_settings_city_length
    check (city is null or char_length(btrim(city)) <= 120),
  constraint company_settings_state_format
    check (state is null or state ~ '^[A-Z]{2}$'),
  constraint company_settings_logo_size
    check (logo_data_url is null or char_length(logo_data_url) <= 400000),
  constraint company_settings_logo_format
    check (logo_data_url is null or logo_data_url like 'data:image/%'),
  constraint company_settings_validity_range
    check (default_validity_days between 0 and 365),
  constraint company_settings_notes_length
    check (default_notes is null or char_length(default_notes) <= 1000)
);

comment on table public.company_settings is
  'Dados da empresa e preferências de orçamento, uma linha por usuário.';
comment on column public.company_settings.logo_data_url is
  'Logotipo em data URL (base64). Limite de 400.000 caracteres (~300 KB).';
comment on column public.company_settings.default_validity_days is
  'Validade padrão em dias ao criar um orçamento; 0 desativa.';

-- ----------------------------------------------------------------------------
-- updated_at automático
--
-- Reaproveita a função criada nas migrações anteriores. O `create or replace`
-- mantém o script independente e seguro para rodar sozinho.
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

drop trigger if exists company_settings_set_updated_at
  on public.company_settings;

create trigger company_settings_set_updated_at
  before update on public.company_settings
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
--
-- Cada usuário autenticado lê e grava apenas a própria configuração.
-- O papel `anon` (sem login) não recebe nenhum privilégio.
-- ----------------------------------------------------------------------------

alter table public.company_settings enable row level security;

drop policy if exists "company_settings_select_own" on public.company_settings;
create policy "company_settings_select_own"
  on public.company_settings
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "company_settings_insert_own" on public.company_settings;
create policy "company_settings_insert_own"
  on public.company_settings
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "company_settings_update_own" on public.company_settings;
create policy "company_settings_update_own"
  on public.company_settings
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Permissões
--
-- Liberamos explicitamente apenas o necessário para usuários autenticados.
-- Não há delete: as configurações fazem parte da conta.
-- ----------------------------------------------------------------------------

revoke all on table public.company_settings from anon;

grant select, insert, update
  on table public.company_settings
  to authenticated;
