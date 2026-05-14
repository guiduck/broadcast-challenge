# Tasks: CRUD De Mensagens Fake

**Input**: `specs/006-messages-fake-crud/spec.md` e
`specs/006-messages-fake-crud/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Baseline And Safety Checks

- [x] T001 Registrar a árvore atual dos módulos afetados com
  `rg --files web/src/pages/messages web/src/pages/contacts web/src/pages/connections web/src/services web/src/hooks web/src/types web/src/utils/validators`.
- [x] T002 Rodar `npm.cmd run test` em `web` para validar baseline antes das mudanças.
- [x] T003 Rodar `npm.cmd run typecheck` em `web` para validar baseline antes das mudanças.
- [x] T004 Revisar `firestore.rules` e registrar que `messages` ainda está bloqueada pelo fallback até
  esta implementação adicionar rules explícitas.
- [x] T005 Rodar busca inicial por padrões proibidos:
  `rg "clients/.*/messages|connections/.*/messages|contacts/.*/messages|collection\\(.*clients.*messages|collection\\(.*connections.*messages|React Query|axios" web/src firestore.rules docs specs`.

## Phase 2 - Types And Validators

- [x] T006 Criar `web/src/types/message.ts` com os tipos `MessageStatus`, `Message`,
  `MessageInput`, `MessageFormValues`, `MessageDeliveryMode` e `MessageMutationState` se útil para o
  hook.
- [x] T007 Definir em `web/src/types/message.ts` os status permitidos `scheduled`, `sent` e
  `cancelled`, sem `draft`, `failed` ou status extras.
- [x] T008 Criar `web/src/utils/validators/message-validators.ts` com schema Zod que trima `text`,
  exige pelo menos 1 caractere útil e limita a 500 caracteres.
- [x] T009 Implementar no validator a exigência de `connectionId` obrigatório.
- [x] T010 Implementar no validator `contactIds` obrigatório com 1 a 9 ids.
- [x] T011 Implementar no validator a rejeição de `contactIds` duplicados.
- [x] T012 Implementar no validator os modos de entrega `send-now` e `schedule`, com `scheduledAt`
  futuro obrigatório apenas para agendamento.
- [x] T013 Garantir que o payload normalizado para envio imediato limpe `scheduledAt`.
- [x] T014 Criar `web/src/utils/validators/message-validators.test.ts` cobrindo texto trimado, texto
  vazio, limite de 500 caracteres, `connectionId` ausente, `contactIds` vazio, mais de 9 contatos,
  ids duplicados, envio imediato, agendamento com data ausente/inválida e status permitidos.
- [x] T015 Rodar teste focado do validator de mensagens.

## Phase 3 - Firestore Messages Service

- [x] T016 Criar `web/src/services/messages-service.ts` com constante de coleção `messages` e helper
  interno para mapear documentos Firestore para `Message`.
- [x] T017 Implementar `mapMessageDocument(...)` tolerando timestamps pendentes ou ausentes para
  `createdAt`, `updatedAt`, `scheduledAt` e `sentAt`.
- [x] T018 Implementar ordenação em memória por data operacional descendente, preferindo `scheduledAt`,
  depois `sentAt`, depois `createdAt`.
- [x] T019 Implementar `subscribeToMessages(userId, connectionId, status, handlers)` usando coleção
  top-level `messages`, filtros `clientId` e `connectionId`, e filtro de `status` somente quando
  selecionado.
- [x] T020 Implementar `createScheduledMessage(userId, input)` gravando `status: "scheduled"`,
  `scheduledAt`, `sentAt: null`, `createdAt` e `updatedAt`.
- [x] T021 Implementar `createSentMessage(userId, input)` gravando `status: "sent"`, `sentAt` com server
  timestamp, `scheduledAt: null`, `createdAt` e `updatedAt`.
- [x] T022 Implementar `updateScheduledMessage(messageId, userId, input)` atualizando apenas `text`,
  `contactIds`, `scheduledAt` e `updatedAt`, sem trocar `clientId`, `connectionId`, `status`,
  `createdAt` ou `sentAt`.
- [x] T023 Implementar `cancelScheduledMessage(messageId)` alterando `status` para `cancelled` e
  atualizando `updatedAt`, sem disparar envio real.
- [x] T024 Implementar `deleteMessage(messageId)` removendo o documento top-level de `messages`.
- [x] T025 Garantir que o service persista apenas os campos permitidos no plano.
- [x] T026 Criar `web/src/services/messages-service.test.ts` cobrindo mapper, datas ausentes, ordenação
  e helpers puros expostos, evitando acoplamento frágil ao SDK Firestore.
- [x] T027 Rodar testes focados do service de mensagens.

## Phase 4 - Realtime Messages Hook

- [x] T028 Criar `web/src/hooks/use-messages.ts` consumindo `useAuth`, `connectionId`, filtro de status
  opcional e o `messages-service`.
- [x] T029 Implementar estado do hook com reducer ou estado compacto para `messages`, loading inicial,
  loading de ação e erro.
- [x] T030 Garantir que o hook assine o listener apenas quando houver usuário autenticado e
  `connectionId` selecionado.
- [x] T031 Garantir cleanup ao desmontar, trocar usuário, trocar `connectionId` ou trocar status.
- [x] T032 Implementar ações `createScheduledMessage`, `createSentMessage`, `updateScheduledMessage`,
  `cancelScheduledMessage` e `deleteMessage` no hook sem optimistic update.
- [x] T033 Recusar ações quando não houver usuário autenticado ou conexão selecionada, com mensagem em
  português.
- [x] T034 Mapear erros do service para mensagens em português sem vazar detalhes crus do SDK na UI.
- [x] T035 Criar `web/src/hooks/use-messages.test.ts` com mocks do service para cobrir assinatura,
  cleanup, criação enviada, criação agendada, edição, cancelamento, exclusão e erro.
- [x] T036 Rodar teste focado de `use-messages`.

## Phase 5 - Messages Page UI

- [x] T037 Substituir o placeholder em `web/src/pages/messages/index.tsx` por uma tela operacional
  usando `useConnections`, `useContacts` e `useMessages`.
- [x] T038 Implementar seletor de conexão no topo da página usando conexões próprias carregadas por
  `useConnections`.
- [x] T039 Validar que a conexão selecionada existe nas conexões carregadas antes de assinar mensagens.
- [x] T040 Implementar fallback para a primeira conexão disponível quando a seleção atual ficar inválida.
- [x] T041 Implementar filtro de status com opções "Todas", "Agendadas", "Enviadas" e "Canceladas".
- [x] T042 Implementar estado sem conexões com copy em português e CTA para `/app/connections`.
- [x] T043 Implementar estado sem contatos na conexão selecionada com copy em português e CTA para
  `/app/contacts?connectionId=<selectedConnectionId>`.
- [x] T044 Implementar estado vazio de mensagens para a conexão/filtro atual com CTA "Nova mensagem".
- [x] T045 Renderizar loading inicial de conexões/contatos/mensagens, erro de listener e loading por
  ação sem optimistic update.
- [x] T046 Renderizar lista/tabela operacional de mensagens com texto, status, contatos selecionados e
  datas relevantes.
- [x] T047 Exibir ação de editar apenas para mensagens `scheduled`.
- [x] T048 Exibir ação de cancelar apenas para mensagens `scheduled`.
- [x] T049 Exibir ação de excluir para todos os status com confirmação.
- [x] T050 Criar `web/src/pages/messages/message-dialog.tsx` para criar/editar mensagem com Material UI
  Dialog, React Hook Form e Zod resolver.
- [x] T051 Implementar no diálogo seleção de conexão, seleção de 1 a 9 contatos da conexão selecionada,
  texto, modo de entrega e data/hora de agendamento quando aplicável.
- [x] T052 Garantir que o diálogo resete contatos selecionados ao trocar conexão.
- [x] T053 Garantir que edição de mensagem agendada permita alterar apenas texto, contatos e data/hora.
- [x] T054 Criar `web/src/pages/messages/delete-message-dialog.tsx` para confirmação de exclusão em
  português.
- [x] T055 Manter a criação/edição em diálogo dentro de `/app/messages`, sem adicionar rota separada de
  composição.
- [x] T056 Manter a UI em português e com densidade operacional compatível com o app shell atual.
- [x] T057 Criar `web/src/pages/messages/message-dialog.test.tsx` cobrindo validação de texto, limite de
  contatos, seleção de contatos, envio imediato, agendamento e edição de agendada.
- [x] T058 Criar `web/src/pages/messages/index.test.tsx` cobrindo estado sem conexões, estado sem
  contatos, seletor de conexão, filtros de status, criação enviada, criação agendada, edição de
  agendada, ações ocultas para enviadas/canceladas, cancelamento e exclusão com hooks mockados.
- [x] T059 Rodar testes focados da página e diálogos de mensagens.

## Phase 6 - Firestore Rules And Indexes

- [x] T060 Preservar as rules existentes de `clients/{userId}`, `connections/{connectionId}` e
  `contacts/{contactId}`.
- [x] T061 Adicionar helpers em `firestore.rules` para validar campos permitidos de mensagem:
  `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`, `sentAt`, `createdAt` e
  `updatedAt`.
- [x] T062 Adicionar helper de rules para validar `text` como string de 1 a 500 caracteres.
- [x] T063 Adicionar helper de rules para validar `contactIds` como lista de 1 a 9 strings.
- [x] T064 Adicionar helper de rules para validar status limitado a `scheduled`, `sent` e `cancelled`.
- [x] T065 Adicionar helper de rules para verificar que `connections/{connectionId}` existe e pertence
  ao `request.auth.uid`.
- [x] T066 Adicionar helpers finitos para verificar cada `contactIds[index]` até o limite 9, garantindo
  que cada contato exista, pertença ao usuário e use a mesma `connectionId`.
- [x] T067 Garantir que a validação de contato nas rules não exceda 10 chamadas `get()` / `exists()`:
  1 conexão + até 9 contatos.
- [x] T068 Adicionar rules para `messages/{messageId}` permitindo read apenas quando
  `resource.data.clientId == request.auth.uid`.
- [x] T069 Adicionar rule de create para mensagem agendada exigindo campos permitidos/obrigatórios,
  tenant correto, conexão própria, contatos próprios, `status == "scheduled"`, `scheduledAt`
  válido/futuro, `sentAt == null` e timestamps de servidor.
- [x] T070 Adicionar rule de create para mensagem enviada fake exigindo campos permitidos/obrigatórios,
  tenant correto, conexão própria, contatos próprios, `status == "sent"`, `sentAt == request.time`,
  `scheduledAt == null` e timestamps de servidor.
- [x] T071 Adicionar rule de update para edição de mensagem `scheduled`, permitindo mudar apenas
  `text`, `contactIds`, `scheduledAt` e `updatedAt`.
- [x] T072 Adicionar rule de update para cancelamento de mensagem `scheduled`, permitindo mudar
  `status` para `cancelled` e `updatedAt`, preservando campos imutáveis.
- [x] T073 Garantir nas rules que mensagens `sent` e `cancelled` não podem ser editadas ou canceladas.
- [x] T074 Adicionar rule de delete para `messages` permitindo exclusão apenas quando
  `resource.data.clientId == request.auth.uid`.
- [x] T075 Manter deny fallback para qualquer outra coleção sem rule explícita.
- [x] T076 Adicionar índices compostos em `firestore.indexes.json` para `messages`:
  `clientId` ASC + `connectionId` ASC + `createdAt` DESC, e
  `clientId` ASC + `connectionId` ASC + `status` ASC + `createdAt` DESC.
- [x] T077 Validar rules com Firebase Emulator Suite se disponível; caso não esteja disponível,
  registrar revisão explícita e limitação em `docs/handoff.md`.

## Phase 7 - Regression And Full Validation

- [x] T078 Confirmar que `/app/messages` continua protegido por `ProtectedRoute`.
- [x] T079 Confirmar que a rota direta `/messages` continua redirecionando para `/app/messages`.
- [x] T080 Confirmar que `/app/connections`, `/app/contacts` e seus testes continuam funcionando.
- [x] T081 Rodar busca por subcoleções/proibidos:
  `rg "clients/.*/messages|connections/.*/messages|contacts/.*/messages|collection\\(.*clients.*messages|collection\\(.*connections.*messages|React Query|axios" web/src firestore.rules docs specs`.
- [x] T082 Rodar busca por campos extras proibidos no escopo de mensagens:
  `rg "subject|template|channel|attachment|draft|failed|failure|analytics|provider|webhook" web/src/types web/src/services web/src/pages/messages`.
- [x] T083 Confirmar com `rg --files` que os arquivos novos seguem kebab-case e testes `*.test.ts(x)`.
- [x] T084 Rodar `npm.cmd run test` em `web`.
- [x] T085 Rodar `npm.cmd run typecheck` em `web`.
- [x] T086 Rodar `npm.cmd run build` em `web`.
- [x] T087 Se o dev server estiver rodando, fazer smoke manual de `/app/messages` e `/messages`.
- [ ] T088 Se houver Firebase/Firestore local ou real configurado, fazer smoke manual de selecionar
  conexão, criar mensagem enviada fake, criar mensagem agendada, editar agendada, cancelar agendada,
  confirmar que enviadas/canceladas não exibem editar/cancelar, cancelar exclusão, confirmar exclusão,
  trocar filtros e recarregar para validar persistência/realtime.

## Phase 8 - Documentation And Closeout

- [x] T089 Atualizar `docs/architecture.md` com a estrutura final de mensagens e o padrão de
  selector/hook realtime se necessário.
- [x] T090 Atualizar `docs/domain-model.md` com limite de 9 `contactIds`, status de mensagem e regras de
  edição/cancelamento.
- [x] T091 Atualizar `docs/firebase-setup.md` com rules/indexes de `messages` e instrução de deploy se
  necessário.
- [x] T092 Atualizar `docs/handoff.md` com status final, validações executadas, limitação de emulador se
  existir e observação sobre deploy de Firestore.
- [x] T093 Atualizar `docs/roadmap.md` marcando CRUD de mensagens fake como implementado ou pendente de
  validação real.
- [x] T094 Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: Firebase Function de
  agendamento, rules finais/validação ou polish/deploy, conforme o resultado da implementação.
- [x] T095 Registrar no final da implementação os arquivos criados/alterados, validações executadas e
  qualquer limitação restante.

## Dependency Notes

- T006-T015 devem vir antes do service, hook e UI.
- T016-T027 devem vir antes do hook.
- T028-T036 devem vir antes da UI operacional.
- T037-T059 dependem dos hooks de mensagens, conexões e contatos.
- T060-T077 podem rodar em paralelo conceitual com UI, mas devem estar concluídas antes da validação
  final.
- T084-T086 só contam como validação final depois das buscas T081-T083 e das rules T060-T077.
- T089-T094 são obrigatórias antes de reportar a implementação como concluída.
