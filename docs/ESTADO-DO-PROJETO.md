# Estado do Projeto — OrçaPro

**Última atualização:** 10/12/2026
**Repositório:** https://github.com/DVBEDIN/sistema-orcamentos
**Branch principal:** `main`
**Situação do Git:** sincronizado com `origin/main`
**Último commit:** `880bbc8 feat: adiciona exclusao de clientes com confirmacao`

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
| Supabase | Ainda não integrado |
| Cloudflare Pages | Ainda não configurado |

**Ambiente verificado:** Node.js 26.14.0 e npm 11.21.3 no Windows.

> Neste computador o PowerShell bloqueia `npm.ps1`. Usar **`npm.cmd`** em vez de `npm`.

---

## 3. Como executar

```powershell
cd C:\Users\DBedin\sistema-orcamentos

# Desenvolvimento
npm.cmd run dev
# http://127.0.0.1:5173

# Qualidade
npm.cmd run lint
npm.cmd run build

# Git
git status
git add .
git commit -m "tipo: descricao"
git push
```

O projeto não possui testes automatizados nesta etapa. A validação é feita com lint, build e testes manuais no navegador.

---

## 4. Estrutura atual de arquivos

```text
sistema-orcamentos/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── public/
│   └── favicon.svg
├── docs/
│   └── ESTADO-DO-PROJETO.md
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── ClientFormModal.jsx
    │   ├── ClientFormModal.css
    │   ├── ConfirmDialog.jsx
    │   ├── ConfirmDialog.css
    │   ├── Icons.jsx
    │   ├── Sidebar.jsx
    │   ├── StatCard.jsx
    │   ├── StatusBadge.jsx
    │   └── Topbar.jsx
    ├── data/
    │   ├── clients.js
    │   └── dashboard.js
    ├── layouts/
    │   ├── AppLayout.jsx
    │   └── AppLayout.css
    ├── lib/
    │   └── format.js
    └── pages/
        ├── Clients.jsx
        ├── Clients.css
        ├── Dashboard.jsx
        ├── Dashboard.css
        ├── PlaceholderPage.jsx
        └── PlaceholderPage.css
```

### Responsabilidade dos principais arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/main.jsx` | Ponto de entrada do React |
| `src/App.jsx` | Mapa de rotas |
| `src/index.css` | Tokens de design, reset, botões, painéis e estilos globais |
| `src/layouts/AppLayout.jsx` | Moldura com sidebar, topbar, `Outlet` e controle da gaveta mobile |
| `src/components/Sidebar.jsx` | Menu lateral e destaque da rota ativa |
| `src/components/Topbar.jsx` | Busca global, notificações e perfil (visuais) |
| `src/components/StatCard.jsx` | Cartão reutilizável de indicador |
| `src/components/StatusBadge.jsx` | Selo de status de orçamento |
| `src/components/ClientFormModal.jsx` | Modal de cadastro/edição de cliente |
| `src/components/ConfirmDialog.jsx` | Modal de confirmação reutilizável (ações destrutivas) |
| `src/components/Icons.jsx` | Ícones SVG internos, sem biblioteca externa |
| `src/data/dashboard.js` | Dados fictícios do dashboard |
| `src/data/clients.js` | Clientes fictícios iniciais |
| `src/lib/format.js` | Formatação de moeda, data, documento, telefone, máscaras e data atual |
| `src/pages/Dashboard.jsx` | Indicadores, gráficos e tabela de orçamentos recentes |
| `src/pages/Clients.jsx` | Listagem, busca, criação e edição de clientes |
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
| `/` | Dashboard implementado |
| `/clientes` | Implementado (listar, buscar, criar, editar e excluir) |
| `/produtos` | Placeholder “em construção” |
| `/orcamentos` | Placeholder “em construção” |
| `/configuracoes` | Placeholder “em construção” |
| `*` | Página 404 |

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

- Lista com 8 clientes fictícios.
- Busca por nome, e-mail, CPF/CNPJ formatado ou somente dígitos.
- Contador de resultados.
- Limpeza da busca pelo botão ou pela tecla `Esc`.
- Estado vazio quando não há resultados.
- Cadastro de cliente em modal.
- Edição de cliente com dados preenchidos.
- Exclusão com modal de confirmação reutilizável (`ConfirmDialog`).
- Foco inicial no botão “Cancelar” em ação destrutiva; `Esc`, X e clique no fundo cancelam.
- Duas ações por linha: editar e excluir.
- Estado vazio distinto para “nenhum cliente cadastrado” (com botão para cadastrar) e para busca sem resultados.
- Máscaras de CPF, CNPJ e telefone.
- Validação de nome, documento, e-mail, telefone e UF.
- Bloqueio de documento duplicado (validação de interface).
- Mensagem de sucesso com desaparecimento automático após 4 segundos, usada no cadastro, na edição e na exclusão.
- Novo cliente entra no topo da lista.
- Layout responsivo da tabela:
  - abaixo de 900 px: oculta “Cadastro”;
  - abaixo de 640 px: oculta “Documento” e “Cidade/UF”;
  - abaixo de 480 px: oculta “Telefone”.

