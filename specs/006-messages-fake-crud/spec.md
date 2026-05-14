# Feature Specification: CRUD De Mensagens Fake

**Feature Branch**: `006-messages-fake-crud`
**Created**: 2026-05-14
**Status**: Tasks Generated
**Input**: Criar uma spec pequena para CRUD de mensagens fake no Broadcast Hub, usando conexões e
contatos realtime já implementados como base.

## Clarifications

### Session 2026-05-14

- `contactIds` será validado em duas camadas nesta fatia: UI/service só permite selecionar contatos da
  conexão própria escolhida, e Firestore Rules validam que a mensagem pertence ao usuário, que
  `connectionId` aponta para uma conexão própria e que cada id em `contactIds` aponta para um contato
  próprio da mesma conexão. Para manter as rules legíveis e dentro do limite de chamadas de acesso do
  Firestore, a spec limita `contactIds` a no máximo 9
  contatos por mensagem nesta fatia.
- Mensagens `scheduled` podem ser editadas, canceladas e excluídas. A edição de uma mensagem agendada
  pode alterar `text`, `contactIds` e `scheduledAt`, mas mantém `clientId`, `connectionId`, `createdAt`,
  `sentAt` e o status `scheduled`. Mensagens `sent` e `cancelled` ficam somente leitura, exceto pela
  exclusão confirmada.
- A criação e edição de mensagens acontecerão em diálogo dentro de `/app/messages`. A rota/tela separada
  de composição do protótipo permanece apenas como referência visual e de fluxo, sem virar rota própria
  nesta fatia.

## User Scenarios & Testing

### User Story 1 - Listar E Filtrar Mensagens Em Tempo Real

Como usuário autenticado, quero ver minhas mensagens fake em tempo real e filtrá-las por status, para
acompanhar o que já foi enviado e o que está agendado.

**Acceptance Scenarios**:

1. **Given** o usuário autenticado acessa `/app/messages`, **When** há mensagens próprias no Firestore,
   **Then** a página lista apenas mensagens cujo `clientId` é igual ao `uid` do usuário atual.
2. **Given** o usuário seleciona uma conexão própria, **When** a lista carrega, **Then** a página mostra
   apenas mensagens daquela conexão.
3. **Given** o usuário troca o filtro para "Agendadas", **When** a lista atualiza, **Then** aparecem
   apenas mensagens com `status` igual a `scheduled`.
4. **Given** o usuário troca o filtro para "Enviadas", **When** a lista atualiza, **Then** aparecem
   apenas mensagens com `status` igual a `sent`.
5. **Given** mensagens são criadas, editadas, enviadas fake ou excluídas em outra aba, **When** o
   listener realtime recebe a alteração, **Then** a lista reflete a mudança sem refresh manual.
6. **Given** existem mensagens de outro cliente, **When** o usuário atual acessa mensagens, **Then** elas
   não aparecem na UI e são bloqueadas por rules.

---

### User Story 2 - Criar Mensagem Fake Para Contatos Selecionados

Como usuário autenticado, quero criar uma mensagem para contatos de uma conexão, para preparar um envio
fake ou um agendamento sem integrar nenhum provedor real.

**Acceptance Scenarios**:

1. **Given** o usuário possui ao menos uma conexão e contatos nessa conexão, **When** abre o fluxo de nova
   mensagem, **Then** pode escolher uma conexão e selecionar um ou mais contatos dessa conexão.
2. **Given** o usuário seleciona contatos para uma mensagem, **When** alcança 9 contatos selecionados,
   **Then** a UI impede selecionar mais destinatários e informa o limite em português.
3. **Given** o usuário informa texto e seleciona contatos válidos, **When** salva uma mensagem agendada,
   **Then** um documento é criado em `messages` com `status` igual a `scheduled`, `scheduledAt`
   preenchido e `sentAt` vazio.
4. **Given** o usuário informa texto e seleciona contatos válidos, **When** escolhe enviar fake
   imediatamente, **Then** um documento é criado em `messages` com `status` igual a `sent`, `sentAt`
   preenchido e `scheduledAt` vazio.
5. **Given** o usuário tenta salvar sem texto útil, **When** envia o formulário, **Then** a UI exibe
   validação em português e não grava no Firestore.
6. **Given** o usuário tenta salvar sem contatos selecionados, **When** envia o formulário, **Then** a UI
   exibe validação em português e não grava no Firestore.
