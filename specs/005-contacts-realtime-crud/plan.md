# Implementation Plan: CRUD Realtime De Contatos

**Branch**: `005-contacts-realtime-crud`
**Spec**: `specs/005-contacts-realtime-crud/spec.md`
**Status**: Tasks Generated
**Date**: 2026-05-14

## Summary

Implementar a segunda entidade operacional real do Broadcast Hub: CRUD realtime de contatos em
Firestore, vinculado a uma conexão própria por `connectionId`, isolado por `clientId` e limitado aos
campos de produto `name` e `phone`.

A fatia substitui o placeholder de `/app/contacts` por uma tela operacional com seletor de conexão no
topo, lista realtime ordenada por nome, criação, edição e exclusão com confirmação. O escopo permanece
pequeno: sem mensagens, seleção de contatos para mensagem, envio fake, agendamento, Functions, campos
extras ou cascade delete.

## Technical Context

- Frontend: React 19 + TypeScript + Vite em `web/`
- UI: Material UI 7 e Tailwind CSS
- Forms: React Hook Form + Zod resolver
- Auth: Firebase Auth consumido via `useAuth`
- Existing realtime dependency: `useConnections` e `connections-service`
- Persistence: Firestore Web SDK com `onSnapshot`
- Rules: `firestore.rules`
- Indexes: `firestore.indexes.json`
- Tests: Vitest + Testing Library
- Naming: arquivos/pastas em kebab-case; identificadores TypeScript em inglês idiomático

## Constitution Check

- Escopo enxuto: somente contatos; sem mensagens, envio, agendamento, Functions, cascade, import/export
  ou campos extras.
- UI em português/código em inglês: labels como "Nome", "Telefone", "Novo contato" e mensagens de erro
  em português; campos internos `clientId`, `connectionId`, `name`, `phone`, `createdAt`, `updatedAt`.
- Firebase e isolamento SaaS: coleção top-level `contacts`, sem subcoleções, filtrada por `clientId` e
  `connectionId` e bloqueada por rules.
- Realtime: listagem com listener Firestore e cleanup no hook.
- Closeout: atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.

## Current Structure

```text
web/src/
  hooks/
    use-connections.ts
    use-connections.test.ts
  pages/
    contacts/
      index.tsx
    connections/
      connection-dialog.tsx
      delete-connection-dialog.tsx
      index.tsx
  services/
    connections-service.ts
  types/
    connection.ts
  utils/
    validators/
      connection-validators.ts

firestore.rules
firestore.indexes.json
```

The current contacts page is a placeholder. `contacts` is denied by the fallback rule until this spec
adds explicit rules.

## Target Structure

```text
web/src/
  hooks/
    use-contacts.ts
    use-contacts.test.ts
    use-connections.ts
    use-connections.test.ts
  pages/
    contacts/
      contact-dialog.tsx
      contact-dialog.test.tsx
      delete-contact-dialog.tsx
      index.tsx
      index.test.tsx
    connections/
      connection-dialog.tsx
      delete-connection-dialog.tsx
      index.tsx
  services/
    contacts-service.ts
    contacts-service.test.ts
    connections-service.ts
  types/
    contact.ts
    connection.ts
  utils/
    validators/
      contact-validators.test.ts
      contact-validators.ts
      connection-validators.ts

firestore.rules
firestore.indexes.json
```

Notes:

- Page subcomponents stay inside `pages/contacts`.
- `use-contacts.ts` owns contact subscription state and action loading state.
- `contacts-service.ts` owns Firestore SDK calls and mapping between Firestore docs and app types.
- `useConnections` can be consumed by the contacts page for the selector; no duplicate connection
  service should be created for this page.
- No barrel files.

## Data Model And Contracts

### Firestore Collection

Top-level collection:

- `contacts`

Document fields:

- `clientId`: string, equal to authenticated `uid`
- `connectionId`: string, id of a `connections` document owned by the same `clientId`
- `name`: string, trimmed, 1-80 chars
- `phone`: string, digits only, 10 or 11 digits
- `createdAt`: Firestore server timestamp
- `updatedAt`: Firestore server timestamp

No uniqueness constraint on `name` or `phone` in this fatia.

### TypeScript Types

`web/src/types/contact.ts` should define at least:

- `Contact`
- `ContactInput`
- `ContactFormValues`
- `ContactMutationState` if useful for the hook

Keep Firestore SDK types out of page components.

### Validator

