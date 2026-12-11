# Estado do Projeto — OrçaPro

**Última atualização:** 11/12/2026
**Repositório:** https://github.com/DVBEDIN/sistema-orcamentos
**Branch principal:** `main`
**Situação do Git:** sincronizado com `origin/main`
**Último commit:** `33cc31c feat: adiciona produtos e servicos com supabase`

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
│   │   └── 20261211120000_create_products.sql
│   ├── verify-clients.sql
│   └── verify-products.sql
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── AuthLoading.jsx
    │   ├── AuthLoading.css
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
    ├── data/
    │   └── dashboard.js
    ├── layouts/
    │   ├── AppLayout.jsx
    │   └── AppLayout.css
    ├── lib/
    │   ├── format.js
    │   └── supabase.js
    ├── pages/
    │   ├── Clients.jsx
    │   ├── Clients.css
    │   ├── Dashboard.jsx
    │   ├── Dashboard.css
    │   ├── Login.jsx
    │   ├── Login.css
    │   ├── PlaceholderPage.jsx
    │   ├── PlaceholderPage.css
    │   ├── Products.jsx
    │   └── Products.css
    └── services/
        ├── clients.js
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
| `src/components/Icons.jsx` | Ícones SVG internos, sem biblioteca externa |
| `src/data/dashboard.js` | Dados fictícios do dashboard |
| `src/lib/format.js` | Formatação de moeda, data, documento, telefone, máscaras, moeda em centavos e datas ISO |
| `src/lib/supabase.js` | Instância única do cliente Supabase |
| `src/services/clients.js` | CRUD de clientes no banco e conversão de formatos |
| `src/services/products.js` | CRUD de produtos/serviços, ativação e conversão de formatos |
| `src/pages/Dashboard.jsx` | Indicadores, gráficos e tabela de orçamentos recentes |
| `src/pages/Clients.jsx` | Listagem, busca, criação, edição e exclusão de clientes |
| `src/pages/Products.jsx` | Catálogo com busca, filtros, criação, edição, ativação e exclusão |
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
| `/` | Dashboard implementado (protegido) |
| `/clientes` | Implementado com persistência no Supabase (listar, buscar, criar, editar e excluir) |
| `/produtos` | Implementado com persistência no Supabase (listar, buscar, filtrar, criar, editar, ativar/desativar e excluir) |
| `/orcamentos` | Placeholder “em construção” |
| `/configuracoes` | Placeholder “em construção” |
| `*` | Página 404 (protegida) |

> Todas as rotas, exceto `/login`, exigem sessão ativa.

### 5.3 Dashboard

- Quatro indicadores fictícios:
  - total de orçamentos: 96;
  - valor total orçado: R$ 84.320,00;
  - aprovados: 42;
  - pendentes: 23.
- Gráfico de barras com os últimos seis meses.
- Gráfico de rosca com distribuição por status.
- Tabela de orçamentos recentes.
- Dados ainda são demonstrativos e não vêm do banco.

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

### Limitações conhecidas

- **Orçamentos e Configurações** continuam placeholders e sem persistência.
- **Dashboard usa dados fictícios** e não reflete os clientes/orçamentos reais.
- **Busca de clientes e de produtos é feita no navegador**: a lista inteira é carregada; sem paginação.
- **Busca global da topbar e notificações são apenas visuais.**
- **Geração de PDF ainda não existe.**
- **Publicação e domínio ainda não configurados.**
- **Sem testes automatizados.**
- **Sem README específico do projeto** (o README atual ainda é o do template Vite).
- A validação de CPF/CNPJ verifica apenas quantidade de dígitos; não valida os dígitos verificadores.
- A exclusão é física; quando existirem orçamentos, será preciso decidir entre inativar o cliente ou restringir a exclusão.
- Produtos e serviços podem ser desativados, mas a exclusão também é física; orçamentos futuros deverão guardar uma cópia do nome/preço ou restringir a exclusão.
- A unidade de medida é texto livre com sugestões; não há tabela de unidades nem conversão entre elas.
- A confirmação de e-mail está desligada em desenvolvimento; reativar em produção com SMTP configurado.
- Sessão expirada durante uma ação mostra mensagem genérica; não há tratamento dedicado de reautenticação.
- O bundle passa de 500 kB (aviso do Vite) por causa do `supabase-js`; candidato a code splitting.

---

## 7. Commits realizados

```text
33cc31c feat: adiciona produtos e servicos com supabase
8b3b1a4 feat: integra supabase, autenticacao e clientes
880bbc8 feat: adiciona exclusao de clientes com confirmacao
a8a88d9 feat: adiciona cadastro e edicao de clientes
fdac912 feat: adiciona listagem e busca de clientes
bd34cf4 feat: cria dashboard administrativo inicial
```

Todos estão em `origin/main`.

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
9. **Marca provisória “OrçaPro”**; dados da empresa virão do módulo de Configurações.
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

---

## 9. Próximos passos recomendados

> Etapas 1, 2 (dashboard, listagem, cadastro, edição e exclusão de clientes) e 3
> (Supabase, autenticação e persistência) estão concluídas. A partir daqui, os
> próximos módulos seguem o padrão já validado em Clientes: tabela com RLS,
> camada de serviço e tela com carregamento/erro/estado vazio.

### Etapa 4 — Produtos e serviços (concluída)

- Tabela `products` criada no Supabase com RLS por usuário.
- Preço em centavos, nome único por conta e regra de preço maior que zero.
- Tipos produto/serviço, categoria, unidade, descrição e situação ativa/inativa.
- Tela com busca, filtro de tipo, abas de situação e contadores.
- Cadastro, edição, ativação/desativação e exclusão persistindo no banco.
- Base de modal compartilhada entre Clientes e Produtos.
- Validação com lint, build e navegador concluída.

### Etapa 5 — Orçamentos

- Seleção de cliente.
- Inclusão de produtos/serviços.
- Quantidades e cálculo automático.
- Descontos.
- Status: pendente, aprovado, recusado.
- Histórico.
- Geração de PDF.
- Regras de negócio e totais.

### Etapa 6 — Configurações

- Dados da empresa.
- Logotipo.
- Informações de contato.
- Preferências de apresentação dos orçamentos.

### Etapa 7 — Dashboard real

- Substituir números fictícios por consultas agregadas.
- Atualizar indicadores após criar/editar orçamentos.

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

Vamos continuar na etapa 5: módulo de Orçamentos, com seleção de cliente,
itens do catálogo, quantidades, preços e status.

Mantenha o acompanhamento passo a passo, explique os conceitos de React
envolvidos e não avance sem validar o funcionamento comigo.
```

---

## 11. Observações de ambiente

- Usar `npm.cmd` no PowerShell por causa da política de execução de scripts.
- O Vite roda em `http://localhost:5173`.
- `node_modules` e `dist` estão no `.gitignore`.
- O arquivo `.env.local` também está coberto por `*.local` no `.gitignore`; manter credenciais fora do repositório.