7. **Given** o usuário tenta agendar para uma data/hora inválida, **When** envia o formulário, **Then** a
   UI exibe validação em português e não grava no Firestore.

---

### User Story 3 - Editar, Cancelar E Excluir Mensagens

Como usuário autenticado, quero corrigir mensagens agendadas, cancelar agendamentos e excluir mensagens
minhas, para manter a fila operacional organizada.

**Acceptance Scenarios**:

1. **Given** uma mensagem própria está agendada, **When** o usuário edita texto, contatos ou data de
   agendamento, **Then** a mensagem é atualizada mantendo o mesmo `clientId`, `connectionId`, `status`,
   `createdAt` e `sentAt`, e validando contatos da mesma conexão.
2. **Given** uma mensagem própria está agendada, **When** o usuário cancela o agendamento, **Then** o
   `status` da mensagem muda para `cancelled` e ela deixa de aparecer no filtro "Agendadas".
3. **Given** uma mensagem própria está enviada ou cancelada, **When** o usuário tenta editar ou cancelar,
   **Then** a UI não oferece a ação e as rules recusam a alteração se ela for tentada diretamente.
4. **Given** o usuário escolhe excluir uma mensagem própria, **When** confirma a exclusão, **Then** o
   documento correspondente é removido da coleção `messages`.
5. **Given** o usuário escolhe excluir uma mensagem própria, **When** cancela a confirmação, **Then**
   nenhum documento é removido.
6. **Given** uma operação falha por permissão, conexão, contato ou erro de Firebase, **When** o erro
   retorna, **Then** a UI mostra mensagem em português e mantém a lista consistente.

## Requirements

### Functional Requirements

- **FR-001**: Implementar CRUD de mensagens fake usando a coleção top-level `messages`.
- **FR-002**: Cada documento de mensagem deve incluir `clientId`, `connectionId`, `contactIds`, `text`,
  `status`, `scheduledAt`, `sentAt`, `createdAt` e `updatedAt`.
- **FR-003**: O `clientId` de uma mensagem deve ser igual ao `uid` do Firebase Auth do usuário atual.
- **FR-004**: O `connectionId` de uma mensagem deve apontar para uma conexão pertencente ao mesmo
  `clientId`.
- **FR-005**: `contactIds` deve conter um ou mais contatos pertencentes ao mesmo `clientId` e à mesma
  `connectionId` da mensagem.
- **FR-035**: `contactIds` deve aceitar no máximo 9 contatos por mensagem nesta fatia, para manter a
  validação em Firestore Rules explícita, finita, revisável e dentro do limite de chamadas `get()` /
  `exists()` por escrita simples.
- **FR-006**: Status permitidos no código e no Firestore: `scheduled`, `sent` e `cancelled`.
- **FR-007**: Labels de status na UI devem ser em português: "Agendada", "Enviada" e "Cancelada".
- **FR-008**: A listagem deve usar listener realtime do Firestore, como `onSnapshot`, filtrando por
  `clientId`, conexão selecionada e, quando aplicável, status.
- **FR-009**: A UI de mensagens deve permitir escolher uma conexão própria antes de selecionar contatos.
- **FR-010**: A seleção de contatos deve listar somente contatos da conexão selecionada.
- **FR-011**: O campo de texto da mensagem deve ser obrigatório, trimado e limitado por validator Zod.
- **FR-012**: Criar mensagem agendada deve exigir data/hora válida de agendamento e persistir `status:
  "scheduled"`, `scheduledAt` preenchido e `sentAt` vazio.
- **FR-013**: Enviar fake imediatamente deve persistir `status: "sent"`, `sentAt` preenchido e
  `scheduledAt` vazio.
- **FR-014**: Cancelar mensagem agendada deve mudar `status` para `cancelled` sem disparar envio real.
- **FR-036**: Somente mensagens com `status` igual a `scheduled` podem ser editadas ou canceladas.
- **FR-037**: Editar mensagem agendada pode alterar apenas `text`, `contactIds`, `scheduledAt` e
  `updatedAt`; `clientId`, `connectionId`, `status`, `sentAt` e `createdAt` devem permanecer imutáveis.
- **FR-038**: Mensagens com `status` igual a `sent` ou `cancelled` devem ser somente leitura, exceto
  pela exclusão confirmada do documento.
