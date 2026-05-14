# Architecture

## Stack

- Frontend/UI: React + TypeScript + Vite em `web/`
- Componentes: Material UI
- Estilização: Tailwind CSS
- Ícones: Material Icons ou Lucide, desde que a UI fique consistente
- Animação: Framer Motion pode ser usado na transição landing -> login
- Validação: Zod para env/configuração e schemas de dados/formulários quando existirem
- Formulários: React Hook Form com Zod resolver nas specs que implementarem formulários reais
- Testes: Vitest e Testing Library no frontend; testes unitários de Functions quando houver lógica
- Auth: Firebase Auth
- Persistência: Firestore com listeners realtime
- Background work: Firebase Functions em `functions/`
- Deploy: Firebase Hosting + Firebase Functions

## Limite Entre Protótipo E Produção

O protótipo em `references/broadcast-hub-prototype/` é referência visual. Ele usa TanStack Start,
Radix/shadcn e textos em inglês. A implementação real deve usar React/Vite, Material UI, Tailwind CSS
e textos de interface em português.

Código, arquivos, funções, hooks, tipos, constantes e campos internos devem ser escritos em inglês.

Copiar do protótipo:

- estrutura visual da landing, login, dashboard e tela de tokens
- sensação da transição landing -> login
- densidade e organização das telas operacionais
- direção de tokens visuais

Não copiar do protótipo:

- arquitetura de rotas
- componentes Radix/shadcn
- store mockada como camada final
- campos extras fora do desafio

## Estrutura Esperada

- `web/`: app React/Vite com React Router, MUI theme, Tailwind styles, Firebase client SDK, Zod para
  env e Vitest/Testing Library.
- `functions/`: Firebase Functions em TypeScript. Hoje possui scaffold e health check placeholder; a
  rotina que marca mensagens agendadas como enviadas entra em spec futura.
- `docs/`: decisões, setup, handoff, roadmap e próximos prompts Spec Kit.
- `references/broadcast-hub-prototype/`: protótipo Lovable somente para consulta.

## Organização Do Frontend

O código em `web/src` deve favorecer pastas por responsabilidade técnica e páginas por rota. Evitar
pastas amplas de feature que misturam provider, hook, tipos, schemas, validators, páginas e testes.

Regras de layout:

- `context/`: providers e objetos de contexto React, por exemplo `auth-provider.tsx` e
  `auth-context.ts`.
- `hooks/`: hooks reutilizáveis, por exemplo `use-auth.ts`.
- `services/`: integrações imperativas com SDKs externos, por exemplo Firebase Auth, Firestore e
  Functions. Componentes e providers não devem importar SDKs externos diretamente quando houver um
  service dedicado.
- `types/`: tipos compartilhados de domínio, formulário e schemas. Tipos inferidos de Zod devem ficar
  separados dos validators.
- `utils/validators/`: schemas e validators Zod, sem componentes React e sem providers.
- `utils/dictionary/`: dicionários estáticos de mensagens e copy reutilizável, com um arquivo por
  domínio de dicionário.
- `pages/<page-slug>/index.tsx`: componente principal de cada página.
- `pages/<page-slug>/<subcomponent-name>.tsx`: subcomponentes específicos daquela página.
- `components/`: componentes compartilhados entre páginas.
- `lib/`: clientes externos, helpers de integração e acesso a serviços como Firebase.
- `test/`: setup global de testes.

Nomenclatura:

- Arquivos e pastas em `web/src` usam kebab-case.
- Componentes, hooks, tipos e funções dentro dos arquivos continuam com nomes idiomáticos de
  TypeScript/React, por exemplo `AuthProvider`, `useAuth` e `AuthContextValue`.
- Testes usam o padrão `<component-or-module-name>.test.tsx` para componentes e
  `<component-or-module-name>.test.ts` para módulos TypeScript.
- Quando o alvo testado é o `index.tsx` principal de uma pasta, o teste colocalizado deve ser
  `index.test.tsx`; subcomponentes usam o mesmo nome-base em kebab-case, por exemplo
  `summary-content.tsx` e `summary-content.test.tsx`.
- Páginas não devem usar nomes como `AuthPage.tsx`; o arquivo principal deve ser `index.tsx` dentro da
  pasta da página.

