# Implementation Plan: Processador De Mensagens Agendadas

**Branch**: `007-scheduled-message-processor`
**Spec**: `specs/007-scheduled-message-processor/spec.md`
**Status**: Tasks Generated
**Date**: 2026-05-14

## Summary

Implementar a rotina backend mínima que fecha o ciclo fake de mensagens: uma Firebase Function agendada
que roda inicialmente a cada 1 minuto, encontra até 100 mensagens `scheduled` vencidas em `messages`,
revalida cada documento no momento da atualização e marca as elegíveis como `sent`.

A fatia é exclusivamente backend/operacional. Ela não altera a UI de `/app/messages`, não cria endpoint
HTTP/callable, não integra provedores reais e não adiciona campos ao schema de mensagens.

## Technical Context

- Runtime: Firebase Functions em TypeScript dentro de `functions/`.
- SDKs: `firebase-functions` 7, `firebase-admin` 13.
- Module system: NodeNext, strict TypeScript, output em `functions/lib`.
- Deploy: Firebase Functions via `firebase.json`, com predeploy `lint` e `build`.
- Existing function scaffold: `functions/src/index.ts`.
- Persistence: Firestore Admin SDK contra coleção top-level `messages`.
- Schedule: Firebase Functions v2 scheduler, com frequência inicial a cada 1 minuto.
- Tests: unitários de Functions com módulo de processamento testável e mock/adapter Firestore.
- Validation: `functions`: `npm.cmd run lint`, `npm.cmd run build` e testes que forem adicionados.

## Constitution Check

- Escopo enxuto: apenas processamento fake de mensagens agendadas; sem SMS, WhatsApp, email, webhook,
  provider, templates, canais extras, assunto, anexos, falhas, attempts, payload ou analytics.
- Firebase e isolamento SaaS: usa coleção top-level `messages`, sem subcoleções; preserva `clientId` e
  demais campos de negócio.
- Código em inglês: nomes de funções, arquivos, tipos e campos internos em inglês.
- Estilo funcional: lógica de processamento em funções pequenas e testáveis; sem modelos de domínio
  baseados em classes.
- Closeout obrigatório: docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.

## Current Structure

```text
functions/
  src/
    index.ts
  package.json
  tsconfig.json
  .eslintrc.js

firestore.indexes.json
```

`functions/src/index.ts` contém apenas scaffold e `setGlobalOptions({ maxInstances: 10 })`.

## Target Structure

```text
functions/src/
  index.ts
  scheduled-message-processor.ts
  scheduled-message-processor.test.ts

firestore.indexes.json
```

Notes:

- `index.ts` deve exportar somente a Function agendada e inicializar/admin SDK quando necessário.
- `scheduled-message-processor.ts` deve conter a lógica testável e tipos mínimos.
- Não criar endpoint HTTP, callable ou arquivo frontend.
- Testes ficam no mesmo diretório de Functions enquanto o scaffold não tiver uma pasta de testes
  dedicada.

## Data Model And Contracts

### Input Collection

Coleção top-level:

- `messages`

Candidate query:

- `where("status", "==", "scheduled")`
- `where("scheduledAt", "<=", now)`
- `orderBy("scheduledAt", "asc")`
- `limit(100)`

### Allowed Update

Para cada mensagem ainda elegível, atualizar somente:

- `status`: `"sent"`
- `sentAt`: horário de processamento da Function
- `updatedAt`: horário de processamento da Function

Preservar:

- `clientId`
- `connectionId`
- `contactIds`
- `text`
- `scheduledAt`
- `createdAt`

### Idempotency Contract

Antes de atualizar cada documento, revalidar que:

- o documento ainda existe;
- `status` ainda é `"scheduled"`;
- `scheduledAt` ainda é um timestamp válido;
- `scheduledAt <= now`.

Se qualquer condição falhar, ignorar o documento e registrar contador de ignorado.

## Implementation Phases

### Phase 1 - Functions Test Harness

- Revisar scripts atuais em `functions/package.json`.
- Adicionar script de teste se ainda não existir, preferencialmente `npm run test` executando testes
  unitários TypeScript/JavaScript compatíveis com o scaffold.
- Garantir que a estratégia escolhida não exija Firebase CLI para passar localmente.
- Manter `lint` e `build` existentes.

### Phase 2 - Processor Module

- Criar `functions/src/scheduled-message-processor.ts`.
- Definir tipos mínimos para mensagem candidata e resultado:
  - `ScheduledMessageCandidate`
  - `ProcessScheduledMessagesResult`
  - `ScheduledMessageStore` ou adapter equivalente.
- Implementar função pura/orquestradora, por exemplo `processDueScheduledMessages(store, now, limit)`.
- Validar `scheduledAt` defensivamente antes de comparar.
- Retornar contadores de `candidates`, `processed`, `skipped`, `failed`.
- Não importar UI/frontend nem reutilizar tipos de `web/`.

### Phase 3 - Firestore Admin Adapter

- Implementar adapter que consulta `messages` com status/schedule/limit.
- Implementar atualização com revalidação transacional ou transaction-style update:
  - ler o documento atual;
  - confirmar `status == "scheduled"`;
  - confirmar `scheduledAt <= now`;
  - atualizar apenas `status`, `sentAt`, `updatedAt`.