- **FR-015**: Excluir mensagem deve remover apenas o documento da mensagem, sem alterar conexões ou
  contatos.
- **FR-016**: Criar, editar, cancelar e excluir devem recusar execução quando não houver usuário
  autenticado.
- **FR-017**: A UI deve exibir estados de loading inicial, loading por ação, erro de listener, estado sem
  conexões, estado sem contatos na conexão e estado vazio de mensagens.
- **FR-018**: Mensagens não devem usar optimistic update nesta fatia; a UI deve confiar no listener
  realtime para refletir dados confirmados.
- **FR-019**: Labels, botões, estados vazios, validações, diálogos de confirmação e mensagens de erro
  devem ser em português.
- **FR-020**: Código, nomes de arquivo, hooks, tipos, services, validators e campos internos devem ser
  em inglês.
- **FR-021**: Validadores Zod de mensagem devem ficar em `web/src/utils/validators`.
- **FR-022**: Tipos compartilhados de mensagem devem ficar em `web/src/types`.
- **FR-023**: Integrações imperativas com Firestore devem ficar em `web/src/services`.
- **FR-024**: Estado assíncrono/realtime de mensagens deve ficar encapsulado em hook reutilizável sob
  `web/src/hooks`.
- **FR-025**: A página principal de mensagens deve permanecer em `web/src/pages/messages/index.tsx`.
- **FR-026**: Subcomponentes específicos da página de mensagens devem ficar em
  `web/src/pages/messages`, com arquivos em kebab-case e testes colocalizados.
- **FR-039**: O formulário de criação/edição de mensagens deve abrir como diálogo dentro de
  `/app/messages`, sem criar uma rota separada de composição nesta fatia.
- **FR-027**: Atualizar `firestore.rules` para permitir que usuários autenticados leiam e escrevam
  apenas documentos em `messages` cujo `clientId` seja igual ao seu `uid`.
- **FR-028**: Rules de criação/edição de mensagens devem impedir que `connectionId` ou qualquer id em
  `contactIds` aponte para dados de outro cliente ou para contatos de outra conexão. A validação deve
  usar helpers finitos para o limite de 9 contatos, evitando loops inexistentes ou regras genéricas
  difíceis de auditar.
- **FR-029**: Atualizar `firestore.indexes.json` para as queries compostas necessárias de mensagens.
- **FR-030**: Não usar subcoleções, incluindo caminhos como `clients/{uid}/messages`,
  `connections/{connectionId}/messages` ou `contacts/{contactId}/messages`.
- **FR-031**: Não implementar envio real, API externa, SMS, WhatsApp, email, webhook ou qualquer
  integração de provedor.
- **FR-032**: Não implementar Firebase Function automática que transforma agendadas vencidas em enviadas
  nesta spec, salvo se a fase de clarificação reduzir explicitamente o escopo de UI/CRUD para caber.
- **FR-033**: Não adicionar templates, canais extras, assunto, tags, rascunhos, falhas, anexos,
  segmentação avançada, analytics avançado ou permissões de equipe nesta spec.
- **FR-034**: Preservar rotas, autenticação, layout do app, landing, dashboard, conexões, contatos e
  design tokens fora do escopo direto desta fatia.

### Key Entities

- **Message**: documento operacional em `messages`, pertencente a um cliente por `clientId`, a uma
  conexão por `connectionId` e a um ou mais contatos por `contactIds`.
- **Connection**: documento existente em `connections`; define o escopo de dados e contatos
  disponíveis para a mensagem.
- **Contact**: documento existente em `contacts`; pode ser selecionado como destinatário apenas quando
  pertence à conexão ativa e ao usuário autenticado.
- **Authenticated Client**: usuário atual do Firebase Auth, cujo `uid` define o tenant e o filtro
  obrigatório de Firestore.
- **Message Form**: formulário de criação/edição/envio fake/agendamento com texto, conexão, contatos,
  modo de entrega e data/hora quando agendado, renderizado como diálogo dentro de `/app/messages`.
- **Realtime Message List**: lista alimentada por listener Firestore filtrado por `clientId`,
  `connectionId` e status.

## Non-Goals

