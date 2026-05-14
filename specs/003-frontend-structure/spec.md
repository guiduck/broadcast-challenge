# Feature Specification: Organização Estrutural Do Frontend

**Feature Branch**: `003-frontend-structure`
**Created**: 2026-05-14
**Status**: Clarified
**Input**: Refatorar a organização do frontend em `web/src` sem alterar comportamento, rotas públicas ou
UI, separando responsabilidades em `context`, `hooks`, `types`, `utils/validators` e `pages`, e
migrando nomes de arquivos/pastas para kebab-case.

## Clarifications

### Session 2026-05-14

- Q: Testes de páginas e módulos devem ficar em uma pasta global de testes ou próximos dos arquivos que
  validam? → A: Manter testes colocalizados próximos do componente ou módulo validado, usando o padrão
  `<component-or-module-name>.test.tsx` ou `<component-or-module-name>.test.ts`; se o alvo for
  `index.tsx`, usar `index.test.tsx`; `web/src/test` fica somente para setup global.
- Q: A refatoração deve criar barrel files (`index.ts`) para reexportar páginas, hooks, contextos ou
  validators? → A: Não nesta fatia. Usar imports diretos para manter dependências explícitas; barrel
  files só devem aparecer futuramente se resolverem duplicação real sem esconder acoplamento.
- Q: `App.tsx`, `components`, `layout`, `lib`, `styles`, `test` e `theme` também devem ser movidos?
  → A: Não obrigatoriamente. Esta fatia mira `auth`, `routes`, validators, types e nomes de arquivos
  tocados; módulos compartilhados existentes podem permanecer onde estão se já representam a
  responsabilidade correta.
- Q: Os validators de env devem obrigatoriamente sair de `web/src/lib/env.ts`? → A: Sim, desde que o
  contrato público de `appEnv`, `appEnvError` e `parseEnv` permaneça igual; `lib/env.ts` deve orquestrar
  a leitura da env e importar o schema de `utils/validators/env-validators.ts`.
- Q: Os arquivos de mapeamento de erros de Auth entram em validators? → A: Não. Mapeamento de erro não
  é validator Zod; deve ir para uma pasta utilitária em kebab-case, por exemplo `web/src/utils/auth-errors.ts`,
  ou permanecer em outro local técnico apropriado que não recrie `web/src/auth`.
- Q: A migração para kebab-case deve incluir arquivos já existentes fora das áreas tocadas, como
  `App.tsx` ou `ProtectedRoute.tsx`? → A: Sim para arquivos tocados diretamente pela refatoração quando
  o renome não aumentar o escopo; arquivos não relacionados podem ser migrados em fatias futuras para
  evitar churn desnecessário.
- Q: A página principal de cada rota deve exportar componente com nome genérico `Page` ou nome
  específico como `AuthPage`? → A: Usar nomes específicos dentro dos arquivos, como `AuthPage` e
  `DashboardPage`, preservando clareza em stack traces e testes; o padrão `index.tsx` vale para o nome
  do arquivo, não para o identificador do componente.

## User Scenarios & Testing

### User Story 1 - Manter A Experiência Atual Após A Reorganização

Como avaliador, quero que a landing, autenticação e rotas operacionais continuem funcionando após a
reorganização do código, para que a melhoria arquitetural não gere regressão visível no produto.

**Acceptance Scenarios**:

1. **Given** o usuário acessa `/`, **When** a landing renderiza, **Then** a página pessoal continua
   disponível em português e com CTA para autenticação.
2. **Given** o usuário acessa `/auth`, **When** alterna entre entrar e criar conta, **Then** o fluxo
   visual e as mensagens continuam em português.
3. **Given** o usuário acessa `/dashboard`, `/connections`, `/contacts` ou `/messages`, **When** a rota
   é carregada, **Then** o app redireciona para o caminho protegido correspondente em `/app/*`.

---

### User Story 2 - Separar Responsabilidades De Autenticação

Como desenvolvedor, quero separar provider, contexto, hook, tipos e validators de autenticação, para
evitar uma pasta de feature ampla que mistura responsabilidades e dificulta as próximas specs.

**Acceptance Scenarios**:

1. **Given** o código de autenticação reorganizado, **When** um componente usa `useAuth`, **Then** a API
   pública do hook continua expondo o mesmo estado e ações necessárias para login, cadastro, logout e
   proteção de rota.
