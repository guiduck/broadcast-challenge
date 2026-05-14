# Tasks: CRUD Realtime De Contatos

**Input**: `specs/005-contacts-realtime-crud/spec.md` e
`specs/005-contacts-realtime-crud/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Baseline And Safety Checks

- [x] T001 Registrar a árvore atual dos módulos afetados com
  `rg --files web/src/pages/contacts web/src/pages/connections web/src/services web/src/hooks web/src/types web/src/utils/validators`.
- [x] T002 Rodar `npm.cmd run test` em `web` para validar baseline antes das mudanças.
- [x] T003 Rodar `npm.cmd run typecheck` em `web` para validar baseline antes das mudanças.
- [x] T004 Revisar `firestore.rules` e registrar que `contacts` ainda está bloqueada pelo fallback até
  esta implementação adicionar rules explícitas.
- [x] T005 Rodar busca inicial por padrões proibidos:
  `rg "clients/.*/contacts|connections/.*/contacts|collection\\(.*clients.*contacts|collection\\(.*connections.*contacts|React Query|axios" web/src firestore.rules docs specs`.

## Phase 2 - Types And Validators

- [x] T006 Criar `web/src/types/contact.ts` com os tipos `Contact`, `ContactInput`,
  `ContactFormValues` e `ContactMutationState`.
- [x] T007 Criar `web/src/utils/validators/contact-validators.ts` com schema Zod que trima `name`,
  exige pelo menos 1 caractere útil e limita a 80 caracteres.
- [x] T008 Implementar no validator a normalização de `phone` para apenas dígitos.
- [x] T009 Implementar no validator a exigência de `phone` com 10 ou 11 dígitos.
- [x] T010 Criar `web/src/utils/validators/contact-validators.test.ts` cobrindo trim, nome vazio, nome
  com apenas espaços, limite de 80 caracteres, normalização de máscara, telefone com menos de 10
  dígitos, telefone com mais de 11 dígitos e telefones válidos de 10 e 11 dígitos.
- [x] T011 Rodar teste focado do validator de contato.

## Phase 3 - Firestore Contacts Service

- [x] T012 Criar `web/src/services/contacts-service.ts` com constante de coleção `contacts` e helper
  interno para mapear documentos Firestore para `Contact`.
- [x] T013 Implementar `subscribeToContacts(userId, connectionId, handlers)` usando coleção top-level
  `contacts`, filtros `where("clientId", "==", userId)` e
  `where("connectionId", "==", connectionId)`, e ordenação `orderBy("name", "asc")`.
- [x] T014 Implementar `createContact(userId, connectionId, input)` gravando `clientId`,
  `connectionId`, `name`, `phone`, `createdAt` e `updatedAt` com server timestamp.
- [x] T015 Implementar `updateContact(contactId, userId, connectionId, input)` atualizando `clientId`,
  `connectionId`, `name`, `phone` e `updatedAt`, sem adicionar campos extras.
- [x] T016 Implementar `deleteContact(contactId)` removendo o documento top-level de `contacts`.
- [x] T017 Garantir que o mapper tolere timestamp pendente ou ausente sem quebrar a UI.
- [x] T018 Adicionar teste unitário leve do mapper ou helper puro de `contacts-service.ts`, se a
  implementação expuser um ponto testável sem acoplar o teste ao SDK Firestore.
- [x] T019 Rodar testes focados do service de contatos.

## Phase 4 - Realtime Contacts Hook

- [x] T020 Criar `web/src/hooks/use-contacts.ts` consumindo `useAuth`, um `connectionId` selecionado e
  o `contacts-service`.
- [x] T021 Implementar estado do hook com reducer ou estado compacto para `contacts`, loading inicial,
  loading de ação e erro.
- [x] T022 Garantir que o hook assine o listener apenas quando houver usuário autenticado e
  `connectionId` selecionado.
- [x] T023 Garantir cleanup ao desmontar, trocar usuário ou trocar `connectionId`.
- [x] T024 Implementar ações `createContact`, `updateContact` e `deleteContact` no hook sem optimistic
  update.
- [x] T025 Mapear erros do service para mensagens em português sem vazar detalhes crus do SDK na UI.
- [x] T026 Criar `web/src/hooks/use-contacts.test.ts` com mocks do service para cobrir assinatura,
  cleanup, create/update/delete e erro, se o teste permanecer simples e estável.
- [x] T027 Rodar teste focado de `use-contacts`.

## Phase 5 - Contacts Page UI

- [x] T028 Substituir o placeholder em `web/src/pages/contacts/index.tsx` por uma tela operacional
  usando `useConnections` e `useContacts`.
- [x] T029 Implementar seletor de conexão no topo da página usando as conexões carregadas por
  `useConnections`.
- [x] T030 Implementar leitura segura de `?connectionId=` via React Router search params.
- [x] T031 Validar que o `connectionId` vindo da URL pertence às conexões carregadas do usuário antes de
  assinar contatos.
- [x] T032 Implementar fallback de seleção para a primeira conexão disponível quando não houver deep link
  válido.
- [x] T033 Implementar estado sem conexões com copy em português e CTA para `/app/connections`.
- [x] T034 Implementar estado vazio de contatos para a conexão selecionada com CTA "Novo contato".
- [x] T035 Criar `web/src/pages/contacts/contact-dialog.tsx` para criar/editar contato com Material UI
  Dialog, React Hook Form e Zod resolver.
- [x] T036 Criar `web/src/pages/contacts/delete-contact-dialog.tsx` para confirmação de exclusão em
  português.
- [x] T037 Exibir loading inicial de conexões/contatos, erro de listener e loading por ação sem
  optimistic update.
- [x] T038 Renderizar contatos ordenados pelo hook/service, com ações de editar e excluir por item.
- [x] T039 Manter a UI em português e com densidade operacional compatível com o app shell atual.
- [x] T040 Criar `web/src/pages/contacts/contact-dialog.test.tsx` cobrindo validação do nome,
  normalização/validação do telefone, submit de criação/edição e fechamento.
- [x] T041 Criar ou atualizar `web/src/pages/contacts/index.test.tsx` cobrindo estado sem conexões, CTA
  para conexões, seletor de conexão, deep link válido, deep link inválido, estado vazio de contatos,
  abertura do diálogo, fluxo de edição, cancelamento de exclusão e confirmação de exclusão com hooks
  mockados.
- [x] T042 Rodar testes focados da página e diálógos de contatos.

## Phase 6 - Firestore Rules And Indexes

- [x] T043 Preservar as rules existentes de `clients/{userId}` e `connections/{connectionId}`.
- [x] T044 Adicionar helpers em `firestore.rules` para validar campos permitidos de contato:
  `clientId`, `connectionId`, `name`, `phone`, `createdAt` e `updatedAt`.
- [x] T045 Adicionar helper de rules para validar `name` de contato como string de 1 a 80 caracteres.
- [x] T046 Adicionar helper de rules para validar `phone` como string de 10 ou 11 dígitos.
- [x] T047 Adicionar helper de rules para verificar que `connections/{connectionId}` existe e pertence
  ao `request.auth.uid`.
- [x] T048 Adicionar rules para `contacts/{contactId}` permitindo read apenas quando
  `resource.data.clientId == request.auth.uid`.
- [x] T049 Adicionar rule de create para `contacts` exigindo campos permitidos, campos obrigatórios,
  `clientId == request.auth.uid`, timestamps de servidor e `connectionId` de conexão própria.
- [x] T050 Adicionar rule de update para `contacts` impedindo troca de `clientId`, restringindo campos,
  validando `name`, `phone`, `updatedAt` e permitindo `connectionId` apenas se apontar para conexão do
  próprio usuário.
- [x] T051 Adicionar rule de delete para `contacts` permitindo exclusão apenas quando
  `resource.data.clientId == request.auth.uid`.
- [x] T052 Manter deny fallback para qualquer outra coleção sem rule explícita.
- [x] T053 Adicionar índice composto em `firestore.indexes.json` para `contacts` com `clientId` ASC,
  `connectionId` ASC e `name` ASC.
- [x] T054 Validar rules com Firebase Emulator Suite se disponível; caso não esteja disponível,
  registrar revisão explícita e limitação em `docs/handoff.md`.

## Phase 7 - Regression And Full Validation

- [x] T055 Confirmar que `/app/contacts` continua protegido por `ProtectedRoute`.
- [x] T056 Confirmar que a rota direta `/contacts` continua redirecionando para `/app/contacts`.
- [x] T057 Confirmar que `/app/connections` e os testes de conexões continuam funcionando.
- [x] T058 Rodar busca por subcoleções/proibidos:
  `rg "clients/.*/contacts|connections/.*/contacts|collection\\(.*clients.*contacts|collection\\(.*connections.*contacts|React Query|axios" web/src firestore.rules docs specs`.
- [x] T059 Rodar busca por campos extras proibidos no escopo de contatos:
  `rg "email|company|tags|status|channel|notes|role|position" web/src/types web/src/services web/src/pages/contacts`.
- [x] T060 Confirmar com `rg --files` que os arquivos novos seguem kebab-case e testes `*.test.ts(x)`.
- [x] T061 Rodar `npm.cmd run test` em `web`.
- [x] T062 Rodar `npm.cmd run typecheck` em `web`.
- [x] T063 Rodar `npm.cmd run build` em `web`.
- [x] T064 Se o dev server estiver rodando, fazer smoke manual de `/app/contacts` e `/contacts`.
- [x] T065 Se houver Firebase/Firestore local ou real configurado, fazer smoke manual de selecionar
  conexão, criar contato com telefone mascarado, confirmar persistência de dígitos, editar, cancelar
  exclusão, confirmar exclusão, testar deep link válido/inválido e recarregar para validar
  persistência/realtime.

## Phase 8 - Documentation And Closeout

- [x] T066 Atualizar `docs/architecture.md` com a estrutura final de contatos e o padrão de selector +
  hook realtime se necessário.
- [x] T067 Atualizar `docs/domain-model.md` com validação/normalização de `Contact`, duplicatas
  permitidas e ordenação por `name`.
- [x] T068 Atualizar `docs/firebase-setup.md` com rules/indexes de `contacts` e instrução de deploy se
  necessário.
- [x] T069 Atualizar `docs/handoff.md` com status final, validações executadas, limitação de emulador se
  existir e observação sobre deploy de Firestore.
- [x] T070 Atualizar `docs/roadmap.md` marcando CRUD realtime de contatos como implementado ou pendente
  de validação real.
- [x] T071 Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: CRUD de mensagens fake,
  sem implementar Functions de agendamento ainda se o escopo ficar grande.
- [x] T072 Registrar no final da implementação os arquivos criados/alterados, validações executadas e
  qualquer limitação restante.

## Dependency Notes

- T006-T011 devem vir antes do service, hook e UI.
- T012-T019 devem vir antes do hook.
- T020-T027 devem vir antes da UI operacional.
- T028-T042 dependem do hook de contatos e do hook de conexões existente.
- T043-T054 podem rodar em paralelo conceitual com UI, mas devem estar concluídas antes da validação
  final.
- T061-T063 só contam como validação final depois das buscas T058-T060 e das rules T043-T054.
- T066-T071 são obrigatórias antes de reportar a implementação como concluída.
