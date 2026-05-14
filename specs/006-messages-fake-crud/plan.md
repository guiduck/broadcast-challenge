# Implementation Plan: CRUD De Mensagens Fake

**Branch**: `006-messages-fake-crud`
**Spec**: `specs/006-messages-fake-crud/spec.md`
**Status**: Tasks Generated
**Date**: 2026-05-14

## Summary

Implementar a terceira entidade operacional do Broadcast Hub: CRUD realtime de mensagens fake em
Firestore, vinculadas a uma conexão própria por `connectionId`, a contatos próprios por `contactIds`,
isoladas por `clientId` e limitadas aos campos mínimos do desafio.

A fatia substitui o placeholder de `/app/messages` por uma tela operacional com seleção de conexão,
filtro por status, lista realtime, envio fake imediato, agendamento, edição/cancelamento de mensagens
agendadas e exclusão confirmada. A implementação não antecipa a Firebase Function que transforma
agendamentos vencidos em enviados; essa rotina continua em spec futura.

## Technical Context

- Frontend: React 19 + TypeScript + Vite em `web/`
- UI: Material UI 7 e Tailwind CSS
- Forms: React Hook Form + Zod resolver
- Auth: Firebase Auth consumido via `useAuth`
- Existing realtime dependencies: `useConnections`, `useContacts`, `connections-service` e
  `contacts-service`
- Persistence: Firestore Web SDK com `onSnapshot`
- Rules: `firestore.rules`
- Indexes: `firestore.indexes.json`
- Tests: Vitest + Testing Library
- Naming: arquivos/pastas em kebab-case; identificadores TypeScript em inglês idiomático

## Constitution Check

- Escopo enxuto: somente CRUD de mensagens fake; sem envio real, templates, canais extras, anexos,
  rascunhos, falhas, analytics avançado ou Function automática.
- UI em português/código em inglês: labels como "Mensagens", "Nova mensagem", "Agendada", "Enviada" e
  "Cancelada"; campos internos `clientId`, `connectionId`, `contactIds`, `text`, `status`,
  `scheduledAt`, `sentAt`, `createdAt`, `updatedAt`.
- Firebase e isolamento SaaS: coleção top-level `messages`, sem subcoleções, filtrada por `clientId` e
  `connectionId` e bloqueada por rules.
- Realtime: listagem com listener Firestore e cleanup no hook.
- Closeout: atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.

## Planning Correction

A clarificação original limitava `contactIds` a 10 contatos por mensagem. Durante o planejamento, esse
limite foi reduzido para 9 contatos por mensagem porque Firestore Rules têm limite de 10 chamadas
`get()`/`exists()` por avaliação de escrita simples. A validação forte desta fatia precisa consultar a
conexão própria e cada contato selecionado; portanto, `1 connection + 9 contacts = 10` mantém a ruleset
dentro do limite sem enfraquecer o isolamento SaaS.

## Current Structure

```text
web/src/
  hooks/
    use-connections.ts
    use-connections.test.ts
    use-contacts.ts
    use-contacts.test.ts
  pages/
    contacts/
      contact-dialog.tsx
      contact-dialog.test.tsx
      delete-contact-dialog.tsx
      index.tsx
      index.test.tsx
    messages/
      index.tsx
  services/
    connections-service.ts
    contacts-service.ts
  types/
    connection.ts
    contact.ts
  utils/
    firestore-date.ts
    validators/
      connection-validators.ts
      contact-validators.ts

firestore.rules
firestore.indexes.json
```

`/app/messages` ainda é placeholder. `messages` permanece bloqueada pelo fallback de `firestore.rules`
até esta spec adicionar regras explícitas.

## Target Structure

```text
web/src/
  hooks/
    use-connections.ts
    use-contacts.ts
    use-messages.ts
    use-messages.test.ts
  pages/
    messages/
      delete-message-dialog.tsx
      index.tsx
      index.test.tsx
      message-dialog.tsx
      message-dialog.test.tsx
  services/
    messages-service.ts
    messages-service.test.ts
  types/
    message.ts
  utils/
    validators/
      message-validators.test.ts
      message-validators.ts

firestore.rules
firestore.indexes.json
```

Notes:

- Page subcomponents stay inside `pages/messages`.
- `use-messages.ts` owns message subscription state and action loading state.
- `messages-service.ts` owns Firestore SDK calls and mapping between Firestore docs and app types.
- The page may reuse `useConnections` and `useContacts` for selector data; do not duplicate those
  service layers.
- No barrel files.

## Data Model And Contracts

### Firestore Collection

Top-level collection:

- `messages`

Document fields:

- `clientId`: string, equal to authenticated `uid`
- `connectionId`: string, id of a `connections` document owned by the same `clientId`
- `contactIds`: string array, 1-9 contact document ids, all owned by the same `clientId` and same
  `connectionId`
- `text`: string, trimmed, required, max 500 characters
- `status`: `"scheduled" | "sent" | "cancelled"`
- `scheduledAt`: Firestore timestamp for scheduled messages, otherwise `null`
- `sentAt`: Firestore timestamp for sent messages, otherwise `null`
- `createdAt`: Firestore server timestamp
- `updatedAt`: Firestore server timestamp

No subject, channel, template, attachment, draft, failure or analytics fields in this fatia.

### TypeScript Types

`web/src/types/message.ts` should define at least:

- `MessageStatus`
- `Message`
- `MessageInput`
- `MessageFormValues`
- `MessageDeliveryMode`
- `MessageMutationState` if useful for the hook

Keep Firestore SDK types out of page components.

### Validator

`web/src/utils/validators/message-validators.ts`:

- trims `text`
- requires at least one non-space character
- limits `text` to 500 characters
- requires `connectionId`
- requires `contactIds` length from 1 to 9
- rejects duplicate `contactIds`
- supports delivery mode `"send-now"` and `"schedule"`
- requires valid future `scheduledAt` for scheduled messages
- clears `scheduledAt` for send-now values before persistence
- exports values/types needed by React Hook Form

### Firestore Queries

List query:

- collection: `messages`
- filters:
  - `where("clientId", "==", user.uid)`
  - `where("connectionId", "==", selectedConnectionId)`
  - optional `where("status", "==", selectedStatus)` for status filters
- order: sort in service memory by operational date descending, preferring `scheduledAt`, then `sentAt`,
  then `createdAt`

Sorting in memory follows the current `connections` and `contacts` pattern and keeps local development
less dependent on composite index availability. `firestore.indexes.json` should still include indexes
for the query shapes expected by validation/deploy.

## Implementation Phases

### Phase 1 - Types And Validator

- Add `web/src/types/message.ts`.
- Add `web/src/utils/validators/message-validators.ts`.
- Add validator tests covering:
  - trim for `text`
  - empty/space-only `text`
  - max 500 chars for `text`
  - missing `connectionId`
  - empty `contactIds`
  - more than 9 `contactIds`
  - duplicate `contactIds`
  - send-now mode requiring no schedule date
  - scheduled mode requiring valid future date
  - status values limited to `scheduled`, `sent`, `cancelled`

### Phase 2 - Firestore Messages Service

- Add `web/src/services/messages-service.ts` with:
  - `subscribeToMessages(userId, connectionId, status, handlers)`
  - `createScheduledMessage(userId, input)`
  - `createSentMessage(userId, input)`
  - `updateScheduledMessage(messageId, userId, input)`
  - `cancelScheduledMessage(messageId)`
  - `deleteMessage(messageId)`
  - `mapMessageDocument(...)`
- Query only top-level `messages`.
- Filter by `clientId` and `connectionId`; add `status` filter only when selected.
- Persist only allowed message fields.
- Use `serverTimestamp()` for `createdAt`, `updatedAt` and send-now `sentAt`.
- Use a Firestore `Timestamp` for scheduled `scheduledAt`.
- Keep service functions free of React state and UI copy.
- Add mapper/helper tests for timestamp conversion, fallback values and sort order.

### Phase 3 - Realtime Messages Hook

- Add `web/src/hooks/use-messages.ts`.
- Use `useAuth` plus selected `connectionId` and optional status filter arguments.
- Use reducer or compact state object for:
  - `messages`
  - initial/realtime loading
  - action loading for create/update/cancel/delete
  - error message
