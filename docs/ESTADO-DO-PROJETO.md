# Estado do Projeto — OrçaPro

**Última atualização:** 14/12/2026
**Repositório:** https://github.com/DVBEDIN/sistema-orcamentos
**Branch principal:** `main`
**Situação do Git:** Etapas 5, 6 e 7 commitadas e enviadas para `origin/main`
**Último commit de código:** `e795f8c feat: adiciona orcamentos, configuracoes e dashboard real`

---

## 1. Objetivo do projeto

Desenvolver um **Sistema de Gestão de Orçamentos** para pequenas empresas e prestadores de serviços, como projeto de portfólio e aprendizado de desenvolvimento web independente.

O objetivo maior é dominar o ciclo completo:

- desenvolvimento local com React;
- versionamento com Git e GitHub;
- banco de dados PostgreSQL na nuvem com Supabase;
- autenticação, segurança e RLS;
- publicação na Cloudflare Pages;
- domínio, DNS e HTTPS;
- manutenção de sistemas publicados.

Posteriormente, usar o projeto como demonstração para serviços na Workana.

---

## 2. Stack atual

| Tecnologia | Uso |
|---|---|
| React 19.3.1 | Interfaces e componentes |
| React Router DOM 7.18.7 | Navegação SPA |
| Vite 8.4.1 | Servidor de desenvolvimento e build |
| JavaScript (sem TypeScript) | Linguagem do projeto |
| CSS puro com variáveis | Estilização e design system |
| Oxlint 1.94.0 | Lint |
| Git + GitHub | Versionamento |
| Supabase (`@supabase/supabase-js` 2.x) | Autenticação, PostgreSQL, RLS e persistência |
| Cloudflare Pages | Ainda não configurado |

**Ambiente verificado:** Node.js 26.14.0 e npm 11.21.3 no Windows.

> Neste computador o PowerShell bloqueia `npm.ps1`. Usar **`npm.cmd`** em vez de `npm`.

---

## 3. Como executar

```powershell
cd C:\Users\DBedin\sistema-orcamentos

# Desenvolvimento
npm.cmd run dev
# http://localhost:5173

# Qualidade
npm.cmd run lint
npm.cmd run build

# Conexão com o Supabase
npm.cmd run check:supabase

# Git
git status
git add .
git commit -m "tipo: descricao"
git push
```

Antes de rodar, copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. O `.env.local` é ignorado pelo Git.

O projeto não possui testes automatizados nesta etapa. A validação é feita com lint, build e testes manuais no navegador.

---

## 4. Estrutura atual de arquivos

```text
sistema-orcamentos/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── .env.example
├── public/
│   └── favicon.svg
├── docs/
│   └── ESTADO-DO-PROJETO.md
├── scripts/
│   └── check-supabase.mjs
├── supabase/
│   ├── migrations/
│   │   ├── 20261210120000_create_clients.sql
│   │   ├── 20261211120000_create_products.sql
│   │   ├── 20261214120000_create_budgets.sql
│   │   ├── 20261214130000_save_budget_function.sql
│   │   └── 20261214140000_create_company_settings.sql
│   ├── verify-budgets.sql
│   ├── verify-clients.sql
│   ├── verify-company-settings.sql
│   └── verify-products.sql
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── AuthLoading.jsx
    │   ├── AuthLoading.css
    │   ├── BudgetDocument.jsx
    │   ├── BudgetFormModal.jsx
    │   ├── BudgetFormModal.css
    │   ├── BudgetViewModal.jsx
    │   ├── BudgetViewModal.css
    │   ├── ClientFormModal.jsx
    │   ├── ClientFormModal.css
    │   ├── ConfirmDialog.jsx
    │   ├── ConfirmDialog.css
    │   ├── FormModal.css
    │   ├── Icons.jsx
    │   ├── ProductFormModal.jsx
    │   ├── ProductFormModal.css
    │   ├── RequireAuth.jsx
    │   ├── Sidebar.jsx
    │   ├── StatCard.jsx
    │   ├── StatusBadge.jsx
    │   └── Topbar.jsx
    ├── context/
    │   ├── auth-context.js
    │   ├── AuthProvider.jsx
    │   └── useAuth.js
    ├── layouts/
    │   ├── AppLayout.jsx
    │   └── AppLayout.css
    ├── lib/
    │   ├── budget.js
    │   ├── format.js
    │   ├── image.js
    │   └── supabase.js
    ├── pages/
    │   ├── Budgets.jsx
    │   ├── Budgets.css
    │   ├── Clients.jsx
    │   ├── Clients.css
    │   ├── Dashboard.jsx
    │   ├── Dashboard.css
    │   ├── Login.jsx
    │   ├── Login.css
    │   ├── PlaceholderPage.jsx
    │   ├── PlaceholderPage.css
    │   ├── Products.jsx
    │   ├── Products.css
    │   ├── Settings.jsx
    │   └── Settings.css
    └── services/
        ├── budgets.js
        ├── clients.js
        ├── companySettings.js
        ├── dashboard.js
        └── products.js
```

