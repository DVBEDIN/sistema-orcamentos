-- ============================================================================
-- OrçaPro — tabelas de orçamentos e itens do orçamento
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- Rode depois das migrações de clients e products: este script referencia as
-- duas tabelas.
--
-- O script é seguro para rodar mais de uma vez (usa IF NOT EXISTS e recria as
-- políticas). Ele NÃO insere dados.
--
-- Modelo:
--   budgets        → cabeçalho (cliente, status, datas, desconto e totais)
--   budget_items   → linhas do orçamento (produto/serviço, quantidade, preço)
--   budget_counters → contador interno para gerar o código ORC-AAAA-0001
--
-- Os itens guardam uma CÓPIA do nome, unidade e preço do catálogo. Se o produto
-- mudar de preço ou for excluído, o orçamento antigo continua com os valores
-- da época. O mesmo vale para o nome do cliente.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Contador de numeração por conta
--
-- Cada usuário tem sua própria sequência: 1, 2, 3… O contador é interno e não
-- é acessível pela API (RLS ligada e sem políticas). Só a função do trigger
-- abaixo escreve nele.
-- ----------------------------------------------------------------------------

create table if not exists public.budget_counters (
  user_id uuid primary key
    references auth.users (id) on delete cascade,
  last_number integer not null default 0
);

comment on table public.budget_counters is
  'Contador interno usado para numerar os orçamentos de cada conta.';

alter table public.budget_counters enable row level security;

-- ----------------------------------------------------------------------------
-- Orçamentos (cabeçalho)
-- ----------------------------------------------------------------------------

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),

  -- Dono do registro. O default preenche sozinho com o usuário logado.
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,

  -- Código legível gerado pelo trigger abaixo (ORC-2026-0001).
  code text not null,

  -- Cliente: a referência pode virar NULL se o cliente for excluído, mas o
  -- nome copiado mantém o histórico legível.
  client_id uuid references public.clients (id) on delete set null,
  client_name text not null,

  status text not null default 'pending',

  issue_date date not null default current_date,
  valid_until date,
  notes text,

  -- Dinheiro sempre em centavos. Os totais são gravados para o dashboard
  -- futuro não precisar recalcular todos os itens a cada consulta.
  subtotal_cents bigint not null default 0,

  -- Desconto em valor fixo (R$) ou percentual (%). O percentual fica em
  -- numeric(5,2) para aceitar 12,50%. O valor efetivamente descontado fica
  -- em discount_cents, já calculado, para o total ser sempre conferível.
  discount_type text not null default 'fixed',
  discount_percent numeric(5,2) not null default 0,
  discount_cents bigint not null default 0,

  total_cents bigint not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- As regras abaixo espelham a validação da interface. A validação no
  -- navegador melhora a experiência; a do banco garante a integridade.
  constraint budgets_code_unique
    unique (user_id, code),
  constraint budgets_client_name_length
    check (char_length(btrim(client_name)) between 3 and 100),
  constraint budgets_status
    check (status in ('pending', 'approved', 'rejected')),
  constraint budgets_discount_type
    check (discount_type in ('fixed', 'percent')),
  constraint budgets_discount_percent_range
    check (discount_percent >= 0 and discount_percent <= 100),
  -- Quando o desconto é em reais, o percentual precisa ficar zerado.
  constraint budgets_discount_percent_only_for_percent
    check (discount_type = 'percent' or discount_percent = 0),
  constraint budgets_amounts
    check (
      subtotal_cents >= 0
      and discount_cents >= 0
      and discount_cents <= subtotal_cents
      and total_cents = subtotal_cents - discount_cents
    ),
  constraint budgets_valid_until
    check (valid_until is null or valid_until >= issue_date),
  constraint budgets_notes_length
    check (notes is null or char_length(notes) <= 1000)
);

comment on table public.budgets is
  'Orçamentos criados por cada usuário do OrçaPro.';
comment on column public.budgets.code is
  'Número legível do orçamento, ex.: ORC-2026-0001 (único por conta).';
comment on column public.budgets.client_name is
  'Cópia do nome do cliente no momento da criação do orçamento.';
comment on column public.budgets.discount_cents is
  'Valor efetivamente descontado, em centavos, já calculado.';

-- ----------------------------------------------------------------------------
-- Itens do orçamento
-- ----------------------------------------------------------------------------