- Subscribe only when authenticated user and selected connection exist.
- Cleanup `onSnapshot` subscription on unmount, user change, selected connection change or status change.
- Do not use optimistic updates; wait for Firestore/listener confirmation.
- Refuse create/update/cancel/delete when there is no authenticated user.
- Map service errors to Portuguese user-facing messages, keeping SDK details out of UI.
- Add focused hook tests with mocked messages service if stable.

### Phase 4 - Messages Page UI

- Replace placeholder in `web/src/pages/messages/index.tsx`.
- Consume `useConnections` to populate the connection selector.
- Consume `useContacts(selectedConnectionId)` to populate contact selection for the message dialog.
- Validate the current connection against owned connections before subscribing to messages.
- Build operational page with:
  - heading "Mensagens"
  - helper copy in Portuguese
  - connection selector
  - segmented/status filter for "Todas", "Agendadas", "Enviadas" and "Canceladas"
  - "Nova mensagem" primary action
  - no-connections state with CTA to `/app/connections`
  - no-contacts state with CTA to `/app/contacts?connectionId=<selectedConnectionId>`
  - empty messages state for selected connection/status
  - loading state
  - error alert
  - list/table/card rows for messages
  - edit action only for `scheduled`
  - cancel action only for `scheduled`
  - delete action for all statuses with confirmation
- Add `message-dialog.tsx` for create/edit with React Hook Form + Zod resolver.
- Add `delete-message-dialog.tsx` for confirmation before deletion.
- Keep creation/editing in a dialog inside `/app/messages`; do not add a compose route.
- Keep visual language aligned with current app shell and prototype density: operational, not marketing.
- Add page/component tests for connection/status filters, no-connections/no-contacts states,
  create-send-now, create-scheduled, edit scheduled, hidden actions for sent/cancelled and delete
  confirmation using mocked hooks.

### Phase 5 - Firestore Rules And Indexes

- Preserve existing `clients`, `connections` and `contacts` rules.
- Add helpers for message field validation:
  - allowed fields: `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`,
    `sentAt`, `createdAt`, `updatedAt`
  - required fields on create
  - `text` string 1-500 chars
  - `contactIds` list with 1-9 string ids
  - statuses limited to `scheduled`, `sent`, `cancelled`
  - timestamps consistent with scheduled vs sent messages
- Add helpers that validate:
  - `connectionId` points to an owned connection
  - each `contactIds[index]` that exists points to an owned contact with the same `connectionId`
  - validation remains finite and guarded by list size checks
- Add `messages/{messageId}` rules:
  - read only when `resource.data.clientId == request.auth.uid`
  - create only when `request.resource.data.clientId == request.auth.uid`
  - create only when `connectionId` and all `contactIds` pass ownership checks
  - create scheduled messages with `status == "scheduled"`, `scheduledAt` present/future and `sentAt`
    null
  - create sent messages with `status == "sent"`, `sentAt == request.time` and `scheduledAt` null
  - update only when existing and requested `clientId` both equal `request.auth.uid`
  - update editable fields only for existing `status == "scheduled"`
  - update scheduled messages may change only `text`, `contactIds`, `scheduledAt` and `updatedAt`
  - cancel scheduled messages by changing `status` to `cancelled`, preserving immutable fields and
    setting `updatedAt == request.time`
  - deny edits/cancels for existing `sent` or `cancelled`
  - delete only when `resource.data.clientId == request.auth.uid`
- Keep deny fallback for all other collections.
- Add composite indexes for messages query shapes:
  - `clientId` ASC, `connectionId` ASC, `createdAt` DESC
  - `clientId` ASC, `connectionId` ASC, `status` ASC, `createdAt` DESC
- Prefer validation through Firebase Emulator Suite if available; if not available, document review
  coverage and keep rules conservative.

## Rules Design Notes

Rules should use `exists()`/`get()` against `connections/{connectionId}` and `contacts/{contactId}` to
verify ownership. The implementation must account for the Firestore document access call limit:

```text
1 owned connection check + up to 9 owned contact checks = 10 access calls
```

The rules should avoid validating more than 9 contacts, avoid loops that do not exist in the rules
language and avoid trusting client-side filtering alone. UI and service should filter by owned data, but
Firestore rules remain the final barrier.

## Integration And Regression Checks