### Responsabilidade dos principais arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/main.jsx` | Ponto de entrada do React |
| `src/App.jsx` | Mapa de rotas e proteção por sessão |
| `src/index.css` | Tokens de design, reset, botões, painéis e estilos globais |
| `src/context/auth-context.js` | Objeto de contexto de autenticação |
| `src/context/AuthProvider.jsx` | Carrega a sessão e expõe `signIn`, `signUp` e `signOut` |
| `src/context/useAuth.js` | Hook de acesso à sessão |
| `src/layouts/AppLayout.jsx` | Moldura com sidebar, topbar, `Outlet` e controle da gaveta mobile |
| `src/components/Sidebar.jsx` | Menu lateral e destaque da rota ativa |
| `src/components/Topbar.jsx` | Busca, notificações e menu do usuário com logout |
| `src/components/RequireAuth.jsx` | Bloqueia rotas internas sem sessão |
| `src/components/AuthLoading.jsx` | Espera enquanto a sessão inicial é lida |
| `src/components/StatCard.jsx` | Cartão reutilizável de indicador |
| `src/components/StatusBadge.jsx` | Selo de status de orçamento |
| `src/components/ClientFormModal.jsx` | Modal de cadastro/edição de cliente, com salvamento assíncrono |
| `src/components/ProductFormModal.jsx` | Modal de cadastro/edição de produto ou serviço |
| `src/components/FormModal.css` | Base visual compartilhada dos modais de formulário |
| `src/components/ConfirmDialog.jsx` | Modal de confirmação reutilizável, com ação assíncrona |
| `src/components/BudgetFormModal.jsx` | Modal de criação/edição de orçamento, com itens, desconto e totais em tempo real |
| `src/components/BudgetViewModal.jsx` | Visualização somente leitura do orçamento e botão de imprimir/salvar PDF |
| `src/components/BudgetDocument.jsx` | Documento do orçamento (tela e impressão), sem estado nem acesso ao banco |
| `src/components/BudgetViewModal.css` | Estilos da visualização e regras `@media print` |
| `src/components/Icons.jsx` | Ícones SVG internos, sem biblioteca externa |
| `src/lib/budget.js` | Cálculos de linha, subtotal, desconto e total (espelham o banco) |
| `src/lib/format.js` | Formatação de moeda, data, documento, telefone, máscaras, moeda em centavos e datas ISO |
| `src/lib/image.js` | Redimensiona o logotipo no canvas e converte para data URL |
| `src/lib/supabase.js` | Instância única do cliente Supabase |
| `src/services/budgets.js` | CRUD de orçamentos, itens e status via `save_budget` e REST |
| `src/services/clients.js` | CRUD de clientes no banco e conversão de formatos |
| `src/services/companySettings.js` | Leitura e upsert das configurações da empresa (uma linha por conta) |
| `src/services/dashboard.js` | Busca os orçamentos e agrega indicadores, série mensal, status e recentes |
| `src/services/products.js` | CRUD de produtos/serviços, ativação e conversão de formatos |
| `src/pages/Budgets.jsx` | Listagem, busca, filtros por status, ações de status e exclusão de orçamentos |
| `src/pages/Dashboard.jsx` | Indicadores reais, gráficos e tabela de orçamentos recentes |
| `src/pages/Clients.jsx` | Listagem, busca, criação, edição e exclusão de clientes |
| `src/pages/Products.jsx` | Catálogo com busca, filtros, criação, edição, ativação e exclusão |
| `src/pages/Settings.jsx` | Formulário de identidade, endereço, logotipo e preferências da empresa |
| `src/pages/Login.jsx` | Entrar e criar conta |
| `src/pages/PlaceholderPage.jsx` | Telas em construção e página 404 |

---

## 5. Funcionalidades implementadas

### 5.1 Layout administrativo

- Sidebar fixa de 264 px no desktop.
- Gaveta lateral no mobile, com overlay e botão de fechar.
- Topbar com busca, notificação e perfil.
- Link de acessibilidade “Ir para o conteúdo”.
- Layout responsivo com breakpoints em 1280, 1024, 768 e 640 px.
- Retorno ao topo ao trocar de rota.
- Bloqueio de rolagem do fundo quando a gaveta mobile está aberta.

### 5.2 Rotas

| Rota | Situação |
|---|---|
| `/login` | Pública (entrar e criar conta) |
| `/` | Dashboard implementado com dados reais dos orçamentos (protegido) |
| `/clientes` | Implementado com persistência no Supabase (listar, buscar, criar, editar e excluir) |
| `/produtos` | Implementado com persistência no Supabase (listar, buscar, filtrar, criar, editar, ativar/desativar e excluir) |
| `/orcamentos` | Implementado com persistência no Supabase (listar, buscar, filtrar por status, criar, editar, visualizar, imprimir e excluir) |
| `/configuracoes` | Implementado com persistência no Supabase (dados da empresa, logotipo e preferências) |
| `*` | Página 404 (protegida) |

> Todas as rotas, exceto `/login`, exigem sessão ativa.

### 5.3 Dashboard

