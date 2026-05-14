# Feature Specification: Processador De Mensagens Agendadas

**Feature Branch**: `007-scheduled-message-processor`
**Created**: 2026-05-14
**Status**: Tasks Generated
**Input**: Criar uma spec pequena para a Firebase Function que processa mensagens fake agendadas
vencidas, marcando-as como enviadas sem integrar provedor real.

## Clarifications

### Session 2026-05-14

- O processamento será feito por uma Firebase Function agendada, sem criar callable HTTP/manual nesta
  fatia. Para testabilidade, a implementação futura deve extrair a lógica de processamento para função
  pura ou módulo pequeno invocável pelos testes, mas sem expor endpoint público ou callable para a UI.
- A frequência inicial será a cada 1 minuto, priorizando demonstração clara do agendamento fake no
  desafio. Se o custo/ambiente de deploy exigir ajuste, a frequência poderá virar configuração de
  deploy, sem mudar o comportamento de domínio.
- Cada execução deve processar no máximo 100 mensagens vencidas, ordenadas por `scheduledAt` ascendente.
  Se houver mais de 100 candidatas, as restantes permanecem `scheduled` e serão processadas em uma
  execução seguinte.
- A idempotência deve ser garantida por uma nova checagem no momento da atualização: antes de marcar
  uma mensagem como enviada, a rotina precisa confirmar que o documento ainda está `scheduled` e que
  `scheduledAt <= now`. Isso cobre retries, execuções sobrepostas e cancelamento concorrente pelo
  usuário.
- A validação principal desta fatia deve usar testes unitários com mock/adapter do Firestore Admin SDK
  para seleção, processamento, ignorados, limite de lote e idempotência. Se Firebase CLI/Emulator Suite
  estiver disponível, adicionar smoke/integração com emulador; se não estiver, registrar a limitação em
  `docs/handoff.md`.

## User Scenarios & Testing

### User Story 1 - Processar Agendamentos Vencidos

Como usuário autenticado que agendou mensagens fake, quero que mensagens vencidas sejam marcadas como
enviadas automaticamente, para que a lista operacional reflita o estado atual sem ação manual.

**Acceptance Scenarios**:

1. **Given** existe uma mensagem própria com `status` igual a `scheduled` e `scheduledAt` menor ou igual
   ao horário atual da execução, **When** a Function agendada roda, **Then** a mensagem muda para
   `status` igual a `sent`, recebe `sentAt` e tem `updatedAt` atualizado.
2. **Given** existem várias mensagens `scheduled` vencidas de clientes diferentes, **When** a Function
   roda, **Then** cada mensagem elegível é marcada como `sent` sem misturar ou alterar `clientId`,
   `connectionId`, `contactIds`, `text` ou `createdAt`.
3. **Given** uma mensagem `scheduled` ainda tem `scheduledAt` futuro, **When** a Function agendada roda,
   **Then** essa mensagem permanece agendada.
4. **Given** uma mensagem aparece em `/app/messages` via listener realtime, **When** a Function marca a
   mensagem como enviada, **Then** o frontend reflete a mudança pelo listener existente sem refresh
   manual ou alteração de UI nesta spec.

---

### User Story 2 - Preservar Canceladas E Enviadas

Como usuário que cancelou ou já enviou mensagens fake, quero que a rotina automática ignore esses
registros, para não reabrir ou sobrescrever histórico operacional.

**Acceptance Scenarios**:

1. **Given** uma mensagem tem `status` igual a `cancelled` e `scheduledAt` vencido, **When** a Function
   roda, **Then** a mensagem permanece `cancelled` e `sentAt` não é preenchido.
2. **Given** uma mensagem já tem `status` igual a `sent`, **When** a Function roda novamente, **Then** a
   mensagem permanece `sent` sem receber novo `sentAt` ou reprocessamento.
3. **Given** duas execuções da Function acontecem perto uma da outra, **When** ambas encontram a mesma
   mensagem candidata, **Then** somente uma atualização efetiva ocorre e o resultado final permanece
   consistente.
4. **Given** o usuário cancela uma mensagem enquanto a Function está processando candidatas, **When** a
   rotina revalida o documento antes de atualizar, **Then** a mensagem cancelada permanece `cancelled`.

---

### User Story 3 - Operar Com Segurança E Observabilidade Mínima

Como responsável técnico pelo desafio, quero que a Function seja idempotente, testável e limitada ao
escopo fake, para reduzir risco antes do deploy final.

