-- ============================================================================
-- OrçaPro — tabela de produtos e serviços
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- O script é seguro para rodar mais de uma vez (usa IF NOT EXISTS e recria as
-- políticas). Ele NÃO insere dados: a lista começa vazia e o app mostra o
-- estado vazio com o botão "Novo item".
--
-- Preço é guardado em CENTAVOS (inteiro). R$ 1.234,56 vira 123456. Assim não
-- há erro de ponto flutuante em somas de orçamento.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabela
-- ----------------------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),

  -- Dono do registro. O default preenche sozinho com o usuário logado,
  -- então o front-end nunca precisa (nem deve) enviar este campo.
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,

  name text not null,

  -- 'product' = produto físico; 'service' = serviço prestado.
  kind text not null default 'product',

  description text,
  category text,

  -- Unidade de medida: un, m, m², kg, h, pç, etc.
  unit text not null default 'un',

  price_cents integer not null,
  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- As regras abaixo espelham a validação da interface. Validação no
  -- navegador melhora a experiência; a do banco garante a integridade.
  constraint products_name_length
    check (char_length(btrim(name)) between 3 and 120),
  constraint products_kind
    check (kind in ('product', 'service')),
  constraint products_description_length
    check (description is null or char_length(description) <= 500),
  constraint products_category_length
    check (
      category is null
      or char_length(btrim(category)) between 1 and 60
    ),
  constraint products_unit_length
    check (char_length(btrim(unit)) between 1 and 10),
  -- Preço obrigatório e maior que zero. Limite de R$ 9.999.999,99 para
  -- caber no integer do Postgres (máximo 2.147.483.647 centavos).
  constraint products_price_range
    check (price_cents > 0 and price_cents <= 999999999)
);

comment on table public.products is
  'Produtos e serviços cadastrados por cada usuário do OrçaPro.';
comment on column public.products.price_cents is
  'Preço unitário em centavos (R$ 1,00 = 100).';

-- ----------------------------------------------------------------------------
-- Índices
-- ----------------------------------------------------------------------------

-- Nome único dentro da conta, ignorando maiúsculas/minúsculas e espaços.
-- "Cimento CP II" e "cimento cp ii " são tratados como o mesmo item.
create unique index if not exists products_user_name_key
  on public.products (user_id, lower(btrim(name)));

-- Ordenação da listagem: itens mais recentes primeiro.
create index if not exists products_user_created_idx
  on public.products (user_id, created_at desc);

-- Filtro por situação (ativos/inativos).
create index if not exists products_user_active_idx
  on public.products (user_id, is_active);

-- ----------------------------------------------------------------------------
-- updated_at automático
--
-- Reaproveita a função criada na migração de clients. O `create or replace`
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

drop trigger if exists products_set_updated_at on public.products;

create trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
--
-- Sem RLS, qualquer pessoa com a publishable key poderia ler a tabela inteira.
-- Com as políticas abaixo, cada usuário autenticado só enxerga e altera as
-- próprias linhas. O papel `anon` (sem login) não recebe nenhum privilégio.
-- ----------------------------------------------------------------------------

alter table public.products enable row level security;

drop policy if exists "products_select_own" on public.products;
create policy "products_select_own"
  on public.products
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own"
  on public.products
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own"
  on public.products
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own"
  on public.products
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Permissões
--
-- Como desmarcamos "Grant API access automatically" na criação do projeto,
-- liberamos explicitamente apenas o necessário para usuários autenticados.
-- ----------------------------------------------------------------------------

revoke all on table public.products from anon;

grant select, insert, update, delete
  on table public.products
  to authenticated;