- Dados reais calculados a partir dos orçamentos da conta no Supabase (`listBudgets` + agregação no navegador em `src/services/dashboard.js`).
- Quatro indicadores:
  - total de orçamentos, com o selo mostrando quantos foram criados no mês atual;
  - valor total orçado — soma de **aprovados e pendentes** (recusados ficam de fora), informando em quantos orçamentos válidos;
  - aprovados, com taxa de conversão (`aprovados ÷ total`);
  - pendentes, com participação no total.
- Gráfico de barras com os últimos seis meses (incluindo o atual), contando pela data de criação.
- Gráfico de rosca com distribuição por status: aprovados, pendentes e recusados.
- Tabela com os cinco orçamentos mais recentes (número, cliente, data de criação, valor e status).
- Valores em centavos até a formatação na tela; percentuais com `Intl.NumberFormat`.
- Estados de carregamento, erro com “Tentar novamente” e estado vazio com atalho para Orçamentos.
- Indicadores recalculados a cada visita ao Dashboard (ao voltar de Orçamentos após criar, editar ou mudar status).

### 5.4 Clientes

- Lista carregada do Supabase: cada conta vê apenas os próprios clientes.
- Estado de carregamento com spinner e estado de erro com “Tentar novamente”.
- Busca por nome, e-mail, CPF/CNPJ formatado ou somente dígitos.
- Contador de resultados.
- Limpeza da busca pelo botão ou pela tecla `Esc`.
- Estado vazio quando não há resultados.
- Cadastro de cliente em modal, com salvamento assíncrono.
- Edição de cliente com dados preenchidos.
- Exclusão com modal de confirmação reutilizável (`ConfirmDialog`).
- Foco inicial no botão “Cancelar” em ação destrutiva; `Esc`, X e clique no fundo cancelam.
- Duas ações por linha: editar e excluir.
- Estado vazio distinto para “nenhum cliente cadastrado” (com botão para cadastrar) e para busca sem resultados.
- Máscaras de CPF, CNPJ e telefone.
- Validação de nome, documento, e-mail, telefone e UF na interface.
- Documento duplicado bloqueado na interface e pelo índice único do banco.
- Erros do servidor exibidos dentro do modal ou do diálogo, sem perder o que foi digitado.
- Mensagem de sucesso com desaparecimento automático após 4 segundos, usada no cadastro, na edição e na exclusão.
- Novo cliente entra no topo da lista.
- Alterações persistem após recarregar a página.
- Layout responsivo da tabela:
  - abaixo de 900 px: oculta “Cadastro”;
  - abaixo de 640 px: oculta “Documento” e “Cidade/UF”;
  - abaixo de 480 px: oculta “Telefone”.

### 5.5 Produtos e serviços

- Catálogo carregado do Supabase: cada conta vê apenas os próprios itens.
- Estado de carregamento, estado de erro com “Tentar novamente” e estados vazios distintos.
- Busca por nome, categoria ou descrição.
- Filtro por tipo: todos, produtos ou serviços.
- Filtro por situação em abas com contadores: todos, ativos e inativos.
- Cadastro e edição em modal, com salvamento assíncrono.
- Preço digitado com máscara de moeda (`1250` → `12,50`) e exibido como `R$ 12,50`.
- Preço armazenado em centavos no banco, sem erro de ponto flutuante.
- Ativação/desativação rápida por botão na linha, com atualização parcial.
- Exclusão com `ConfirmDialog`.
- Nome único por conta, ignorando maiúsculas/minúsculas e espaços.
- Categoria e unidade com sugestões; a unidade aceita valor personalizado.
- Erros do servidor exibidos no modal ou diálogo, sem perder o que foi digitado.
- Mensagem de sucesso/erro na lista, com desaparecimento automático após 4 segundos.
- Novo item entra no topo; os filtros são limpos para ele ficar visível.
- Alterações persistem após recarregar.
- Layout responsivo: oculta cadastro, categoria, tipo e unidade conforme a largura.

Campos do item:

| Campo | Obrigatório | Regra atual |
|---|---|---|
| Nome | Sim | 3 a 120 caracteres; único por conta (ignora caixa e espaços) |
| Tipo | Sim | Produto ou serviço |
| Preço unitário | Sim | Maior que zero; até R$ 9.999.999,99; máscara com centavos |
| Unidade | Sim | 1 a 10 caracteres (`un`, `m²`, `kg`, `h`…) |
| Categoria | Não | Até 60 caracteres; sugestões a partir dos itens existentes |
| Descrição | Não | Até 500 caracteres |
| Situação | Sim | Ativo por padrão; inativos continuam no cadastro |

### 5.6 Formulário de cliente

Campos:

| Campo | Obrigatório | Regra atual |
|---|---|---|
| Nome / Razão social | Sim | Mínimo de 3 caracteres |
| Tipo de pessoa | Sim | PF ou PJ |
| CPF/CNPJ | Não | 11 dígitos para PF; 14 para PJ; sem duplicidade |
| E-mail | Não | Formato básico de e-mail |
| Telefone | Não | 10 ou 11 dígitos com DDD |
| Cidade | Não | Texto livre |
| UF | Não | 2 letras maiúsculas |