**Acceptance Scenarios**:

1. **Given** a Function executa com sucesso, **When** a execução termina, **Then** logs estruturados
   informam quantidade de mensagens encontradas, processadas e ignoradas por status ou dados inválidos.
2. **Given** a Function encontra uma mensagem `scheduled` com `scheduledAt` ausente ou inválido, **When**
   a rotina avalia o documento, **Then** o documento é ignorado e a execução continua para os demais.
3. **Given** ocorre erro ao atualizar uma mensagem, **When** a Function trata o erro, **Then** o erro é
   registrado e a rotina não cria campos extras nem chama provedor externo.
4. **Given** não há Firebase CLI ou Emulator Suite no ambiente local, **When** a implementação for
   validada, **Then** a limitação deve ser registrada em `docs/handoff.md` e substituída por teste
   unitário ou revisão explícita até haver emulador disponível.

## Requirements

### Functional Requirements

- **FR-001**: Implementar uma Firebase Function para processar mensagens fake agendadas vencidas na
  coleção top-level `messages`.
- **FR-002**: A Function deve usar trigger agendada, com frequência inicial de 1 minuto.
- **FR-003**: A rotina deve selecionar apenas documentos com `status == "scheduled"` e `scheduledAt <=`
  o horário da execução.
- **FR-004**: A query de candidatas deve ordenar por `scheduledAt` ascendente e limitar cada execução a
  no máximo 100 mensagens.
- **FR-005**: Quando houver mais de 100 mensagens vencidas, a rotina deve processar as 100 mais antigas
  e deixar as demais para execuções futuras.
- **FR-006**: A rotina deve atualizar mensagens elegíveis para `status == "sent"`.
- **FR-007**: A rotina deve preencher `sentAt` com o horário de processamento da Function.
- **FR-008**: A rotina deve atualizar `updatedAt` com o horário de processamento da Function.
- **FR-009**: A rotina deve preservar `clientId`, `connectionId`, `contactIds`, `text`, `scheduledAt` e
  `createdAt`.
- **FR-010**: Antes de atualizar cada mensagem, a rotina deve revalidar que o documento ainda está com
  `status == "scheduled"` e `scheduledAt <= now`.
- **FR-011**: A rotina deve ignorar mensagens com `status == "cancelled"`.
- **FR-012**: A rotina deve ignorar mensagens com `status == "sent"` para permanecer idempotente.
- **FR-013**: A rotina deve ignorar documentos sem `scheduledAt` válido, sem quebrar a execução inteira.
- **FR-014**: A rotina não deve enviar SMS, WhatsApp, email, webhook, HTTP externo ou qualquer outro
  provedor real.
- **FR-015**: A rotina não deve adicionar campos extras a `messages`, como `provider`, `channel`,
  `failure`, `attempts`, `template`, `subject`, `attachment`, `analytics` ou `sentPayload`.
- **FR-016**: A rotina não deve criar subcoleções nem mover mensagens para paths aninhados.
- **FR-017**: A rotina deve ser segura para reexecução; uma mensagem já marcada como `sent` não deve ser
  reprocessada.
- **FR-018**: A rotina deve registrar logs mínimos de execução com contadores de candidatas,
  processadas, ignoradas e erros.
- **FR-019**: A spec de implementação deve manter estilo funcional e evitar modelos de domínio baseados
  em classes.
- **FR-020**: A implementação deve ficar em `functions/`, preservando o frontend e a UI de mensagens
  fora de escopo, salvo documentação de comportamento.
- **FR-021**: A implementação deve extrair a lógica de processamento para módulo testável sem expor
  endpoint público ou callable na UI.
- **FR-022**: Testes devem cobrir a seleção de mensagens elegíveis, a atualização para `sent`, a
  ignorância de `cancelled`/`sent`, `scheduledAt` futuro, `scheduledAt` inválido, limite de 100
  mensagens e reexecução segura.
- **FR-023**: Se Emulator Suite ou Firebase CLI não estiverem disponíveis, a limitação deve ser
  documentada e a validação mínima deve usar testes unitários/mocks e revisão explícita.
- **FR-024**: A implementação deve atualizar documentação afetada, `docs/handoff.md`,
  `docs/roadmap.md` e `docs/next-spec-prompt.md` no closeout da implementação futura.
- **FR-025**: A Function não deve criar callable, rota HTTP ou endpoint manual nesta fatia.

### Key Entities