- Não implementar envio real de mensagens.
- Não implementar Function automática de processamento de agendamentos nesta spec.
- Não criar subcoleções.
- Não adicionar assunto, canal, template, tag, anexo, rascunho ou status de falha.
- Não adicionar campos extras em conexões ou contatos.
- Não criar importação/exportação de contatos ou mensagens.
- Não criar paginação, busca textual avançada ou analytics nesta fatia.
- Não criar cascade delete quando conexão ou contato é excluído.
- Não trocar Firebase por Axios, REST API ou outro client nesta fatia.
- Não introduzir React Query ou outra biblioteca de data fetching.
- Não alterar CRUD de conexões ou contatos já implementado, salvo ajustes mínimos necessários para
  navegação ou seleção de contexto em mensagens.

## Edge Cases

- Usuário acessa `/app/messages` enquanto a sessão ainda está carregando.
- Usuário autenticado não tem nenhuma conexão criada.
- Usuário tem conexão, mas a conexão selecionada não tem contatos.
- Usuário tem contatos, mas nenhuma mensagem criada.
- Usuário acessa filtro sem mensagens correspondentes.
- Usuário troca conexão ou filtro enquanto listener anterior ainda está ativo.
- Usuário tenta salvar mensagem sem texto útil.
- Usuário tenta salvar mensagem sem contatos selecionados.
- Usuário tenta salvar mensagem com mais de 9 contatos selecionados.
- Usuário tenta selecionar contato de outra conexão.
- Usuário tenta criar mensagem usando `connectionId` de outro cliente.
- Usuário tenta criar mensagem usando `contactIds` de outro cliente.
- Usuário agenda mensagem para data/hora inválida ou ausente.
- Usuário cancela uma mensagem que já foi enviada.
- Usuário edita uma mensagem que já foi enviada.
- Usuário edita ou cancela uma mensagem cancelada.
- Usuário exclui mensagem que outra aba acabou de remover.
- Firestore Database ainda não existe ou rules/índices não foram implantados.
- Listener realtime retorna erro de permissão.
- Duas abas editam a mesma mensagem; o listener deve refletir o estado mais recente do Firestore.
- `createdAt`, `updatedAt`, `sentAt` ou `scheduledAt` ainda não voltaram do servidor; a UI deve manter
  renderização estável.

## Success Criteria

- **SC-001**: `/app/messages` lista mensagens em tempo real filtradas pelo usuário autenticado e pela
  conexão selecionada.
- **SC-002**: Usuário consegue criar mensagem enviada fake imediatamente para um ou mais contatos da
  conexão selecionada.
- **SC-003**: Usuário consegue criar mensagem agendada para um ou mais contatos da conexão selecionada.
- **SC-004**: Usuário consegue filtrar mensagens por "Agendadas" e "Enviadas".
- **SC-005**: Usuário consegue editar mensagem agendada própria sem trocar `clientId`.
- **SC-006**: Usuário consegue cancelar mensagem agendada própria.
- **SC-007**: Usuário consegue excluir mensagem própria após confirmação.
- **SC-008**: Mensagens de outro `clientId`, de outra conexão ou com até 9 contatos inválidos não
  aparecem na lista atual e são bloqueadas por rules.
- **SC-009**: Não existem subcoleções ou paths aninhados para mensagens no código ou rules.
- **SC-010**: Validators, types, services e hooks seguem a organização documentada.
- **SC-011**: Testes, typecheck e build do frontend passam após implementação.
- **SC-012**: Rules Firestore relacionadas a `messages` são versionadas e validadas por teste, emulador
  ou revisão explícita.
- **SC-013**: `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md` são atualizados ao final
  da implementação.

## Assumptions

- Firebase Auth Email/Senha está configurado e `useAuth` expõe o usuário autenticado.
- CRUD realtime de conexões e contatos está implementado e disponível como base visual/arquitetural.
- Firestore Database `(default)` existe no projeto Firebase usado para validação real, ou a limitação
  será registrada no handoff.
- `clients/{uid}` continua sendo garantido no login/cadastro e não precisa ser alterado nesta spec.
- A página de mensagens atual é placeholder e pode ser substituída por UI operacional.
- O protótipo Lovable serve apenas como referência visual de densidade, navegação e tom operacional; a
  tela separada de composição do protótipo será adaptada para um diálogo em `/app/messages`.
- O status `cancelled` existe para cancelar agendamentos nesta fatia; a Function futura deve ignorar
  mensagens canceladas.

## Next Step

Seguir para `/speckit-implement` usando `specs/006-messages-fake-crud/tasks.md`, mantendo a fatia
pequena e preservando a Function automática de agendamento para uma spec futura.
