# Tasks: CRUD Realtime De Conexões

**Input**: `specs/004-connections-realtime-crud/spec.md` e
`specs/004-connections-realtime-crud/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Baseline And Safety Checks

- [x] T001 Registrar a árvore atual dos módulos afetados com
  `rg --files web/src/pages/connections web/src/services web/src/hooks web/src/types web/src/utils/validators`.
- [x] T002 Rodar `npm.cmd run test` em `web` para validar baseline antes das mudanças.
- [x] T003 Rodar `npm.cmd run typecheck` em `web` para validar baseline antes das mudanças.
- [x] T004 Revisar `firestore.rules` e registrar que a regra aberta temporária do Firebase init deve ser
  substituída nesta implementação.
- [x] T005 Rodar busca inicial por padrões proibidos:
  `rg "clients/.*/connections|connections/.*/contacts|collection\\(.*clients.*connections|React Query|axios" web/src firestore.rules docs specs`.

## Phase 2 - Types And Validators

- [x] T006 Criar `web/src/types/connection.ts` com os tipos `Connection`, `ConnectionInput` e
  `ConnectionFormValues`.
- [x] T007 Criar `web/src/utils/validators/connection-validators.ts` com schema Zod que trima `name`,
  exige pelo menos 1 caractere útil e limita a 80 caracteres.
- [x] T008 Criar `web/src/utils/validators/connection-validators.test.ts` cobrindo trim, nome vazio,
  nome com apenas espaços, limite de 80 caracteres e nome válido.
- [x] T009 Rodar teste focado do validator de conexão.

## Phase 3 - Firestore Connections Service

- [x] T010 Criar `web/src/services/connections-service.ts` com constantes de coleção e helpers
  internos para mapear documentos Firestore para `Connection`.
- [x] T011 Implementar `subscribeToConnections(userId, handlers)` usando coleção top-level
  `connections`, filtro `where("clientId", "==", userId)` e ordenação `orderBy("createdAt", "desc")`.
- [x] T012 Implementar `createConnection(userId, input)` gravando `clientId`, `name`, `createdAt` e
  `updatedAt` com server timestamp.
- [x] T013 Implementar `updateConnection(connectionId, userId, input)` atualizando apenas `name`,
  `clientId` e `updatedAt`, sem adicionar campos extras.
- [x] T014 Implementar `deleteConnection(connectionId)` removendo o documento top-level de `connections`.
- [x] T015 Garantir que o mapper tolere timestamp pendente ou ausente sem quebrar a UI.
- [x] T016 Adicionar teste unitário leve do mapper ou helper puro de `connections-service.ts`, se a
  implementação expuser um ponto testável sem acoplar o teste ao SDK Firestore.

## Phase 4 - Realtime Hook

- [x] T017 Criar `web/src/hooks/use-connections.ts` consumindo `useAuth` e o `connections-service`.
- [x] T018 Implementar estado do hook com reducer ou estado compacto para `connections`, loading
  inicial, loading de ação e erro.
- [x] T019 Garantir que o hook assine o listener apenas quando houver usuário autenticado e faça cleanup
  ao desmontar ou trocar usuário.
- [x] T020 Implementar ações `createConnection`, `updateConnection` e `deleteConnection` no hook sem
  optimistic update.
- [x] T021 Mapear erros do service para mensagens em português sem vazar detalhes crus do SDK na UI.
- [x] T022 Criar `web/src/hooks/use-connections.test.ts` com mocks do service para cobrir assinatura,
  cleanup, create/update/delete e erro, se o teste permanecer simples e estável.
- [x] T023 Rodar teste focado de `use-connections`.

## Phase 5 - Connections Page UI

- [x] T024 Substituir o placeholder em `web/src/pages/connections/index.tsx` por uma tela operacional
  usando `useConnections`.
- [x] T025 Criar `web/src/pages/connections/connection-dialog.tsx` para criar/editar conexão com
  Material UI Dialog, React Hook Form e Zod resolver.
- [x] T026 Criar `web/src/pages/connections/delete-connection-dialog.tsx` para confirmação de exclusão
  em português.
- [x] T027 Exibir estado vazio com CTA "Nova conexão" quando não houver conexões.
- [x] T028 Exibir loading inicial, erro de listener e loading por ação sem optimistic update.
- [x] T029 Renderizar conexões ordenadas pelo hook/service, com ações de editar e excluir por item.
- [x] T030 Manter a UI em português e com densidade operacional compatível com o app shell atual.
- [x] T031 Criar `web/src/pages/connections/connection-dialog.test.tsx` cobrindo validação do nome,
  submit de criação/edição e fechamento.
- [x] T032 Criar ou atualizar `web/src/pages/connections/index.test.tsx` cobrindo estado vazio, abertura
  do diálogo, fluxo de edição, cancelamento de exclusão e confirmação de exclusão com hook mockado.
- [x] T033 Rodar testes focados da página e diálogos de conexões.

## Phase 6 - Firestore Rules And Indexes

- [x] T034 Substituir a regra aberta temporária em `firestore.rules` por rules explícitas para
  `clients/{userId}` e deny fallback.
- [x] T035 Adicionar rules para `connections/{connectionId}` permitindo read/create/update/delete apenas
  quando `clientId` pertencer ao `request.auth.uid`.
- [x] T036 Restringir create/update de `connections` aos campos permitidos `clientId`, `name`,
  `createdAt` e `updatedAt`.
- [x] T037 Garantir nas rules que update não permite trocar `clientId` para outro usuário.
- [x] T038 Adicionar índice composto em `firestore.indexes.json` para `connections` com `clientId` ASC e
  `createdAt` DESC se a query exigir ou se a documentação Firebase indicar necessidade para o padrão.
- [x] T039 Validar rules com Firebase Emulator Suite se disponível; caso não esteja disponível,
  registrar revisão explícita e limitação em `docs/handoff.md`.

## Phase 7 - Regression And Full Validation

- [x] T040 Confirmar que `/app/connections` continua protegido por `ProtectedRoute`.
- [x] T041 Confirmar que a rota direta `/connections` continua redirecionando para `/app/connections`.
- [x] T042 Rodar busca por subcoleções/proibidos:
  `rg "clients/.*/connections|connections/.*/contacts|collection\\(.*clients.*connections|React Query|axios" web/src firestore.rules docs specs`.
- [x] T043 Rodar busca por campos extras proibidos no escopo de conexão:
  `rg "description|company|tags|status|channel" web/src/types web/src/services web/src/pages/connections`.
- [x] T044 Confirmar com `rg --files` que os arquivos novos seguem kebab-case e testes `*.test.ts(x)`.
- [x] T045 Rodar `npm.cmd run test` em `web`.
- [x] T046 Rodar `npm.cmd run typecheck` em `web`.
- [x] T047 Rodar `npm.cmd run build` em `web`.
- [x] T048 Se o dev server estiver rodando, fazer smoke manual de `/app/connections` e `/connections`.
- [x] T049 Se houver Firebase/Firestore local configurado, fazer smoke manual de criar, editar, cancelar
  exclusão, confirmar exclusão e recarregar para validar persistência/realtime.

## Phase 8 - Documentation And Closeout

- [x] T050 Atualizar `docs/architecture.md` com o padrão final de service/hook realtime para Firestore.
- [x] T051 Atualizar `docs/domain-model.md` se a implementação final acrescentar detalhes úteis sobre
  validação/ordenação de `Connection`.
- [x] T052 Atualizar `docs/firebase-setup.md` se rules, indexes ou emulador exigirem instrução nova.
- [x] T053 Atualizar `docs/handoff.md` com status final, validações executadas, limitação de emulador se
  existir e observação sobre deploy de Firestore.
- [x] T054 Atualizar `docs/roadmap.md` marcando CRUD realtime de conexões como implementado ou pendente
  de validação real.
- [x] T055 Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: CRUD realtime de contatos,
  sem implementar mensagens ainda.
- [x] T056 Registrar no final da implementação os arquivos criados/alterados, validações executadas e
  qualquer limitação restante.

## Dependency Notes

- T006-T009 devem vir antes do service, hook e UI.
- T010-T016 devem vir antes do hook.
- T017-T023 devem vir antes da UI operacional.
- T024-T033 dependem do hook e validator.
- T034-T039 podem rodar em paralelo conceitual com UI, mas devem estar concluídas antes da validação
  final.
- T045-T047 só contam como validação final depois das buscas T042-T044 e das rules T034-T039.
- T050-T055 são obrigatórias antes de reportar a implementação como concluída.
