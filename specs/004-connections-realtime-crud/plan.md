# Implementation Plan: CRUD Realtime De Conexões

**Branch**: `004-connections-realtime-crud`
**Spec**: `specs/004-connections-realtime-crud/spec.md`
**Status**: Planned
**Date**: 2026-05-14

## Summary

Implementar a primeira entidade operacional real do Broadcast Hub: CRUD realtime de conexões em
Firestore, isolado por `clientId` e limitado ao campo de produto `name`. A fatia substitui o placeholder
de `/app/connections` por uma tela operacional com lista realtime, criação, edição e exclusão com
confirmação, mantendo o escopo pequeno e sem puxar contatos ou mensagens.

A implementação deve seguir a arquitetura atual: integração Firestore em `services`, estado realtime em
hook, validação Zod em `utils/validators`, tipos compartilhados em `types`, UI na pasta da página e
tests colocalizados.

## Technical Context

- Frontend: React 19 + TypeScript + Vite em `web/`
- UI: Material UI 7 e Tailwind CSS
- Forms: React Hook Form + Zod resolver
- Auth: Firebase Auth consumido via `useAuth`
- Persistence: Firestore Web SDK com `onSnapshot`
- Rules: `firestore.rules`
- Tests: Vitest + Testing Library
- Naming: arquivos/pastas em kebab-case; identificadores TypeScript em inglês idiomático

## Constitution Check

- Escopo enxuto: somente conexões; sem contatos, mensagens, envio, agendamento, cascade ou campos
  extras.
- UI em português/código em inglês: labels como "Nome", "Nova conexão" e mensagens de erro em
  português; campos internos `clientId`, `name`, `createdAt`, `updatedAt`.
- Firebase e isolamento SaaS: coleção top-level `connections`, sem subcoleções, filtrada por
  `clientId` e bloqueada por rules.
- Realtime: listagem com listener Firestore e cleanup no hook.
- Closeout: atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.

## Current Structure

```text
web/src/
  pages/
    connections/
      index.tsx
  services/
    auth-service.ts
  hooks/
    use-auth.ts
    use-auth-session.ts
  types/
    auth.ts
  utils/
    validators/
      auth-validators.ts
      env-validators.ts

firestore.rules
firestore.indexes.json
```

Important note: `firestore.rules` currently contains the Firebase init temporary open rule. This plan
must replace that scaffold rule with explicit tenant-isolated rules for `clients` and `connections`.

## Target Structure

```text
web/src/
  hooks/
    use-auth.ts
    use-auth-session.ts
    use-connections.ts
    use-connections.test.ts
  pages/
    connections/
      connection-dialog.tsx
      connection-dialog.test.tsx
      delete-connection-dialog.tsx
      index.tsx
      index.test.tsx
  services/
    auth-service.ts
    connections-service.ts
  types/
    auth.ts
    connection.ts
  utils/
    validators/
      auth-validators.ts
      connection-validators.test.ts
      connection-validators.ts
      env-validators.ts

firestore.rules
firestore.indexes.json
```

Notes:

- Page subcomponents stay inside `pages/connections`.
- `use-connections.ts` owns subscription state and action loading state.
- `connections-service.ts` owns Firestore SDK calls and mapping between Firestore docs and app types.
- No barrel files.

## Data Model And Contracts

### Firestore Collection

Top-level collection:

- `connections`

Document fields:

- `clientId`: string, equal to authenticated `uid`
- `name`: string, trimmed, 1-80 chars
- `createdAt`: Firestore server timestamp
- `updatedAt`: Firestore server timestamp

No uniqueness constraint on `name` in this fatia.

### TypeScript Types

`web/src/types/connection.ts` should define at least:

- `Connection`
- `ConnectionFormValues`
- `ConnectionInput`
- `ConnectionMutationState` if useful for the hook

Keep Firestore SDK types out of page components.

### Validator

`web/src/utils/validators/connection-validators.ts`:

- trims `name`
- requires at least one non-space character
- limits `name` to 80 characters
- exports values/types needed by React Hook Form

### Firestore Query

List query:

- collection: `connections`
- filter: `where("clientId", "==", user.uid)`
- order: `orderBy("createdAt", "desc")`

This query may require a composite index for `clientId ASC, createdAt DESC`; include it in
`firestore.indexes.json` if Firestore requires it or if validation confirms the need.

## Implementation Phases

### Phase 1 - Types, Validator And Service

- Add `web/src/types/connection.ts`.
- Add `web/src/utils/validators/connection-validators.ts`.
- Add validator tests for trimming, required name and 80-char max.
- Add `web/src/services/connections-service.ts` with pure-ish wrapper functions:
  - `subscribeToConnections(userId, handlers)`
  - `createConnection(userId, input)`
  - `updateConnection(connectionId, userId, input)`
  - `deleteConnection(connectionId)`
  - Firestore document mapper with defensive timestamp handling.
- Keep service functions free of React state and UI copy.

### Phase 2 - Realtime Hook

- Add `web/src/hooks/use-connections.ts`.
- Use `useReducer` or a compact state object to manage:
  - `connections`
  - initial/realtime loading
  - action loading for create/update/delete
  - error message