`web/src/utils/validators/contact-validators.ts`:

- trims `name`
- requires at least one non-space character
- limits `name` to 80 characters
- normalizes `phone` by removing non-digits
- requires 10 or 11 phone digits
- exports values/types needed by React Hook Form

### Firestore Queries

List query:

- collection: `contacts`
- filters:
  - `where("clientId", "==", user.uid)`
  - `where("connectionId", "==", selectedConnectionId)`
- order: `orderBy("name", "asc")`

This query is expected to require a composite index for `clientId ASC, connectionId ASC, name ASC`.

Connection selector:

- use existing `useConnections`
- default to the `connectionId` URL query parameter when present and owned by the user
- otherwise default to the first available connection
- if the selected connection is removed, select the next available owned connection or show the no
  connection state

## Implementation Phases

### Phase 1 - Types And Validator

- Add `web/src/types/contact.ts`.
- Add `web/src/utils/validators/contact-validators.ts`.
- Add validator tests covering:
  - trim for `name`
  - empty/space-only `name`
  - max 80 chars for `name`
  - phone mask normalization to digits
  - invalid phone with fewer than 10 digits
  - invalid phone with more than 11 digits
  - valid 10-digit and 11-digit phones

### Phase 2 - Firestore Contacts Service

- Add `web/src/services/contacts-service.ts` with:
  - `subscribeToContacts(userId, connectionId, handlers)`
  - `createContact(userId, connectionId, input)`
  - `updateContact(contactId, userId, connectionId, input)`
  - `deleteContact(contactId)`
  - `mapContactDocument(...)`
- Query only top-level `contacts`.
- Filter by `clientId` and `connectionId`.
- Order by `name` ascending.
- Persist only allowed contact fields.
- Keep service functions free of React state and UI copy.
- Add focused mapper/helper tests if implementation exposes pure testable points without brittle SDK
  coupling.

### Phase 3 - Realtime Contacts Hook

- Add `web/src/hooks/use-contacts.ts`.
- Use `useAuth` plus a selected `connectionId` argument.
- Use reducer or compact state object for:
  - `contacts`
  - initial/realtime loading
  - action loading for create/update/delete
  - error message
- Subscribe only when authenticated user and selected connection exist.
- Cleanup `onSnapshot` subscription on unmount, user change or selected connection change.
- Do not use optimistic updates; wait for Firestore/listener confirmation.
- Map service errors to Portuguese user-facing messages, keeping SDK details out of UI.
- Add focused hook tests with mocked contacts service if the test remains stable.

### Phase 4 - Contacts Page UI

- Replace placeholder in `web/src/pages/contacts/index.tsx`.
- Consume `useConnections` to populate a connection selector at the top.
- Read optional `?connectionId=` with React Router search params.
- Validate the URL-selected connection against the current user's loaded connections before subscribing
  to contacts.
- Keep selector visible even when opened by deep link.
- Build operational page with:
  - heading "Contatos"
  - helper copy in Portuguese
  - connection selector
  - "Novo contato" primary action
  - no-connections state with CTA to `/app/connections`
  - empty contacts state for selected connection
  - loading state
  - error alert
  - list/table/card rows for contacts
  - edit action per contact
  - delete action per contact
- Add `contact-dialog.tsx` for create/edit with React Hook Form + Zod resolver.
- Add `delete-contact-dialog.tsx` for confirmation before deletion.
- Keep visual language aligned with current app shell and prototype density: operational, not marketing.
- Add page/component tests for selector behavior, no-connections CTA, empty state, create/edit dialog,
  phone normalization validation and delete confirmation flow using mocked hooks.

### Phase 5 - Firestore Rules And Indexes

- Preserve existing `clients` and `connections` rules.
- Add helpers for contact field validation:
  - allowed fields: `clientId`, `connectionId`, `name`, `phone`, `createdAt`, `updatedAt`
  - required fields on create
  - `name` string 1-80 chars
  - `phone` string with 10 or 11 digits
- Add `contacts/{contactId}` rules:
  - read only when `resource.data.clientId == request.auth.uid`
  - create only when `request.resource.data.clientId == request.auth.uid`
  - create only when `connectionId` points to an existing `connections/{connectionId}` document whose
    `clientId` equals `request.auth.uid`
  - update only when existing and requested `clientId` both equal `request.auth.uid`
  - update must not move the contact to another user's connection
  - update may keep or change `connectionId` only to a connection owned by the same user
  - delete only when `resource.data.clientId == request.auth.uid`
