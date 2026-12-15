-- ============================================================================
-- OrçaPro — função transacional para salvar orçamento + itens
--
-- Como executar:
--   1. Abra o projeto no Supabase.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- Rode depois de 20261214120000_create_budgets.sql.
--
-- Por que esta função existe:
--   Salvar um orçamento grava no cabeçalho (budgets) e nas linhas
--   (budget_items). Se fizéssemos duas chamadas separadas pela API e a
--   segunda falhasse, o cabeçalho ficaria atualizado e os itens não. Uma
--   função no banco roda dentro de uma transação: ou tudo é gravado, ou nada.
--
--   A função também recalcula subtotal, desconto e total a partir dos itens
--   recebidos. A interface calcula os mesmos valores para exibir em tempo real,
--   mas o banco é a fonte da verdade.
-- ============================================================================

create or replace function public.save_budget(
  p_budget_id uuid,           -- NULL = novo orçamento
  p_client_id uuid,
  p_status text,
  p_issue_date date,
  p_valid_until date,
  p_notes text,
  p_discount_type text,
  p_discount_percent numeric,
  p_discount_cents bigint,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_client_name text;
  v_subtotal bigint;
  v_discount bigint;
  v_total bigint;
  v_percent numeric;
  v_item jsonb;
  v_position integer := 0;
begin
  -- ------------------------------------------------------------------------
  -- Validações que dependem de outras tabelas
  -- ------------------------------------------------------------------------

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Inclua pelo menos um item no orçamento.';
  end if;

  if p_client_id is null then
    raise exception 'Selecione um cliente para o orçamento.';
  end if;

  -- Busca o nome atual do cliente e, de quebra, confirma que ele pertence à
  -- conta. A RLS de clients também vale aqui, pois a função é SECURITY INVOKER.
  select c.name
  into v_client_name
  from public.clients c
  where c.id = p_client_id
    and c.user_id = (select auth.uid());

  if v_client_name is null then
    raise exception 'Cliente não encontrado ou sem permissão.';
  end if;

  -- ------------------------------------------------------------------------
  -- Cálculo dos totais
  -- ------------------------------------------------------------------------

  select coalesce(
    sum(
      round(
        (item->>'quantity')::numeric * (item->>'price_cents')::bigint
      )
    ),
    0
  )
  into v_subtotal
  from jsonb_array_elements(p_items) as item;

  v_percent := case
    when p_discount_type = 'percent' then coalesce(p_discount_percent, 0)
    else 0
  end;

  if p_discount_type = 'percent' then
    v_discount := round(v_subtotal * v_percent / 100);
  else
    v_discount := coalesce(p_discount_cents, 0);
  end if;

  if v_discount < 0 then
    v_discount := 0;
  end if;

  if v_discount > v_subtotal then
    v_discount := v_subtotal;
  end if;

  v_total := v_subtotal - v_discount;

  -- ------------------------------------------------------------------------
  -- Cabeçalho: insere ou atualiza
  -- ------------------------------------------------------------------------

  if p_budget_id is null then
    insert into public.budgets (
      client_id,
      client_name,
      status,
      issue_date,
      valid_until,
      notes,
      subtotal_cents,
      discount_type,
      discount_percent,
      discount_cents,
      total_cents
    )
    values (
      p_client_id,
      v_client_name,
      p_status,
      coalesce(p_issue_date, current_date),
      p_valid_until,
      p_notes,
      v_subtotal,
      p_discount_type,
      v_percent,
      v_discount,
      v_total
    )
    returning id into v_id;
  else
    update public.budgets
    set
      client_id = p_client_id,
      client_name = v_client_name,
      status = p_status,
      issue_date = coalesce(p_issue_date, current_date),
      valid_until = p_valid_until,
      notes = p_notes,
      subtotal_cents = v_subtotal,
      discount_type = p_discount_type,
      discount_percent = v_percent,
      discount_cents = v_discount,
      total_cents = v_total
    where id = p_budget_id
    returning id into v_id;

    -- Se a RLS bloqueou ou o id não existe, o update não retorna linha.
    if v_id is null then
      raise exception 'Orçamento não encontrado ou sem permissão para alterar.';
    end if;

    delete from public.budget_items
    where budget_id = v_id;
  end if;

  -- ------------------------------------------------------------------------
  -- Itens: reinsere todos na ordem recebida
  --
  -- A posição vem do índice do array, não do cliente: assim a ordem da tela é
  -- exatamente a ordem gravada, sem depender de números enviados pelo front.
  -- ------------------------------------------------------------------------

  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    insert into public.budget_items (
      budget_id,
      product_id,
      position,
      name,
      unit,
      quantity,
      price_cents
    )
    values (
      v_id,
      nullif(v_item->>'product_id', '')::uuid,
      v_position,
      v_item->>'name',
      v_item->>'unit',
      (v_item->>'quantity')::numeric,
      (v_item->>'price_cents')::integer
    );

    v_position := v_position + 1;
  end loop;

  return v_id;
end;
$$;

comment on function public.save_budget(
  uuid, uuid, text, date, date, text, text, numeric, bigint, jsonb
) is
  'Cria ou atualiza um orçamento e seus itens em uma única transação, recalculando os totais.';

-- ----------------------------------------------------------------------------
-- Permissões
--
-- Funções novas recebem EXECUTE para PUBLIC por padrão. Removemos isso e
-- liberamos apenas para usuários autenticados.
-- ----------------------------------------------------------------------------

revoke all on function public.save_budget(
  uuid, uuid, text, date, date, text, text, numeric, bigint, jsonb
) from public;

grant execute on function public.save_budget(
  uuid, uuid, text, date, date, text, text, numeric, bigint, jsonb
) to authenticated;