- Subscribe only when authenticated user exists.
- Cleanup `onSnapshot` subscription on unmount or user change.
- Do not use optimistic updates; wait for Firestore/listener confirmation.
- Map service errors to Portuguese user-facing messages inside hook or page-level helper, keeping SDK
  details out of UI.
- Add focused hook tests if mocking Firestore service remains lightweight; otherwise cover behavior via
  page tests and service mapper tests.

### Phase 3 - Connections Page UI

- Replace placeholder in `web/src/pages/connections/index.tsx`.
- Build an operational page with:
  - heading "Conexões"
  - helper copy in Portuguese
  - "Nova conexão" primary action
  - empty state
  - loading state
  - error alert
  - list/table/card rows for existing connections
  - edit action per connection
  - delete action per connection
- Add `connection-dialog.tsx` for create/edit with React Hook Form + Zod resolver.
- Add `delete-connection-dialog.tsx` for confirmation before deletion.
- Keep visual language aligned with current app shell and prototype density: operational, not marketing.
- Add page/component tests for create/edit dialog behavior, validation, empty state and confirmation
  flow using mocked hook.

### Phase 4 - Firestore Rules And Indexes

- Replace temporary open rules in `firestore.rules`.
- Preserve `clients/{uid}` access for authenticated owner.
- Add `connections/{connectionId}` rules:
  - authenticated users can read documents where `resource.data.clientId == request.auth.uid`
  - authenticated users can create only if `request.resource.data.clientId == request.auth.uid`
  - authenticated users can update only if existing and requested `clientId` both equal
    `request.auth.uid`, and only allowed fields are present
  - authenticated users can delete only if `resource.data.clientId == request.auth.uid`
- Deny all other collections until their specs define rules.
- Add composite index for `connections` if needed by `where(clientId) + orderBy(createdAt desc)`.
- Prefer validation through Firebase Emulator Suite if available; if not available, document review
  coverage and keep rules conservative.

### Phase 5 - Integration And Regression Checks

- Ensure `/app/connections` still lives behind `ProtectedRoute`.
- Ensure direct `/connections` redirect still reaches `/app/connections`.
- Search for prohibited paths:
  - `clients/{uid}/connections`
  - nested Firestore path usage for connections
  - extra product fields on `Connection`
- Confirm no React Query, Axios or REST API is introduced.
- Confirm no contacts/messages behavior appears in this fatia.

### Phase 6 - Documentation Closeout

- Update `docs/architecture.md` with the Firestore realtime service/hook pattern once implemented.
- Update `docs/domain-model.md` only if the final implementation clarifies `Connection` details beyond
  current docs.
- Update `docs/firebase-setup.md` if rules/index deploy or emulator validation steps change.
- Update `docs/handoff.md` with final status, validations and remaining risks.
- Update `docs/roadmap.md` with connection CRUD status.
- Update `docs/next-spec-prompt.md` to point to `/speckit-tasks` during planning closeout, and later to
  contacts after implementation.

## Validation

Frontend:

- `web`: `npm.cmd run test`
- `web`: `npm.cmd run typecheck`
- `web`: `npm.cmd run build`

Rules/index checks:

- Validate Firestore rules with emulator if available.
- If emulator is not available, perform explicit rules review and record that limitation in handoff.
- Confirm `firestore.indexes.json` contains any required composite index or document why none is needed.

Search checks:

- `rg "clients/.*/connections|connections/.*/contacts|collection\\(.*clients.*connections|React Query|axios" web/src firestore.rules docs specs`
- `rg "description|company|tags|status|channel" web/src/types web/src/services web/src/pages/connections`
- `rg --files web/src/pages/connections web/src/services web/src/hooks web/src/types web/src/utils/validators`

Manual smoke if dev server is running:

- `/app/connections`
- `/connections`
- empty state
- create connection
- edit connection
- cancel delete
- confirm delete
- refresh/reopen page and verify persisted realtime state

## Data, Contract, Security And Deploy Impacts

- Adds top-level `connections` collection.
- Adds tenant-scoped Firestore rules for `connections`.
- Keeps `clients` collection behavior intact.
- No Functions changes.
- No Storage changes.
- No Auth provider changes.
- No public route contract changes.
- Firebase deploy impact: `firebase deploy --only firestore` may be needed for rules/indexes, and later
  hosting deploy for UI.

## Risks And Mitigations

- **Open scaffold rules remain accidentally active**: replace temporary catch-all with explicit allow
  rules and deny fallback.
- **Composite index missing**: add index for `clientId` + `createdAt desc` if query requires it.
- **Timestamp pending locally**: mapper/hook should tolerate missing `createdAt` and keep stable UI.
- **Listener leak**: hook must return unsubscribe from `useEffect`.
- **Cross-tenant mutation**: service passes `clientId`, but rules enforce tenant ownership as the final
  barrier.
- **Scope creep**: no contacts, messages, cascade, dashboard metrics or extra connection fields.
- **Testing Firestore SDK directly is brittle**: test validators, mappers and UI behavior with mocks;
  rely on emulator or rules review for security behavior.

## Post-Plan Next Step

Generate tasks with `/speckit-tasks` for `specs/004-connections-realtime-crud/plan.md`, ordered so
types/validators, service/hook, UI, rules and documentation closeout are implemented in small,
verifiable groups.