O formulário usa o elemento nativo `<dialog>` com `showModal()`, que fornece foco preso, fundo escuro e fechamento com `Esc`. Ao trocar PF/PJ, o documento é limpo.

### 5.7 Formatação e dados

- Valores monetários com `Intl.NumberFormat` em BRL.
- Datas em `pt-BR`.
- Documentos e telefones são armazenados como **somente dígitos** e formatados apenas na exibição.
- Funções em `src/lib/format.js`:
  - `formatCurrency`
  - `formatNumber`
  - `formatDate`
  - `formatPercent`
  - `getInitials`
  - `formatDocument`
  - `formatPhone`
  - `maskDocument`
  - `maskPhone`
  - `maskCurrencyInput`
  - `formatCentsForInput`
  - `parseCurrencyToCents`
  - `toLocalIsoDate`
  - `getTodayIsoDate`
  - `addDaysToIsoDate`

### 5.8 Acessibilidade

- Skip link.
- `aria-label` em botões e busca.
- Foco visível.
- Modal nativo com comportamento acessível.
- Modal de confirmação com `aria-labelledby`, `aria-describedby` e foco controlado.
- Login com labels, foco inicial no e-mail e erros com `role="alert"`.
- Menu do usuário com `aria-haspopup` e `aria-expanded`.
- Mensagem de sucesso com `role="status"` e `aria-live="polite"`.
- Respeito a `prefers-reduced-motion`.
- Sidebar fechada no mobile removida da árvore de acessibilidade com `visibility: hidden`.
- Visualização do orçamento com `aria-labelledby` e `aria-describedby`; tabela de itens com `caption` para leitores de tela.
- Cópia do documento usada na impressão marcada com `aria-hidden`, para não duplicar o conteúdo na navegação assistiva.
- Formulário de Configurações com labels associados, erros ligados aos campos por `aria-describedby` e erro de logotipo com `role="alert"`.
- Dashboard com carregamento anunciado por `role="status"`/`aria-live`, gráficos com `role="img"` e rótulos descritivos, e estado vazio com ação direta.

### 5.9 Autenticação e segurança

- Supabase Auth com e-mail e senha.
- Cadastro, login e logout.
- Sessão persistida no navegador (localStorage) e renovada automaticamente.
- Rotas internas protegidas por `RequireAuth`; `/login` é pública.
- Após o login, o usuário volta à rota que tentou abrir (`location.state.from`).
- Topbar mostra o e-mail da conta e o botão “Sair”.
- RLS na tabela `clients`: cada conta lê e grava apenas os próprios registros.
- Permissão explícita apenas para o papel `authenticated`; `anon` sem acesso.
- `user_id` preenchido por `default auth.uid()`, nunca pelo front-end.
- Erros do Supabase Auth traduzidos para mensagens em português.
- Confirmação de e-mail desativada no ambiente de desenvolvimento; deve ser reativada na publicação.

### 5.10 Orçamentos

- Lista carregada do Supabase: cada conta vê apenas os próprios orçamentos.
- Busca por número ou nome do cliente.
- Abas de status com contadores: todos, pendentes, aprovados e recusados.
- Estado de carregamento, erro com “Tentar novamente” e estados vazios distintos.
- Criação e edição em modal com cliente, status, emissão, validade e observações.
- Itens escolhidos do catálogo ativo, com quantidade decimal (até 3 casas) e total por linha em tempo real.
- O banco copia nome, unidade e preço do item no momento do salvamento (snapshot), preservando o histórico.
- Desconto em valor fixo (R$) ou percentual (%), com subtotal, desconto e total recalculados no Postgres.
- Código sequencial por conta no formato `ORC-AAAA-0001`, gerado por trigger.
- Troca de status direto na linha: pendente, aprovado ou recusado.
- Visualização somente leitura com o documento formatado.
- Impressão/salvar PDF pela janela do navegador, sem biblioteca externa; apenas o documento é impresso.
- Exclusão com confirmação; os itens saem junto por `ON DELETE CASCADE`.
- Cabeçalho e itens gravados juntos pela função transacional `save_budget`.
- Salvamento apenas por clique explícito: `Enter` em campo de texto não envia o formulário.
- Validações na interface: cliente obrigatório, emissão obrigatória, validade não anterior à emissão, pelo menos um item, quantidade maior que zero, desconto entre 0 e 100% ou até o subtotal, observações com até 1.000 caracteres.
- Erros do banco exibidos no modal ou em mensagem temporária na lista.
- Visualização e PDF usam os dados da empresa (logotipo, nome, documento e contato) salvos em Configurações.
- Ao criar um orçamento, validade e observações vêm das preferências de Configurações (quando definidas).

### 5.11 Configurações