### 5.5 Formulário de cliente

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

### 5.6 Formatação e dados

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
  - `getTodayIsoDate`

### 5.7 Acessibilidade

- Skip link.
- `aria-label` em botões e busca.
- Foco visível.
- Modal nativo com comportamento acessível.
- Modal de confirmação com `aria-labelledby`, `aria-describedby` e foco controlado.
- Mensagem de sucesso com `role="status"` e `aria-live="polite"`.
- Respeito a `prefers-reduced-motion`.
- Sidebar fechada no mobile removida da árvore de acessibilidade com `visibility: hidden`.

---

## 6. Dados atuais e limitações

### Dados de clientes

Arquivo: `src/data/clients.js`.

Campos:

```js
{
  id: 'cli-001',
  name: 'Ana Paula Ribeiro',
  personType: 'PF', // ou 'PJ'
  document: '01234567890',
  email: 'ana.ribeiro@email.com',
  phone: '51998124477',
  city: 'Lajeado',
  state: 'RS',
  createdAt: '2026-11-04',
}
```

### Limitações conhecidas

- **Não há persistência:** ao recarregar a página, os clientes voltam aos 8 iniciais.
- **Supabase ainda não integrado.**
- **Autenticação e RLS ainda não existem.**
- **Dashboard usa dados fictícios** e não reflete os clientes/orçamentos reais.
- **Busca global da topbar e notificações são apenas visuais.**
- **Produtos, Orçamentos e Configurações são placeholders.**
- **Geração de PDF ainda não existe.**
- **Publicação e domínio ainda não configurados.**
- **Sem testes automatizados.**
- **Sem README específico do projeto** (o README atual ainda é o do template Vite).
- A validação de CPF/CNPJ verifica apenas quantidade de dígitos; não valida os dígitos verificadores.
- A duplicidade de documento é validada só na interface; o banco deverá ter uma restrição `unique`.
- Busca de clientes não inclui telefone.

---

## 7. Commits realizados

```text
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
10. **Dados em memória** até a integração com Supabase.
11. **Modal de confirmação genérico** (`ConfirmDialog`) com foco inicial no botão de cancelar, reutilizável em Produtos e Orçamentos.

---

## 9. Próximos passos recomendados

### Etapa 2.3 — Exclusão de clientes (concluída)

- Botão de excluir em cada linha, com confirmação em modal reutilizável.
- Remoção do cliente do estado com `filter` e mensagem de sucesso.
- Estado vazio específico quando a lista fica sem clientes.
- Validação com lint, build e navegador concluída.

### Etapa 3 — Supabase, autenticação e persistência

Sugestão de subdivisão:

1. Criar o projeto no Supabase.
2. Instalar `@supabase/supabase-js`.
3. Configurar variáveis de ambiente em `.env.local` (nunca commitar).
4. Criar a tabela `clients` com SQL.
5. Adicionar `unique` para documento e índices de busca.
6. Implementar autenticação (login/cadastro e sessão).
7. Criar políticas RLS por usuário/empresa.
8. Criar uma camada de serviço (`src/services/clients.js`) para isolar o Supabase.
9. Substituir o estado em memória por consultas reais.
10. Tratar carregamento, erro e estado vazio.

> Alternativa: antes do Supabase, construir o módulo de Produtos e Serviços em memória. Porém, conectar Clientes ao Supabase agora cria uma **fatia vertical completa** (interface → banco) e facilita repetir o padrão nos próximos módulos. Essa é a recomendação.

### Etapa 4 — Produtos e serviços

- CRUD de produtos/serviços.
- Descrição, preço unitário, categoria e situação ativo/inativo.
- Busca e filtros.
- Persistência no Supabase seguindo o padrão de Clientes.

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
- Variáveis de ambiente na plataforma.
- Fallback de SPA para rotas como `/clientes` (arquivo `_redirects` ou configuração equivalente).
- Domínio, DNS e HTTPS.
- Testes em produção.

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

Vamos continuar na etapa 2.3: exclusão de clientes com modal de confirmação,
remoção da lista e mensagem de sucesso.

Mantenha o acompanhamento passo a passo, explique os conceitos de React
envolvidos e não avance sem validar o funcionamento comigo.
```

---

## 11. Observações de ambiente

- Usar `npm.cmd` no PowerShell por causa da política de execução de scripts.
- O Vite roda em `http://127.0.0.1:5173`.
- `node_modules` e `dist` estão no `.gitignore`.
- O arquivo `.env.local` também está coberto por `*.local` no `.gitignore`; manter credenciais fora do repositório.