- Keep deny fallback for all other collections.
- Add composite index for `contacts`:
  - `clientId` ASC
  - `connectionId` ASC
  - `name` ASC
- Prefer validation through Firebase Emulator Suite if available; if not available, document review
  coverage and keep rules conservative.

## Rules Design Notes

Rules should use `exists()`/`get()` against `connections/{connectionId}` to verify contact ownership on
create/update. Example shape for planning:

```text
/databases/$(database)/documents/connections/$(connectionId)
```

The implementation should avoid trusting the client-provided `connectionId` alone. UI and service should
filter by owned connections, but Firestore rules remain the final barrier.

## Integration And Regression Checks

- Ensure `/app/contacts` still lives behind `ProtectedRoute`.
- Ensure direct `/contacts` redirect still reaches `/app/contacts`.
- Ensure existing `/app/connections` tests and behavior still pass.
- Search for prohibited paths:
  - `clients/{uid}/contacts`
  - `connections/{connectionId}/contacts`
  - nested Firestore path usage for contacts
- Confirm no React Query, Axios or REST API is introduced.
- Confirm no messages behavior appears in this fatia.
- Confirm contact model contains no extra product fields.

## Validation

Frontend:

- `web`: `npm.cmd run test`
- `web`: `npm.cmd run typecheck`
- `web`: `npm.cmd run build`

Focused tests during implementation:

- contact validator tests
- contacts service mapper/helper tests
- `use-contacts` hook tests
- contacts page/dialog tests

Rules/index checks:

- Validate Firestore rules with emulator if available.
- If emulator is not available, perform explicit rules review and record that limitation in handoff.
- Confirm `firestore.indexes.json` contains the contacts composite index.

Search checks:

- `rg "clients/.*/contacts|connections/.*/contacts|collection\\(.*clients.*contacts|collection\\(.*connections.*contacts|React Query|axios" web/src firestore.rules docs specs`
- `rg "email|company|tags|status|channel|notes|role|position" web/src/types web/src/services web/src/pages/contacts`
- `rg --files web/src/pages/contacts web/src/services web/src/hooks web/src/types web/src/utils/validators`

Manual smoke if dev server and Firebase/Firestore are available:

- `/app/contacts`
- `/contacts`
- no-connections state
- select connection
- create contact with masked phone and verify persisted digits
- edit contact
- cancel delete
- confirm delete
- open `/app/contacts?connectionId=<owned-id>`
- open `/app/contacts?connectionId=<invalid-id>` and verify safe fallback
- refresh/reopen page and verify persisted realtime state

## Data, Contract, Security And Deploy Impacts

- Adds top-level `contacts` collection.
- Adds tenant-scoped Firestore rules for `contacts`.
- Adds composite index for contact list query.
- Keeps `clients` and `connections` behavior intact.
- No Functions changes.
- No Storage changes.
- No Auth provider changes.
- No public route contract changes; direct `/contacts` redirect remains.
- Firebase deploy impact: `firebase deploy --only firestore` may be needed for rules/indexes, and later
  hosting deploy for UI.

## Risks And Mitigations

- **Cross-tenant connectionId spoofing**: verify referenced connection ownership in Firestore rules using
  `exists()`/`get()`.
- **Composite index missing**: add index for `clientId` + `connectionId` + `name`.
- **Phone validation overreach**: keep MVP rule simple, Brazil-focused and documented: 10 or 11 digits
  after normalization.
- **Selected connection drift**: when connections load or change, validate the selected id against owned
  connections before subscribing.
- **Listener leak**: hook must return unsubscribe from `useEffect`.
- **Scope creep**: no messages, contact selection for message, dashboard metrics, import/export, search,
  tags or extra contact fields.
- **Testing Firestore SDK directly is brittle**: test validators, mappers and UI behavior with mocks;
  rely on emulator or rules review for security behavior.

## Documentation Closeout

Implementation must update affected docs and always update:

- `docs/architecture.md`
- `docs/domain-model.md`
- `docs/firebase-setup.md`
- `docs/handoff.md`
- `docs/roadmap.md`
- `docs/next-spec-prompt.md`

## Post-Plan Next Step

Implement `specs/005-contacts-realtime-crud/tasks.md` with `/speckit-implement`, following task order so
types/validators, service/hook, UI, rules/indexes, validation and documentation closeout are completed
in small, verifiable groups.