- Uma configuração por conta, carregada do Supabase.
- Blocos: identidade, endereço e preferências de orçamento.
- Identidade: nome/razão social (obrigatório), CPF/CNPJ, e-mail, telefone, site e logotipo.
- Endereço: CEP, rua, número, complemento, bairro, cidade e UF.
- Preferências: validade padrão em dias (0 a 365; 0 desativa) e observações padrão.
- Logotipo escolhido por arquivo de imagem (PNG, JPG ou WebP), redimensionado no navegador para até 400 × 200 pixels e salvo como data URL.
- Documento, telefone e CEP mascarados na tela; o banco guarda somente os dígitos.
- Validações: nome, documento (11 ou 14 dígitos), e-mail, telefone, CEP, UF, site, validade e observações.
- Salvamento apenas por clique explícito; `Enter` em campo de texto não envia o formulário.
- Estado de carregamento, erro com “Tentar novamente”, selo “Ainda não configurado” e mensagem de sucesso temporária.
- Dados aplicados ao cabeçalho/rodapé do documento do orçamento e usados como padrão ao criar orçamentos.
- As configurações são rebuscadas ao abrir a visualização e ao clicar em “Novo orçamento”, para refletir mudanças feitas em outra aba.

---

## 6. Dados atuais e limitações

### Dados de clientes

Tabela `public.clients` no Supabase, criada por `supabase/migrations/20261210120000_create_clients.sql`.

Colunas principais:

- `id` (uuid);
- `user_id` (uuid, dono do registro, default `auth.uid()`);
- `name`, `person_type`, `document`, `email`, `phone`, `city`, `state`;
- `created_at`, `updated_at` (timestamptz; `updated_at` mantido por trigger).

Regras no banco:

- documento opcional, mas único por conta quando informado;
- constraints de tamanho de nome, tipo PF/PJ, CPF (11) / CNPJ (14), e-mail, telefone e UF;
- RLS habilitada com quatro políticas (select, insert, update, delete) por usuário;
- `grant` explícito apenas para o papel `authenticated`.

A interface usa camelCase e strings vazias; `src/services/clients.js` converte para snake_case e `NULL`.

Também disponível: `supabase/verify-clients.sql`, com consultas para conferir RLS, políticas, privilégios e constraints.

### Dados de produtos e serviços

Tabela `public.products` no Supabase, criada por `supabase/migrations/20261211120000_create_products.sql`.

Colunas principais:

- `id` (uuid);
- `user_id` (uuid, dono do registro, default `auth.uid()`);
- `name`, `kind` (`product` ou `service`), `description`, `category`, `unit`;
- `price_cents` (integer, preço em centavos);
- `is_active` (boolean, padrão `true`);
- `created_at`, `updated_at` (timestamptz; `updated_at` mantido por trigger).

Regras no banco:

- preço obrigatório, maior que zero, até R$ 9.999.999,99;
- nome único por conta com índice funcional em `lower(btrim(name))`;
- constraints de tamanho de nome, tipo, descrição, categoria e unidade;
- RLS habilitada com quatro políticas (select, insert, update, delete) por usuário;
- `grant` explícito apenas para o papel `authenticated`.

A interface usa camelCase e strings vazias; `src/services/products.js` converte para snake_case, `NULL` e centavos. Para exibir, `formatCurrency(priceCents / 100)`.

Também disponível: `supabase/verify-products.sql`, com consultas para conferir RLS, políticas, privilégios, constraints e índices.

### Dados de orçamentos

Tabelas `public.budgets` e `public.budget_items`, criadas por `supabase/migrations/20261214120000_create_budgets.sql`.

`budgets`:

- `id` (uuid);
- `user_id` (uuid, dono do registro, default `auth.uid()`);
- `client_id` (uuid opcional, `ON DELETE SET NULL`);
- `client_name` (cópia do nome do cliente no momento do orçamento);
- `code` (sequencial por conta, `ORC-AAAA-0001`);
- `status` (`pending`, `approved`, `rejected`);
- `issue_date`, `valid_until`, `notes`;
- `subtotal_cents`, `discount_type` (`fixed`/`percent`), `discount_percent`, `discount_cents`, `total_cents` (bigint, em centavos);
- `created_at`, `updated_at` (timestamptz; `updated_at` mantido por trigger).

`budget_items`:

- `id` (uuid);
- `budget_id` (uuid, `ON DELETE CASCADE`);
- `product_id` (uuid opcional, `ON DELETE SET NULL`);
- `name`, `unit`, `price_cents` (cópia do catálogo no momento do salvamento);
- `quantity` (`numeric(12,3)`, aceita frações);
- `position` (ordem de exibição).

Regras no banco:

- `budget_counters` guarda o último número usado por conta e alimenta o código sequencial via trigger;
- totais e desconto são recalculados no Postgres, que é a fonte da verdade;
- RLS em `budgets` por `user_id`; `budget_items` herda o acesso por `EXISTS` em `budgets`;
- cabeçalho e itens são gravados juntos pela função transacional `save_budget` (`SECURITY INVOKER`), criada em `supabase/migrations/20261214130000_save_budget_function.sql`;
- `grant` explícito apenas para o papel `authenticated`.

A interface usa camelCase; `src/services/budgets.js` converte para snake_case, `NULL` e centavos. A impressão do orçamento usa a janela do navegador, sem biblioteca de PDF.

Também disponível: `supabase/verify-budgets.sql`, com consultas para conferir RLS, políticas, privilégios, triggers, índices e a função `save_budget`.