- Ensure `/app/messages` still lives behind `ProtectedRoute`.
- Ensure direct `/messages` redirect still reaches `/app/messages`.
- Ensure existing `/app/connections` and `/app/contacts` tests and behavior still pass.
- Confirm message creation cannot use contacts from another connection.
- Confirm message creation cannot use a connection from another client.
- Search for prohibited paths:
  - `clients/{uid}/messages`
  - `connections/{connectionId}/messages`
  - `contacts/{contactId}/messages`
  - nested Firestore path usage for messages
- Confirm no React Query, Axios or REST API is introduced.
- Confirm no Function scheduling behavior appears in this fatia.
- Confirm contact and connection product models remain unchanged.

## Validation

Frontend:

- `web`: `npm.cmd run test`
- `web`: `npm.cmd run typecheck`
- `web`: `npm.cmd run build`

Focused tests during implementation:

- message validator tests
- messages service mapper/helper tests
- `use-messages` hook tests
- messages page/dialog tests
- regression tests for connections and contacts if shared selectors/hooks are touched

Rules/index checks:

- Validate Firestore rules with emulator if available.
- If emulator is not available, perform explicit rules review and record that limitation in handoff.
- Confirm `firestore.indexes.json` contains the messages composite indexes.

Search checks:

- `rg "clients/.*/messages|connections/.*/messages|contacts/.*/messages|collection\\(.*clients.*messages|collection\\(.*connections.*messages|React Query|axios" web/src firestore.rules docs specs`
- `rg "subject|template|channel|attachment|draft|failed|failure|analytics|provider|webhook" web/src/types web/src/services web/src/pages/messages`
- `rg --files web/src/pages/messages web/src/services web/src/hooks web/src/types web/src/utils/validators`

Manual smoke if dev server and Firebase/Firestore are available:

- `/app/messages`
- `/messages`
- no-connections state
- no-contacts state for selected connection
- select connection
- create sent fake message
- create scheduled message
- edit scheduled message text, contacts and schedule
- cancel scheduled message
- verify sent/cancelled messages do not show edit/cancel actions
- cancel delete
- confirm delete
- switch status filters
- refresh/reopen page and verify persisted realtime state

## Data, Contract, Security And Deploy Impacts

- Adds top-level `messages` collection.
- Adds tenant-scoped Firestore rules for `messages`.
- Adds composite indexes for message list query shapes.
- Keeps `clients`, `connections` and `contacts` behavior intact.
- No Functions changes.
- No Storage changes.
- No Auth provider changes.
- No public route contract changes; direct `/messages` redirect remains.
- Firebase deploy impact: `firebase deploy --only firestore` may be needed for rules/indexes, and later
  hosting deploy for UI.

## Risks And Mitigations

- **Rules access call limit**: cap `contactIds` at 9 so connection plus contacts validation stays within
  10 access calls.
- **Cross-tenant connection/contact spoofing**: verify referenced connection and contacts in Firestore
  rules using `exists()`/`get()`.
- **Composite index missing**: add indexes for `clientId` + `connectionId` and status-filtered query
  shapes.
- **Timestamp semantics drift**: validators/service/rules must keep `scheduledAt` and `sentAt`
  mutually consistent for scheduled vs sent messages.
- **Immutable history drift**: rules must prevent edits/cancels for `sent` and `cancelled` messages.
- **Selected connection drift**: when connections load or change, validate the selected id against owned
  connections before subscribing.
- **Contact list drift**: when selected connection changes, reset selected contacts in the dialog.
- **Listener leak**: hook must return unsubscribe from `useEffect`.
- **Scope creep**: no real provider, Function scheduler, templates, channels, subject, attachments,
  drafts, failures, dashboard analytics or team permissions.
- **Testing Firestore SDK directly is brittle**: test validators, mappers and UI behavior with mocks;
  rely on emulator or explicit rules review for security behavior.

## Documentation Closeout

Implementation must update affected docs and always update:

- `docs/architecture.md`
- `docs/domain-model.md`
- `docs/firebase-setup.md`
- `docs/handoff.md`
- `docs/roadmap.md`
- `docs/next-spec-prompt.md`

## Post-Plan Next Step

Implement `specs/006-messages-fake-crud/tasks.md` with `/speckit-implement`, following task order so
types/validators, service/hook, UI, rules/indexes, validation and documentation closeout are completed
in small, verifiable groups.