Estrutura-alvo para a fatia atual:

```text
web/src/
  app.tsx
  app.test.tsx
  components/
    protected-route.tsx
    protected-route.test.tsx
  context/
    auth-context.ts
    auth-provider.tsx
  hooks/
    use-auth-session.ts
    use-auth.ts
  services/
    auth-service.ts
  types/
    auth.ts
  utils/
    auth-errors.ts
    auth-errors.test.ts
    dictionary/
      auth.ts
    validators/
      auth-validators.ts
      auth-validators.test.ts
      env-validators.ts
  pages/
    auth/
      index.tsx
      index.test.tsx
    dashboard/
      index.tsx
    connections/
      index.tsx
    contacts/
      index.tsx
    messages/
      index.tsx
    landing/
      index.tsx
    design-tokens/
      index.tsx
  layout/
    app-layout.tsx
  lib/
    clients.ts
    clients.test.ts
    env.ts
    firebase.ts
  theme/
    mui-theme.ts
    tokens.ts
```

## Firestore

Usar coleções planas:

- `clients`
- `connections`
- `contacts`
- `messages`

Não usar subcoleções.

Todos os documentos operacionais devem ter `clientId`.

Listas de conexões, contatos e mensagens devem usar listeners realtime do Firestore, como
`onSnapshot`, sempre filtrando pelo cliente autenticado e, quando necessário, pela conexão.

Relações um-para-muitos devem ser feitas por campos de referência, não por hierarquia de path. Por
exemplo, contatos de uma conexão ficam em `contacts` com `connectionId`, e mensagens de uma conexão
ficam em `messages` com `connectionId`.

## Segurança

As regras do Firestore devem impedir acesso entre clientes. A UI deve consultar somente dados do
cliente logado, mas as rules precisam ser a barreira definitiva.

## Autenticação E Rotas Protegidas

A autenticação real fica no frontend em módulos funcionais separados por responsabilidade.

- `AuthProvider` fica em `web/src/context/auth-provider.tsx`, observa a sessão do Firebase Auth e
  expõe o estado pelo hook `useAuth`.
- `useAuthSession` fica em `web/src/hooks/use-auth-session.ts` e concentra o reducer/estado
  assíncrono de sessão, evitando múltiplos `useState` soltos no provider.
- `useAuth` fica em `web/src/hooks/use-auth.ts`.
- Chamadas imperativas do Firebase Auth ficam em `web/src/services/auth-service.ts`.
- Validadores de formulário de autenticação ficam em `web/src/utils/validators/auth-validators.ts`.
- O dicionário de mensagens estáticas de autenticação fica em `web/src/utils/dictionary/auth.ts`.
- Mapeamento/interpretação de erros de autenticação fica em `web/src/utils/auth-errors.ts`.
- Tipos de autenticação compartilhados ficam em `web/src/types/auth.ts`.
- A página de autenticação fica em `web/src/pages/auth/index.tsx`, mantendo a rota única `/auth` e
  alternando internamente entre login e cadastro.
- `ProtectedRoute`, em `web/src/components/protected-route.tsx`, protege `/app/*`, aguarda a restauração da sessão e redireciona usuários não
  autenticados para `/auth`.
- `AppLayout`, em `web/src/layout/app-layout.tsx`, expõe logout para usuários autenticados.

Após login, cadastro ou restauração de sessão, o app garante de forma idempotente o documento
top-level `clients/{uid}` por meio de `web/src/lib/clients.ts`. O id do documento é o `uid` do Firebase
Auth; o documento de cliente não duplica esse valor em `clientId`. O campo `clientId` permanece
obrigatório para documentos operacionais futuros em `connections`, `contacts` e `messages`.

As regras versionadas em `firestore.rules` permitem que um usuário autenticado leia e escreva apenas o
próprio `clients/{uid}`. As regras completas das coleções operacionais continuam reservadas para a fase
de Functions e segurança.

## Variáveis De Ambiente

Usar `.env` no app `web/`, baseado em `.env.example`, para todas as configurações públicas do Firebase
Web SDK. Consulte `docs/firebase-setup.md`.

Não commitar `.env` real.

Validar a presença/formato das variáveis relevantes com Zod no módulo de configuração do frontend.