### Dados de configurações da empresa

Tabela `public.company_settings` no Supabase, criada por `supabase/migrations/20261214140000_create_company_settings.sql`.

- Chave primária `user_id`, que também é o dono (default `auth.uid()`, `references auth.users on delete cascade`): uma linha por conta.
- `company_name` obrigatório; `document`, `email`, `phone`, `website`;
- endereço: `zip_code`, `address_line`, `address_number`, `address_complement`, `district`, `city`, `state`;
- `logo_data_url` (data URL, até 400.000 caracteres);
- `default_validity_days` (0 a 365, padrão 0) e `default_notes` (até 1.000 caracteres);
- `created_at`, `updated_at` (mantido por trigger).

Regras no banco:

- constraints de tamanho e formato: documento com 11 ou 14 dígitos, telefone com 10 ou 11, CEP com 8, UF com 2 letras maiúsculas, e-mail básico, logo iniciado por `data:image/`;
- RLS com políticas de select, insert e update por usuário;
- `grant` explícito de select, insert e update apenas para `authenticated`; não há delete (as configurações pertencem à conta).

O salvamento usa `upsert` com `onConflict: 'user_id'`: o PostgREST gera `INSERT ... ON CONFLICT (user_id) DO UPDATE`, sem precisar consultar antes se a linha existe. O `user_id` nunca é enviado pelo front.

Também disponível: `supabase/verify-company-settings.sql`.

### Limitações conhecidas

- **Dashboard carrega todos os orçamentos no navegador para agregar** os indicadores: é suficiente para o volume atual, mas sem paginação; se a base crescer, migrar a agregação para uma RPC/views no Postgres.
- **O gráfico mensal usa a data de criação (`created_at`) no fuso local**, e não a data de emissão do orçamento.
- **Busca de clientes, produtos e orçamentos é feita no navegador**: a lista inteira é carregada; sem paginação.
- **Busca global da topbar e notificações são apenas visuais.**
- **A geração de PDF usa a janela de impressão do navegador**; não há download direto de um arquivo `.pdf`.
- **Sem configurações, o documento usa a marca provisória OrçaPro**; com a empresa configurada, usa nome, logo, documento e contato.
- **Publicação e domínio ainda não configurados.**
- **Sem testes automatizados.**
- **Sem README específico do projeto** (o README atual ainda é o do template Vite).
- A validação de CPF/CNPJ verifica apenas quantidade de dígitos; não valida os dígitos verificadores.
- A exclusão é física. Orçamentos guardam uma cópia do nome do cliente e usam `ON DELETE SET NULL`, então excluir um cliente não quebra o histórico.
- Produtos e serviços podem ser desativados, e a exclusão também é física. Orçamentos guardam uma cópia do nome, unidade e preço, então o histórico continua legível mesmo se o item for excluído.
- Alterar um produto no catálogo não altera orçamentos já criados, por causa da cópia feita no salvamento.
- O código do orçamento é sequencial por conta e por ano e não pode ser editado.
- O logotipo fica como base64 na tabela, limitado a ~300 KB após redimensionamento para 400 × 200 px; não há upload em Storage nem imagem maior.
- Os dados da empresa são lidos das configurações atuais em todos os documentos, inclusive nos antigos; não são copiados para cada orçamento como os itens.
- O endereço não é buscado automaticamente pelo CEP; todos os campos são digitados manualmente.
- A unidade de medida é texto livre com sugestões; não há tabela de unidades nem conversão entre elas.
- A confirmação de e-mail está desligada em desenvolvimento; reativar em produção com SMTP configurado.
- Sessão expirada durante uma ação mostra mensagem genérica; não há tratamento dedicado de reautenticação.
- O bundle passa de 500 kB (aviso do Vite) por causa do `supabase-js`; candidato a code splitting.

---

## 7. Commits realizados

```text
e795f8c feat: adiciona orcamentos, configuracoes e dashboard real
33cc31c feat: adiciona produtos e servicos com supabase
8b3b1a4 feat: integra supabase, autenticacao e clientes
880bbc8 feat: adiciona exclusao de clientes com confirmacao
a8a88d9 feat: adiciona cadastro e edicao de clientes
fdac912 feat: adiciona listagem e busca de clientes
bd34cf4 feat: cria dashboard administrativo inicial
```

Todos estão em `origin/main`.

As Etapas 5 (Orçamentos), 6 (Configurações) e 7 (Dashboard real) foram concluídas, validadas e publicadas em 14/12/2026; a documentação foi atualizada em commit separado.

---

## 8. Decisões técnicas tomadas

