# Tasks: Processador De Mensagens Agendadas

**Input**: `specs/007-scheduled-message-processor/spec.md` e
`specs/007-scheduled-message-processor/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Baseline And Safety Checks

- [x] T001 Registrar a árvore atual de Functions e artefatos afetados com
  `rg --files functions/src functions package.json firebase.json firestore.indexes.json docs specs/007-scheduled-message-processor`.
- [x] T002 Rodar `npm.cmd run lint` em `functions` para validar baseline antes das mudanças.
- [x] T003 Rodar `npm.cmd run build` em `functions` para validar baseline antes das mudanças.
- [x] T004 Revisar `functions/src/index.ts` e registrar que não há Function real exportada ainda.
- [x] T005 Rodar busca inicial por escopo proibido:
  `rg "onRequest|onCall|https|webhook|provider|channel|template|attachment|failure|attempts|sentPayload|clients/.*/messages|connections/.*/messages|contacts/.*/messages" functions firestore.indexes.json docs specs`.

## Phase 2 - Functions Test Harness

- [x] T006 Definir a estratégia local de testes unitários em `functions/package.json`, sem depender da
  Firebase CLI.
- [x] T007 Adicionar script `test` em `functions/package.json` se ainda não existir.
- [x] T008 Garantir que o runner escolhido consiga executar testes TypeScript/NodeNext ou testes
  compilados compatíveis com o scaffold atual.
- [x] T009 Criar teste placeholder mínimo ou harness inicial para validar que `npm.cmd run test` funciona
  antes da lógica real.
- [x] T010 Rodar `npm.cmd run test` em `functions` e confirmar que o harness passa.

## Phase 3 - Processor Contract And Unit Tests

- [x] T011 Criar `functions/src/scheduled-message-processor.test.ts`.
- [x] T012 Escrever teste para processar mensagem `scheduled` vencida em `sent`, atualizando somente
  `status`, `sentAt` e `updatedAt`.
- [x] T013 Escrever teste para preservar `clientId`, `connectionId`, `contactIds`, `text`, `scheduledAt`
  e `createdAt`.
- [x] T014 Escrever teste para ignorar mensagem `scheduled` futura.
- [x] T015 Escrever teste para ignorar mensagem `cancelled` vencida.
- [x] T016 Escrever teste para ignorar mensagem já `sent`.
- [x] T017 Escrever teste para ignorar mensagem com `scheduledAt` ausente ou inválido.
- [x] T018 Escrever teste para limitar a execução a 100 candidatas.
- [x] T019 Escrever teste para revalidação/idempotência quando uma mensagem candidata deixa de estar
  `scheduled` antes da atualização.
- [x] T020 Escrever teste para continuar processamento quando uma atualização individual falha e reportar
  contador `failed`.

## Phase 4 - Processor Module

- [x] T021 Criar `functions/src/scheduled-message-processor.ts`.
- [x] T022 Definir tipos mínimos `ScheduledMessageCandidate`, `ProcessScheduledMessagesResult` e
  `ScheduledMessageStore` ou adapter equivalente.
- [x] T023 Implementar função testável `processDueScheduledMessages(store, now, limit)` com default de
  limite 100.
- [x] T024 Implementar validação defensiva de `scheduledAt` antes de comparar com `now`.
- [x] T025 Implementar contadores de `candidates`, `processed`, `skipped` e `failed`.
- [x] T026 Garantir que o módulo não importe código de `web/` nem dependa de componentes/UI.
- [x] T027 Rodar `npm.cmd run test` em `functions` para validar os testes do processador.

## Phase 5 - Firestore Admin Adapter

- [x] T028 Inicializar Firebase Admin SDK de forma segura para Functions, evitando inicialização
  duplicada em ambiente de teste.
- [x] T029 Implementar adapter Firestore que consulta `messages` com `status == "scheduled"`,
  `scheduledAt <= now`, ordenação `scheduledAt` ASC e `limit(100)`.
- [x] T030 Implementar atualização por transação ou transaction-style update que relê o documento antes
  de marcar como enviado.
- [x] T031 Na revalidação de atualização, confirmar que o documento ainda existe, ainda está
  `scheduled`, tem `scheduledAt` válido e `scheduledAt <= now`.
- [x] T032 Atualizar somente `status: "sent"`, `sentAt` e `updatedAt` no adapter.
- [x] T033 Ignorar documentos removidos, futuros, cancelados, enviados ou inválidos sem derrubar a
  execução inteira.
- [x] T034 Evitar logs de texto da mensagem, telefone ou dados sensíveis; logs devem focar contadores e,
  se necessário, ids técnicos.

## Phase 6 - Scheduled Function Export

- [x] T035 Atualizar `functions/src/index.ts` para exportar uma Function agendada
  `processScheduledMessages`.
- [x] T036 Configurar a frequência inicial da Function para 1 minuto.
- [x] T037 Configurar região `southamerica-east1` se compatível com o trigger usado e o setup do projeto.
- [x] T038 Integrar a Function exportada ao módulo `processDueScheduledMessages` e ao adapter Firestore.
- [x] T039 Adicionar logs estruturados de início/fim com contadores retornados pelo processador.
- [x] T040 Garantir que `functions/src/index.ts` não exporte `onRequest`, `onCall`, endpoint HTTP,
  callable pública ou trigger manual para esta fatia.

## Phase 7 - Indexes And Deploy Configuration

- [x] T041 Atualizar `firestore.indexes.json` adicionando índice composto de `messages` com `status` ASC
  e `scheduledAt` ASC.
- [x] T042 Preservar os índices existentes de `connections`, `contacts` e `messages` usados pela UI.
- [x] T043 Registrar em `docs/firebase-setup.md` que validação/deploy real da fatia exige publicar
  Firestore indexes e Functions.

## Phase 8 - Regression And Full Validation

- [x] T044 Rodar `npm.cmd run test` em `functions`.
- [x] T045 Rodar `npm.cmd run lint` em `functions`.
- [x] T046 Rodar `npm.cmd run build` em `functions`.
- [x] T047 Rodar busca para garantir ausência de provider/canal/template/anexo/falha/payload:
  `rg "webhook|provider|channel|template|attachment|failure|attempts|sentPayload|SMS|WhatsApp|email" functions`.
- [x] T048 Rodar busca para garantir ausência de endpoint manual:
  `rg "onRequest|onCall|https" functions/src`.
- [x] T049 Rodar busca para garantir ausência de subcoleções de mensagens:
  `rg "clients/.*/messages|connections/.*/messages|contacts/.*/messages|collection\\(.*clients.*messages|collection\\(.*connections.*messages" functions web/src firestore.rules docs specs`.
- [x] T050 Confirmar que `firestore.indexes.json` contém `messages` com `status` ASC e `scheduledAt`
  ASC.
- [ ] T051 Se Firebase CLI/Emulator Suite estiver disponível, rodar smoke com emulador para uma mensagem
  vencida, uma futura, uma cancelada e uma já enviada.
- [x] T052 Se Firebase CLI/Emulator Suite não estiver disponível, registrar a limitação explícita em
  `docs/handoff.md`.

## Phase 9 - Documentation And Closeout

- [x] T053 Atualizar `docs/architecture.md` com a estrutura final de Functions e o padrão de processor
  agendado testável.
- [x] T054 Atualizar `docs/domain-model.md` com o comportamento automático: `scheduled` vencida vira
  `sent`; `cancelled` e `sent` são ignoradas.
- [x] T055 Atualizar `docs/firebase-setup.md` com deploy/índice da Function agendada e observação sobre
  Scheduler/Functions.
- [x] T056 Atualizar `docs/handoff.md` com status final, validações executadas, limitação de emulador se
  existir e observação sobre deploy de Firestore/Functions.
- [x] T057 Atualizar `docs/roadmap.md` marcando a Function de agendamento como implementada ou pendente
  de validação real.
- [x] T058 Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: validação real/deploy,
  polish responsivo ou preparação final do desafio conforme resultado.
- [x] T059 Registrar no final da implementação arquivos criados/alterados, validações executadas e
  qualquer limitação restante.

## Dependency Notes

- T006-T010 devem vir antes dos testes específicos do processador.
- T011-T020 devem ser escritos antes ou junto do módulo T021-T026.
- T021-T027 devem vir antes do adapter Firestore e da Function exportada.
- T028-T034 devem vir antes de T035-T040.
- T041-T043 devem acontecer antes da validação final e do closeout.
- T044-T050 são validações obrigatórias antes de reportar implementação concluída.
- T051-T052 são condicionais ao ambiente, mas uma delas deve ser registrada.
- T053-T058 são obrigatórias antes do relatório final da implementação.