2. **Given** os formulários de autenticação usam Zod, **When** alguém procura os schemas, **Then** eles
   estão em `web/src/utils/validators` e não misturados com providers ou páginas.
3. **Given** tipos compartilhados de autenticação existem, **When** provider, hook ou página precisam
   deles, **Then** importam de `web/src/types` em vez de duplicar tipos.

---

### User Story 3 - Padronizar Páginas E Nomes De Arquivos

Como desenvolvedor, quero páginas organizadas por pasta e arquivos em kebab-case, para deixar a
estrutura previsível antes de implementar conexões, contatos e mensagens.

**Acceptance Scenarios**:

1. **Given** uma página do app, **When** alguém abre sua pasta, **Then** o componente principal está em
   `web/src/pages/<page-slug>/index.tsx`.
2. **Given** uma página possui subcomponentes próprios, **When** eles forem criados ou movidos, **Then**
   ficam na pasta da própria página com nomes de arquivo em kebab-case.
3. **Given** um arquivo de teste existe para componente ou módulo do frontend, **When** alguém lista os
   arquivos, **Then** o padrão é `<component-or-module-name>.test.tsx` ou
   `<component-or-module-name>.test.ts`; para `index.tsx`, o teste é `index.test.tsx`.

## Requirements

### Functional Requirements

- **FR-001**: Migrar arquivos e pastas do frontend em `web/src` para kebab-case quando forem criados ou
  renomeados nesta fatia.
- **FR-002**: Remover a pasta ampla `web/src/auth` e distribuir seu conteúdo por responsabilidade.
- **FR-003**: Criar `web/src/context` para providers e objetos de contexto React.
- **FR-004**: Mover o provider de autenticação para `web/src/context/auth-provider.tsx`.
- **FR-005**: Mover o contexto de autenticação para `web/src/context/auth-context.ts` ou arquivo
  equivalente em kebab-case.
- **FR-006**: Criar `web/src/hooks` para hooks reutilizáveis.
- **FR-007**: Mover o hook público de autenticação para `web/src/hooks/use-auth.ts`, preservando o nome
  exportado `useAuth`.
- **FR-008**: Criar `web/src/types` para tipos compartilhados de domínio, formulários e schemas.
- **FR-009**: Mover tipos compartilhados da autenticação, como credenciais e valor do contexto, para
  `web/src/types/auth.ts`.
- **FR-010**: Criar `web/src/utils/validators` para validators e schemas Zod.
- **FR-011**: Mover validators Zod de autenticação para `web/src/utils/validators/auth-validators.ts`.
- **FR-012**: Extrair validators Zod de env para `web/src/utils/validators/env-validators.ts` se isso
  não alterar o contrato público de `web/src/lib/env.ts`.
- **FR-013**: Remover a pasta `web/src/routes` e migrar páginas para `web/src/pages`.
- **FR-014**: Cada página deve ter seu componente principal em `web/src/pages/<page-slug>/index.tsx`.
- **FR-015**: Migrar as páginas atuais para slugs em kebab-case: `landing`, `auth`, `dashboard`,
  `connections`, `contacts`, `messages` e `design-tokens`.
- **FR-016**: Atualizar todos os imports, mocks e referências de teste afetados pelos novos caminhos.
- **FR-017**: Renomear arquivos de teste tocados por esta fatia para
  `<component-or-module-name>.test.tsx` ou `<component-or-module-name>.test.ts`; quando o alvo for
  `index.tsx`, usar `index.test.tsx`.
- **FR-018**: Manter identificadores TypeScript idiomáticos dentro dos arquivos, como `AuthProvider`,
  `useAuth`, `AuthContextValue`, nomes de componentes em PascalCase e funções/hooks em camelCase.
- **FR-019**: Manter copy de UI em português e código interno em inglês.
- **FR-020**: Não alterar rotas públicas, comportamento de autenticação, regras Firestore, contratos de
  dados ou visual da UI nesta fatia.
- **FR-021**: Atualizar documentação afetada se a execução revelar ajuste de convenção.
- **FR-022**: Manter testes colocalizados próximos do componente ou módulo validado, preservando
  `web/src/test` apenas para setup global de testes.
- **FR-023**: Não criar barrel files nesta fatia; imports devem apontar diretamente para os módulos
  reorganizados.