1. **JavaScript em vez de TypeScript** nesta fase, conforme preferência de aprendizado.
2. **React Router** desde o início, para que o menu tenha rotas reais e o projeto já tenha a estrutura de SPA.
3. **CSS puro com variáveis** em vez de biblioteca de UI, para aprender fundamentos e não depender de componentes prontos.
4. **Ícones SVG internos**, sem dependência adicional.
5. **Dados separados da apresentação**: números e documentos crus; formatação apenas na tela.
6. **Estados de formulário controlados** e estado da lista elevado para a página (`Clients`), com o modal apenas devolvendo dados validados.
7. **Modal nativo `<dialog>`** em vez de biblioteca de modal.
8. **Estilos de painel compartilhados** movidos para `src/index.css`.
9. **Marca provisória “OrçaPro”** como fallback quando a empresa ainda não foi configurada; com dados em Configurações, o documento usa a marca da empresa.
10. **Persistência no Supabase** com RLS por usuário; não há banco local.
11. **Modal de confirmação genérico** (`ConfirmDialog`) com foco inicial no botão de cancelar, reutilizável em Produtos e Orçamentos.
12. **Supabase Auth com e-mail e senha**, sem biblioteca de UI de autenticação.
13. **RLS por usuário** (`auth.uid()`), sem organizações/equipes nesta fase.
14. **Camada de serviço** (`src/services`) isolando o banco e convertendo snake_case ↔ camelCase.
15. **Grants explícitos** para `authenticated`; a opção de liberar novas tabelas automaticamente ficou desmarcada.
16. **Validação dupla**: interface para experiência e constraints/unique no Postgres para integridade.
17. **Contexto separado em três arquivos** (contexto, provider e hook) para preservar o Fast Refresh.
18. **Mutação pessimista**: a tela só muda depois da confirmação do banco; erros ficam no modal/diálogo.
19. **Preço em centavos** (`price_cents`, inteiro) para evitar erro de ponto flutuante em somas de orçamento; a conversão para reais ocorre só na interface.
20. **Nome único por conta** com índice funcional em `lower(btrim(name))`, bloqueando duplicidade mesmo com variações de caixa/espaços.
21. **Tipo do item** (`product`/`service`) e situação ativa/inativa para filtrar o catálogo sem excluir histórico.
22. **Base visual compartilhada** em `FormModal.css`, reutilizada pelos modais de Clientes e Produtos (e futuramente Orçamentos).
23. **Ativação com atualização parcial**: o botão da linha envia apenas `is_active`, sem reenviar o formulário inteiro.
24. **Orçamento em duas tabelas** (`budgets` 1:N `budget_items`), em vez de guardar os itens em JSON: permite consultar e ordenar itens, aplicar constraints e evoluir o modelo.
25. **Cópia dos dados do item** (nome, unidade e preço) no momento do salvamento: o orçamento é um documento histórico e não deve mudar quando o catálogo mudar.
26. **Totais calculados no Postgres**: a interface calcula em paralelo só para exibir em tempo real; o valor gravado é sempre o recalculado pelo banco.
27. **Função transacional `save_budget`**: cabeçalho e itens são gravados juntos, sem risco de salvar metade do orçamento.
28. **Código sequencial por conta e ano** (`ORC-AAAA-0001`), gerado por trigger com uma tabela de contadores; o front nunca escolhe o número.
29. **Status em inglês no banco** (`pending`/`approved`/`rejected`) e tradução na interface; o `StatusBadge` aceita também os nomes em português por compatibilidade.
30. **Desconto com tipo explícito** (`fixed`/`percent`) e `discount_cents` já calculado, para relatórios não precisarem refazer a conta.
31. **Exclusão física do orçamento com cascata** nos itens; o histórico de clientes e produtos é preservado pela cópia dos dados.
32. **PDF pela impressão do navegador**, sem biblioteca: um portal preso ao `<body>` e regras `@media print` isolam o documento e mantêm o texto nítido e selecionável.
33. **Salvamento apenas por clique explícito**: o botão principal não é `type="submit"` e o formulário cancela o envio implícito, evitando salvar sem querer ao teclar `Enter`.
34. **Configurações em linha única por conta**: `user_id` é a chave primária, o que impede duplicidade e dispensa um `id` separado.
35. **Upsert por `user_id`**: o serviço chama `.upsert(row, { onConflict: 'user_id' })`; o banco decide entre inserir e atualizar em uma viagem, sem enviar `user_id` do front.
36. **Logotipo como data URL na própria tabela**: o navegador redimensiona e converte a imagem antes de salvar; evita configurar Storage e mantém o PDF funcionando offline, ao custo de um limite de tamanho e de uma coluna de texto grande.
37. **Dígitos no banco, máscara na tela**: documento, telefone e CEP seguem o mesmo padrão de Clientes; o serviço remove a máscara antes de gravar e o formulário reaplica ao carregar.
38. **Configurações rebuscadas ao abrir visualização e novo orçamento**: evita usar uma cópia antiga quando a empresa é alterada em outra aba, sem precisar de contexto global nem recarregar a página.
39. **Dashboard agrega no navegador**: reutiliza `listBudgets()` com RLS e calcula tudo em `src/services/dashboard.js`, sem migração nova; a tela só conhece o formato final, então trocar por uma RPC no futuro não exige mudar o JSX.
40. **Valor total orçado exclui recusados**: soma apenas aprovados e pendentes, representando as propostas ainda válidas ou fechadas.
41. **Indicadores sem dados fictícios**: os selos dos cartões mostram informações reais (criados no mês, conversão, participação) em vez de tendências inventadas, e os gráficos/tabelas são recalculados a cada visita ao Dashboard; remover orçamentos ou alterar status reflete na próxima abertura.

