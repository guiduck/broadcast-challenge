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
- `functions/`: Firebase Functions em TypeScript. Inclui a Function agendada
  `processScheduledMessages` e o módulo testável `scheduled-message-processor.ts`, responsável por
  marcar mensagens `scheduled` vencidas como `sent` sem endpoint manual.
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
- `pages/<page-slug>/use-<page-slug>-page.ts`: hook local da página para URL sync, seleção, diálogos,
  filtros, labels derivados, mensagens de sucesso e handlers de submit/delete.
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
- `index.tsx` de página deve ficar o mais próximo possível de uma view: preferir JSX e delegar lógica
  de estado/efeitos/handlers ao hook local da página.
- Ao consumir hooks locais de página, destructurar os valores no componente em vez de manter um objeto
  amplo como `page` no JSX. No retorno do hook, listar estado/valores derivados primeiro, deixar uma
  linha em branco e depois listar actions/handlers/setters.
- Dentro de JSX, preferir renderização booleana com `&&`; evitar ternários aninhados e evitar
  `? ... : null`. Quando uma label ou prop depende de condição, calcular antes do `return`.

Estrutura-alvo para a fatia atual:

```text
web/src/
  app.tsx
  app.test.tsx
  components/
    protected-route/
      index.tsx
      index.test.tsx
    skeleton/
      index.tsx
  context/
    auth-context.ts
    auth-provider.tsx
  hooks/
    use-connections.ts
    use-connections.test.ts
    use-contacts.ts
    use-contacts.test.ts
    use-messages.ts
    use-messages.test.ts
    use-auth-session.ts
    use-auth.ts
  services/
    auth-service.ts
    connections-service.ts
    connections-service.test.ts
    contacts-service.ts
    contacts-service.test.ts
    messages-service.ts
    messages-service.test.ts
  types/
    auth.ts
    connection.ts
    contact.ts
    message.ts
  utils/
    auth-errors.ts
    auth-errors.test.ts
    firestore-date.ts
    firestore-date.test.ts
    dictionary/
      auth.ts
    validators/
      auth-validators.ts
      auth-validators.test.ts
      connection-validators.ts
      connection-validators.test.ts
      contact-validators.ts
      contact-validators.test.ts
      env-validators.ts
  pages/
    auth/
      index.tsx
      index.test.tsx
    dashboard/
      index.tsx
    connections/
      index.tsx
      index.test.tsx
      use-connections-page.ts
      connection-dialog.tsx
      connection-dialog.test.tsx
      delete-connection-dialog.tsx
    contacts/
      index.tsx
      index.test.tsx
      use-contacts-page.ts
      contact-dialog.tsx
      contact-dialog.test.tsx
      delete-contact-dialog.tsx
    messages/
      index.tsx
      index.test.tsx
      use-messages-page.ts
      message-dialog.tsx
      message-dialog.test.tsx
      delete-message-dialog.tsx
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

## Padrão Realtime Firestore

O acesso realtime ao Firestore deve ficar dividido em três camadas pequenas:

- `services/`: concentra chamadas imperativas do Firebase SDK, queries, mutations e mappers de
  documentos para tipos do domínio.
- `hooks/`: assina listeners, faz cleanup ao desmontar/trocar usuário, mantém estado compacto de
  loading/erro/ação e expõe ações assíncronas para a UI.
- `pages/`: consome hooks, renderiza estados operacionais e mantém formulários/diálogos específicos
  da rota.

Para `connections`, a query canônica usa a coleção top-level `connections` e filtro
`where("clientId", "==", user.uid)`. O service ordena o resultado em memória por `createdAt`
descendente para manter a UI estável sem depender de índice composto durante o desenvolvimento. A
implementação não usa optimistic update nesta fatia; a lista exibida vem do listener realtime.

Para `contacts`, a query canônica usa a coleção top-level `contacts`, filtros
`where("clientId", "==", user.uid)` e `where("connectionId", "==", selectedConnectionId)`. O service
ordena o resultado em memória por `name` ascendente. A página de contatos carrega conexões via
`useConnections`, valida qualquer `?connectionId=` contra conexões pertencentes ao usuário antes de
assinar contatos e usa fallback para a primeira conexão disponível. A implementação também não usa
optimistic update; a lista renderizada vem do listener realtime.

Para `messages`, a query canônica usa a coleção top-level `messages`, filtros
`where("clientId", "==", user.uid)` e `where("connectionId", "==", selectedConnectionId)`, com
`where("status", "==", selectedStatus)` somente quando o usuário escolhe um filtro específico. O service
ordena em memória por data operacional descendente, preferindo `scheduledAt`, depois `sentAt`, depois
`createdAt`. A página de mensagens carrega conexões via `useConnections`, contatos via
`useContacts(selectedConnectionId)`, valida a conexão selecionada antes de assinar mensagens e mantém
criação/edição em diálogo dentro de `/app/messages`. A implementação não usa optimistic update; a lista
vem do listener realtime.

O processamento automático de mensagens agendadas fica em `functions/` e segue o mesmo modelo de
coleções planas. A Function `processScheduledMessages` roda por agenda, consulta `messages` por
`status == "scheduled"` e `scheduledAt <= now`, ordena por `scheduledAt` ascendente e processa até 100
candidatas por execução. A lógica de domínio fica em `scheduled-message-processor.ts`, isolada de UI e
testável com store mockado; o adapter Firestore relê cada documento em transação antes de alterar
somente `status`, `sentAt` e `updatedAt`.

Mutations de coleções operacionais devem persistir somente campos permitidos pela entidade atual e
sempre incluir `clientId` como barreira de tenant no documento. Componentes React não devem importar
Firestore diretamente quando existir service dedicado.

## Padrão De Erro E Loading

Services podem lançar erros técnicos porque não conhecem a intenção visual da tela. Hooks de domínio
devem capturar esses erros, traduzi-los para mensagens curtas em português e guardar a mensagem em
estado local (`error` ou `clientError`). Ações operacionais de conexões, contatos e mensagens retornam
`null` em caso de sucesso ou uma mensagem em caso de falha; páginas e diálogos usam esse retorno para
mostrar `Alert` ou erro inline sem deixar promises escaparem para uma tela em branco.

Erros estruturais de desenvolvimento, como usar um hook fora do provider esperado, continuam podendo
lançar exceção porque indicam wiring incorreto da aplicação.

Loading de página protegida/autenticação pode continuar em tela cheia. Loading de listas, filtros e
tabelas operacionais deve usar skeletons com animação `pulse`, preferindo componentes compartilhados em
`web/src/components/skeleton/index.tsx` e wrappers por página em `pages/<page>/skeleton.tsx`.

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

As rules atuais cobrem:

- `clients/{userId}`: acesso permitido apenas ao usuário autenticado dono do documento.
- `connections/{connectionId}`: read/create/update/delete permitido apenas quando `clientId` pertence
  ao usuário autenticado, com create/update restritos a `clientId`, `name`, `createdAt` e `updatedAt`.
- `contacts/{contactId}`: read/create/update/delete permitido apenas quando `clientId` pertence ao
  usuário autenticado; create/update aceitam somente `clientId`, `connectionId`, `name`, `phone`,
  `createdAt` e `updatedAt`, validam nome/telefone e exigem que `connectionId` aponte para uma conexão
  do mesmo usuário.
- `messages/{messageId}`: read/delete permitido apenas para mensagens do usuário autenticado;
  create/update validam `clientId`, `connectionId`, até 9 `contactIds`, `text`, status, timestamps e
  imutabilidade. Mensagens `scheduled` podem ser editadas ou canceladas; mensagens `sent` e `cancelled`
  ficam somente leitura, exceto exclusão confirmada.

O fallback continua bloqueando qualquer coleção sem rule explícita.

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
- `ProtectedRoute`, em `web/src/components/protected-route/index.tsx`, protege `/app/*`, aguarda a restauração da sessão e redireciona usuários não
  autenticados para `/auth`.
- `AppLayout`, em `web/src/layout/app-layout.tsx`, expõe logout para usuários autenticados.

Após login, cadastro ou restauração de sessão, o app garante de forma idempotente o documento
top-level `clients/{uid}` por meio de `web/src/lib/clients.ts`. O id do documento é o `uid` do Firebase
Auth; o documento de cliente não duplica esse valor em `clientId`. O campo `clientId` permanece
obrigatório para documentos operacionais futuros em `connections`, `contacts` e `messages`.

As regras versionadas em `firestore.rules` permitem que um usuário autenticado leia e escreva apenas o
próprio `clients/{uid}`, suas próprias conexões em `connections`, seus próprios contatos em `contacts`
e suas próprias mensagens em `messages`, com validação cruzada de conexão/contatos para preservar
isolamento SaaS.

## Variáveis De Ambiente

Usar `.env` no app `web/`, baseado em `.env.example`, para todas as configurações públicas do Firebase
Web SDK. Consulte `docs/firebase-setup.md`.

Não commitar `.env` real.

Validar a presença/formato das variáveis relevantes com Zod no módulo de configuração do frontend.