- Ignorar documentos cancelados, enviados, futuros, removidos ou inválidos.
- Registrar falhas por documento sem derrubar toda a execução, salvo erro fatal de query.

### Phase 4 - Scheduled Function Export

- Atualizar `functions/src/index.ts`.
- Inicializar Firebase Admin SDK uma única vez.
- Exportar Function agendada, por exemplo `processScheduledMessages`.
- Configurar frequência inicial de 1 minuto.
- Definir região alinhada ao projeto quando aplicável (`southamerica-east1`, conforme
  `firebase.json`/Firestore setup).
- Usar logs estruturados com contadores de execução.
- Não expor `onRequest`, callable ou endpoint manual.

### Phase 5 - Indexes And Deploy Config

- Atualizar `firestore.indexes.json` com índice composto para a query da Function:
  - coleção `messages`
  - `status` ASC
  - `scheduledAt` ASC
- Preservar os índices existentes de conexões, contatos e mensagens da UI.
- Registrar em docs que `firebase deploy --only firestore,functions` ou deploy equivalente será
  necessário para validar em ambiente real.

### Phase 6 - Validation And Closeout

- Rodar testes unitários de Functions.
- Rodar `functions`: `npm.cmd run lint`.
- Rodar `functions`: `npm.cmd run build`.
- Se Firebase CLI/Emulator Suite estiver disponível, rodar smoke com emulador para uma mensagem vencida,
  uma futura, uma cancelada e uma já enviada.
- Se Firebase CLI/Emulator Suite não estiver disponível, registrar limitação em `docs/handoff.md`.
- Atualizar docs afetados:
  - `docs/architecture.md`
  - `docs/domain-model.md`
  - `docs/firebase-setup.md`
  - `docs/handoff.md`
  - `docs/roadmap.md`
  - `docs/next-spec-prompt.md`

## Testing Strategy

Unit tests should cover:

- selects only due `scheduled` messages from the adapter boundary;
- processes due scheduled messages into `sent`;
- preserves immutable fields;
- skips `cancelled`;
- skips already `sent`;
- skips future `scheduledAt`;
- skips missing/invalid `scheduledAt`;
- processes at most 100 candidates;
- leaves excess candidates for future executions by relying on query limit;
- revalidates before update so concurrent cancel remains `cancelled`;
- continues after one document update failure and reports failed count.

Emulator/integration smoke, if available:

- seed one due `scheduled` message;
- seed one future `scheduled` message;
- seed one `cancelled` message;
- seed one `sent` message;
- execute the scheduled handler or processor through supported local tooling;
- verify only the due scheduled message becomes `sent`.

## Operational Notes

- The 1-minute frequency is chosen for challenge/demo responsiveness. Cost tuning can be deferred to
  deploy/polish without changing domain behavior.
- A max batch size of 100 keeps one execution bounded and predictable.
- If more than 100 messages are due, they should be processed across future executions.
- Logs should be enough for handoff/debugging but should not include full message text or phone data.
- Firestore Admin SDK bypasses client rules, so the processor must preserve the documented schema and
  tenant fields itself.

## Data, Contract, Security And Deploy Impacts

- Adds one scheduled Firebase Function.
- Adds a Firestore composite index for `messages.status + messages.scheduledAt`.
- Does not change Firestore document schema.
- Does not change Firestore security rules in this fatia unless implementation discovers a deploy-time
  syntax/index issue.
- Does not change frontend routes, hooks, services or UI.
- Requires Functions deploy and Firestore index deploy before real QA.

## Risks And Mitigations

- **Concurrent cancellation**: revalidate inside transaction-style update before marking as `sent`.
- **Overlapping scheduler runs**: idempotent status check prevents double-processing.
- **Large backlog**: limit to 100 and process remaining messages in future runs.
- **Invalid legacy/manual data**: skip invalid `scheduledAt` and log count.
- **Provider scope creep**: no external calls, no provider payload fields, no webhook.
- **CLI unavailable**: rely on unit tests/mocks and document emulator limitation.
- **Index missing**: add `status + scheduledAt` index in the plan and tasks.
- **Sensitive logging**: log counts and ids only when useful; avoid message text/phone content.

## Validation Checklist

- `functions`: `npm.cmd run test` or equivalent test script added by implementation.
- `functions`: `npm.cmd run lint`.
- `functions`: `npm.cmd run build`.
- Search checks:
  - no `onRequest` or callable export for this processor.
  - no provider/webhook/channel/template/attachment/failure fields added.
  - no `clients/{uid}/messages` or other message subcollection paths.
- Firestore index contains `messages` with `status` ASC and `scheduledAt` ASC.
- Emulator smoke if available; handoff limitation if not.

## Documentation Closeout

Implementation must update affected docs and always update:

- `docs/architecture.md`
- `docs/domain-model.md`
- `docs/firebase-setup.md`
- `docs/handoff.md`
- `docs/roadmap.md`
- `docs/next-spec-prompt.md`

## Post-Plan Next Step

Implementar com `/speckit-implement` usando `specs/007-scheduled-message-processor/tasks.md`, mantendo
a ordem: harness de testes, módulo processador, adapter Firestore, Function agendada, índice, validação
e closeout documental.