create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),

  budget_id uuid not null
    references public.budgets (id) on delete cascade,

  -- Referência opcional ao catálogo. Se o item for excluído, a linha do
  -- orçamento permanece com os dados copiados abaixo.
  product_id uuid references public.products (id) on delete set null,

  -- Mantém a ordem em que o usuário montou o orçamento.
  position integer not null default 0,

  -- Cópia do catálogo no momento do orçamento (histórico imutável).
  name text not null,
  unit text not null default 'un',

  -- Quantidade aceita frações (1,5 h; 2,75 m²).
  quantity numeric(12,3) not null,
  price_cents integer not null,

  created_at timestamptz not null default now(),

  constraint budget_items_name_length
    check (char_length(btrim(name)) between 1 and 120),
  constraint budget_items_unit_length
    check (char_length(btrim(unit)) between 1 and 10),
  constraint budget_items_quantity
    check (quantity > 0 and quantity <= 999999),
  constraint budget_items_price
    check (price_cents > 0 and price_cents <= 999999999),
  constraint budget_items_position
    check (position >= 0)
);

comment on table public.budget_items is
  'Linhas de produto ou serviço que compõem cada orçamento.';

-- ----------------------------------------------------------------------------
-- Índices
-- ----------------------------------------------------------------------------

-- Listagem: orçamentos mais recentes primeiro.
create index if not exists budgets_user_created_idx
  on public.budgets (user_id, created_at desc);

-- Filtro por status (pendentes, aprovados, recusados).
create index if not exists budgets_user_status_idx
  on public.budgets (user_id, status);

-- Itens na ordem definida pelo usuário.
create index if not exists budget_items_budget_position_idx
  on public.budget_items (budget_id, position);

-- ----------------------------------------------------------------------------
-- Código automático (ORC-AAAA-0001)
--
-- O contador é incrementado dentro do próprio insert, com ON CONFLICT, para
-- que dois orçamentos criados ao mesmo tempo não recebam o mesmo número.
-- A função é SECURITY DEFINER porque a tabela de contadores não tem políticas
-- de RLS: apenas o dono da função (postgres) pode escrever nela.
-- ----------------------------------------------------------------------------

create or replace function public.set_budget_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_number integer;
  budget_year text;
begin
  insert into public.budget_counters as counter (user_id, last_number)
  values (new.user_id, 1)
  on conflict (user_id)
    do update set last_number = counter.last_number + 1
  returning last_number into next_number;

  budget_year := to_char(coalesce(new.issue_date, current_date), 'YYYY');

  new.code := 'ORC-' || budget_year || '-' || lpad(next_number::text, 4, '0');
  return new;
end;
$$;

drop trigger if exists budgets_set_code on public.budgets;

create trigger budgets_set_code
  before insert on public.budgets
  for each row
  execute function public.set_budget_code();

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

drop trigger if exists budgets_set_updated_at on public.budgets;

create trigger budgets_set_updated_at
  before update on public.budgets
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
--
-- budgets: cada usuário só enxerga e altera os próprios orçamentos.
-- budget_items: o acesso é derivado do orçamento (EXISTS em budgets). Assim
-- não é possível inserir item em um orçamento de outra conta, mesmo sabendo
-- o UUID.
-- budget_counters: RLS ligada e nenhuma política = ninguém acessa pela API.
-- ----------------------------------------------------------------------------

alter table public.budgets enable row level security;

drop policy if exists "budgets_select_own" on public.budgets;
create policy "budgets_select_own"
  on public.budgets
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "budgets_insert_own" on public.budgets;
create policy "budgets_insert_own"
  on public.budgets
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "budgets_update_own" on public.budgets;
create policy "budgets_update_own"
  on public.budgets
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "budgets_delete_own" on public.budgets;
create policy "budgets_delete_own"
  on public.budgets
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

alter table public.budget_items enable row level security;

drop policy if exists "budget_items_select_own" on public.budget_items;
create policy "budget_items_select_own"
  on public.budget_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.budgets b
      where b.id = budget_items.budget_id
        and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "budget_items_insert_own" on public.budget_items;
create policy "budget_items_insert_own"
  on public.budget_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.budgets b
      where b.id = budget_items.budget_id
        and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "budget_items_update_own" on public.budget_items;
create policy "budget_items_update_own"
  on public.budget_items
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.budgets b
      where b.id = budget_items.budget_id
        and b.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.budgets b
      where b.id = budget_items.budget_id
        and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "budget_items_delete_own" on public.budget_items;
create policy "budget_items_delete_own"
  on public.budget_items
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.budgets b
      where b.id = budget_items.budget_id
        and b.user_id = (select auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- Permissões
--
-- Liberamos apenas o necessário para usuários autenticados. O contador fica
-- sem nenhum privilégio: quem escreve nele é a função SECURITY DEFINER.
-- ----------------------------------------------------------------------------

revoke all on table public.budgets from anon;
revoke all on table public.budget_items from anon;
revoke all on table public.budget_counters from anon, authenticated;

grant select, insert, update, delete
  on table public.budgets
  to authenticated;

grant select, insert, update, delete
  on table public.budget_items
  to authenticated;