- **Scheduled Message**: documento em `messages` com `status == "scheduled"` e `scheduledAt` preenchido.
- **Due Message**: mensagem agendada cujo `scheduledAt` é menor ou igual ao horário da execução da
  Function.
- **Sent Fake Message**: mensagem cujo `status` foi atualizado para `sent` pela UI ou pela Function,
  sem envio real para provedor externo.
- **Cancelled Message**: mensagem que o usuário cancelou no CRUD e que a Function deve ignorar.
- **Scheduled Message Processor**: rotina Firebase Functions responsável por encontrar mensagens
  vencidas e atualizar status/timestamps de forma idempotente.

## Non-Goals

- Não implementar envio real de mensagem.
- Não integrar SMS, WhatsApp, email, webhook, API externa ou provedor.
- Não adicionar canais, templates, assunto, anexos, falhas, tentativas, analytics avançado ou payload de
  envio.
- Não alterar o schema público de `messages`.
- Não alterar CRUD de mensagens em `/app/messages`.
- Não alterar CRUD de conexões ou contatos.
- Não criar subcoleções.
- Não implementar dashboard analytics nesta fatia.
- Não resolver deploy final de Hosting nesta spec.
- Não criar UI para configurar frequência de processamento.
- Não criar endpoint HTTP, callable pública ou ação manual no frontend para disparar o processamento.

## Edge Cases

- Não há mensagens agendadas vencidas.
- Há muitas mensagens vencidas em uma única execução.
- Há mais de 100 mensagens vencidas em uma única execução.
- Há mensagens `scheduled` com `scheduledAt` futuro.
- Há mensagens `cancelled` com `scheduledAt` vencido.
- Há mensagens `sent` encontradas por reexecução ou corrida de concorrência.
- Documento de mensagem está incompleto ou com `scheduledAt` ausente.
- Documento tem `scheduledAt` em formato inesperado por dado antigo ou inserção manual.
- Duas execuções da Function tentam processar o mesmo documento.
- Uma mensagem é cancelada pelo usuário enquanto a Function está avaliando candidatas.
- Uma atualização individual falha por erro transitório do Firestore.
- Firebase CLI/Emulator Suite não está disponível no ambiente de desenvolvimento.
- Regras/índices de Firestore ainda não foram implantados no projeto real.

## Success Criteria

- **SC-001**: Mensagens `scheduled` vencidas mudam para `sent` após a execução da Function.
- **SC-002**: Mensagens `scheduled` futuras permanecem agendadas.
- **SC-003**: Mensagens `cancelled` nunca são marcadas como `sent` pela Function.
- **SC-004**: Mensagens já `sent` não são reprocessadas em execuções repetidas.
- **SC-005**: A rotina preserva os campos de negócio existentes e altera somente `status`, `sentAt` e
  `updatedAt`.
- **SC-006**: Execuções com mais de 100 mensagens vencidas processam no máximo 100 candidatas por vez e
  deixam o restante para execuções futuras.
- **SC-007**: Nenhum campo extra, subcoleção, endpoint manual ou integração externa é introduzido.
- **SC-008**: Testes unitários ou validação por emulador cobrem seleção, processamento, ignorados,
  limite de lote e idempotência.
- **SC-009**: A lista realtime existente em `/app/messages` reflete a atualização para "Enviada" sem
  mudança de UI nesta spec.
- **SC-010**: `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md` são atualizados no
  closeout da implementação futura.

## Assumptions

- CRUD realtime de mensagens fake já está implementado e versionado em `specs/006-messages-fake-crud`.
- `messages` usa coleção top-level e campos mínimos documentados.
- A Function pode usar privilégios server-side do Firebase Admin SDK, mas deve preservar isolamento
  lógico por documento e não criar caminhos alternativos.
- Firestore Rules de `messages` já foram versionadas, mas ainda precisam de validação real/emulador.
- O frontend atual já escuta `messages` em realtime; nenhuma alteração de UI é necessária para refletir
  a troca de status.
- O timezone de agendamento na UI já é convertido para timestamp Firestore; a Function compara
  timestamps absolutos do Firestore.
- A frequência de 1 minuto é adequada para o desafio porque equilibra demonstração rápida e escopo
  simples; ajustes finos de custo podem ficar para deploy/polish.

## Next Step

Seguir para `/speckit-implement` usando `specs/007-scheduled-message-processor/tasks.md`, mantendo a
ordem de harness de testes, módulo processador, adapter Firestore, Function agendada, índice, validação
e closeout documental.