---

## 9. Próximos passos recomendados

> Etapas 1, 2 (dashboard, listagem, cadastro, edição e exclusão de clientes), 3
> (Supabase, autenticação e persistência), 4 (Produtos e serviços), 5
> (Orçamentos), 6 (Configurações) e 7 (Dashboard real) estão concluídas. A
> partir daqui, os próximos passos são publicação, documentação e portfólio.

### Etapa 4 — Produtos e serviços (concluída)

- Tabela `products` criada no Supabase com RLS por usuário.
- Preço em centavos, nome único por conta e regra de preço maior que zero.
- Tipos produto/serviço, categoria, unidade, descrição e situação ativa/inativa.
- Tela com busca, filtro de tipo, abas de situação e contadores.
- Cadastro, edição, ativação/desativação e exclusão persistindo no banco.
- Base de modal compartilhada entre Clientes e Produtos.
- Validação com lint, build e navegador concluída.

### Etapa 5 — Orçamentos (concluída)

- Tabelas `budgets`, `budget_items` e `budget_counters` criadas no Supabase com RLS por usuário.
- Cabeçalho e itens gravados juntos pela função transacional `save_budget`.
- Código sequencial `ORC-AAAA-0001` por conta, gerado no banco.
- Itens copiados do catálogo no momento do salvamento (nome, unidade e preço).
- Desconto fixo ou percentual, com totais recalculados no Postgres.
- Listagem com busca, abas por status e contadores.
- Criação e edição com validações, total em tempo real e salvamento só por clique.
- Troca rápida de status direto na linha.
- Visualização somente leitura e impressão/salvar PDF pelo navegador.
- Exclusão com confirmação e itens em cascata.
- Validação com lint, build e testes manuais concluída.

### Etapa 6 — Configurações (concluída)

- Tabela `company_settings`, uma linha por conta (`user_id` como PK), com RLS e upsert.
- Identidade, endereço, contato e preferências de orçamento salvos no Supabase.
- Logotipo redimensionado no navegador e salvo como data URL.
- Validade padrão e observações padrão aplicadas ao criar novos orçamentos.
- Aplicação da marca, documento e contato no documento do orçamento e no PDF.
- Rebuscagem das configurações ao abrir a visualização e o formulário.
- Validação com lint, build e testes manuais concluída.

### Etapa 7 — Dashboard real (concluída)

- `src/data/dashboard.js` removido; dados fictícios substituídos por `src/services/dashboard.js`, que busca os orçamentos do Supabase e agrega no navegador.
- Indicadores reais: total de orçamentos (com criados no mês), valor total orçado (aprovados + pendentes), aprovados com taxa de conversão e pendentes com participação.
- Gráfico de barras dos últimos seis meses pela data de criação e gráfico de rosca por status.
- Tabela com os cinco orçamentos recentes vindos do banco.
- Estados de carregamento, erro com “Tentar novamente” e vazio com atalho para Orçamentos.
- Indicadores atualizados a cada visita ao Dashboard.
- Validação com lint, build e testes manuais concluída.

### Etapa 8 — Publicação

- Cloudflare Pages.
- Build de produção.
- Variáveis de ambiente na plataforma (`VITE_SUPABASE_URL` e publishable key).
- Fallback de SPA para rotas como `/clientes` (arquivo `_redirects` ou configuração equivalente).
- Reativar a confirmação de e-mail e configurar SMTP.
- Adicionar a URL publicada nas Redirect URLs do Supabase Auth.
- Revisar o Security Advisor e as políticas RLS em produção.
- Domínio, DNS e HTTPS.
- Testes em produção.
- Opcional: code splitting para reduzir o bundle inicial.

### Etapa 9 — Documentação e portfólio

- README específico do projeto.
- Capturas de tela.
- Descrição técnica.
- Link da aplicação publicada.
- Apresentação para Workana.

---

## 10. Prompt sugerido para retomar em nova conversa

```text
Estou continuando o projeto Sistema de Gestão de Orçamentos (OrçaPro),
em C:\Users\DBedin\sistema-orcamentos.

Leia o arquivo docs/ESTADO-DO-PROJETO.md e o código atual do projeto.
O repositório está em https://github.com/DVBEDIN/sistema-orcamentos.

Vamos continuar na etapa 8: Publicação no Cloudflare Pages, com build de
produção, variáveis de ambiente, fallback de SPA e revisão de RLS/SMTP.
As etapas 4 (Produtos e serviços), 5 (Orçamentos), 6 (Configurações) e
7 (Dashboard real) estão concluídas.

Mantenha o acompanhamento passo a passo, explique os conceitos de React
envolvidos e não avance sem validar o funcionamento comigo.
```

---

## 11. Observações de ambiente

- Usar `npm.cmd` no PowerShell por causa da política de execução de scripts.
- O Vite roda em `http://localhost:5173`.
- `node_modules` e `dist` estão no `.gitignore`.
- O arquivo `.env.local` também está coberto por `*.local` no `.gitignore`; manter credenciais fora do repositório.