- **FR-024**: Mover mapeamento de erros de autenticação para um utilitário em kebab-case fora de
  `web/src/auth` e fora de `utils/validators`.
- **FR-025**: Preservar os contratos públicos de `appEnv`, `appEnvError`, `parseEnv`, `useAuth`,
  `AuthProvider`, `ProtectedRoute` e das rotas existentes.

### Key Entities

- **Auth Context**: objeto de contexto React que expõe estado e ações de autenticação ao app.
- **Auth Provider**: provider React que observa Firebase Auth, garante `clients/{uid}` e alimenta o
  contexto.
- **Auth Hook**: hook público `useAuth`, usado por páginas, layout e rotas protegidas.
- **Validator**: schema Zod ou helper de validação, mantido em `utils/validators` sem acoplamento a
  componentes.
- **Page Module**: pasta em `pages/<page-slug>` cujo `index.tsx` exporta a página principal.

## Non-Goals

- Não implementar CRUD de conexões, contatos ou mensagens.
- Não alterar copy, layout visual, tokens, transições ou fluxos de navegação.
- Não alterar regras Firestore ou estrutura de dados.
- Não adicionar providers sociais, reset de senha ou novas features de autenticação.
- Não introduzir barrel files globais se eles esconderem dependências ou dificultarem refactors futuros.
- Não introduzir barrel files nesta fatia.
- Não migrar para outra biblioteca de roteamento, formulário, validação, estilo ou estado.

## Edge Cases

- Renomes em Windows podem ser case-insensitive; a implementação deve garantir que Git registre os
  renomes para kebab-case corretamente.
- Imports em testes e mocks podem apontar para caminhos antigos mesmo quando a aplicação compila.
- `AuthProvider` e `useAuth` não podem criar dependência circular entre `context`, `hooks` e `types`.
- Validators não devem importar componentes React ou providers.
- Mapeadores de erro não devem ser tratados como validators Zod.
- Tipos inferidos de Zod não devem forçar validators a dependerem de páginas.
- Rotas diretas legadas sem prefixo `/app` devem continuar redirecionando.
- Testes colocalizados podem quebrar mocks por mudança de caminho; os mocks devem importar o novo hook
  e o novo contexto pelos caminhos finais.

## Success Criteria

- **SC-001**: Não existe mais diretório `web/src/auth`.
- **SC-002**: Não existe mais diretório `web/src/routes`.
- **SC-003**: Providers e contexts ficam em `web/src/context`.
- **SC-004**: Hooks reutilizáveis ficam em `web/src/hooks`.
- **SC-005**: Tipos compartilhados ficam em `web/src/types`.
- **SC-006**: Validators Zod ficam em `web/src/utils/validators`.
- **SC-007**: Páginas ficam em `web/src/pages/<page-slug>/index.tsx`.
- **SC-008**: Arquivos e pastas criados ou renomeados nesta fatia usam kebab-case.
- **SC-009**: Testes, typecheck e build do frontend passam após a reorganização.
- **SC-010**: Busca por caminhos e nomes antigos relevantes não encontra referências ativas a
  `web/src/auth`, `web/src/routes`, `AuthPage.tsx`, `AuthProvider.tsx`, `authSchemas`, `authErrors` ou
  `useAuth.ts`.
- **SC-011**: As rotas `/`, `/auth`, `/tokens`, `/app/dashboard`, `/app/connections`, `/app/contacts`,
  `/app/messages`, `/dashboard`, `/connections`, `/contacts` e `/messages` continuam funcionando.
- **SC-012**: `web/src/test` contém apenas setup global, enquanto testes de páginas, componentes,
  hooks, validators e libs ficam colocalizados com seus alvos.
- **SC-013**: Não há barrel files novos criados por esta fatia.
- **SC-014**: `web/src/lib/env.ts` preserva `appEnv`, `appEnvError` e `parseEnv` como API pública.

## Assumptions

- A refatoração será executada antes da spec de CRUD realtime de conexões.
- A implementação atual de autenticação é funcional e deve ser preservada.
- Firebase Auth, Firestore e Hosting permanecem configurados fora desta fatia.
- `ensureClientDocument` permanece em `web/src/lib/clients.ts`, pois é integração com Firestore e não
  validator, hook ou page.
- A próxima etapa após esta spec será `speckit.plan`, detalhando passos de renome, atualização de
  imports, testes e validação.
