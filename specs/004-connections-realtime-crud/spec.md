# Feature Specification: CRUD Realtime De Conexões

**Feature Branch**: `004-connections-realtime-crud`
**Created**: 2026-05-14
**Status**: Implemented
**Input**: Criar uma spec pequena para CRUD realtime de conexões do Broadcast Hub usando Firestore, com
isolamento por cliente autenticado.

## Clarifications

### Session 2026-05-14

- Q: O campo "Nome" de conexão deve ter quais limites de validação? → A: O valor deve ser trimado,
  obrigatório, ter no mínimo 1 caractere útil e no máximo 80 caracteres.
- Q: Nomes de conexão precisam ser únicos por cliente? → A: Não nesta fatia. Duplicatas são permitidas
  para evitar regras transacionais desnecessárias no MVP.
- Q: Como a lista deve ser ordenada? → A: Ordenar por criação mais recente primeiro usando `createdAt`
  descendente; se `createdAt` ainda estiver pendente localmente, usar fallback estável no cliente.
- Q: Qual padrão de UI usar para criar e editar? → A: Usar um diálogo Material UI compartilhado para
  criar/editar conexão, mantendo a página de conexões focada na lista operacional.
- Q: Exclusão deve ter confirmação? → A: Sim. Usar diálogo de confirmação em português antes de
  remover a conexão.
- Q: Operações devem ser otimistas? → A: Não nesta fatia. A UI deve usar estado de carregamento por
  ação e deixar o listener realtime refletir o estado confirmado pelo Firestore.
- Q: Ao excluir uma conexão, deve haver cascade em contatos/mensagens futuros? → A: Não. Esta spec não
  cria cascade; quando contatos/mensagens existirem, a regra será definida em specs futuras.

## User Scenarios & Testing

### User Story 1 - Listar Conexões Em Tempo Real

Como usuário autenticado, quero ver minhas conexões atualizadas em tempo real, para acompanhar minha
área operacional sem recarregar a página.

**Acceptance Scenarios**:

1. **Given** o usuário autenticado acessa `/app/connections`, **When** já existem conexões do seu
   `clientId`, **Then** a página lista apenas essas conexões com label "Nome".
2. **Given** uma conexão do mesmo usuário é criada, editada ou removida no Firestore, **When** o
   listener realtime recebe a alteração, **Then** a lista reflete a mudança sem refresh manual.
3. **Given** não existem conexões para o usuário autenticado, **When** a página carrega, **Then** a UI
   mostra um estado vazio em português e uma ação clara para criar a primeira conexão.
4. **Given** existem várias conexões, **When** a lista renderiza, **Then** conexões criadas mais
   recentemente aparecem primeiro.

---

### User Story 2 - Criar E Editar Conexões

Como usuário autenticado, quero criar e editar conexões com apenas o nome, para organizar os grupos que
receberão contatos e mensagens futuramente.

**Acceptance Scenarios**:

1. **Given** o usuário preenche o campo "Nome", **When** envia o formulário de criação, **Then** um
   documento é criado na coleção top-level `connections` com `clientId`, `name`, `createdAt` e
   `updatedAt`.
2. **Given** o usuário edita uma conexão existente que pertence ao seu `clientId`, **When** salva a
   alteração, **Then** apenas `name` e `updatedAt` são atualizados.
3. **Given** o campo "Nome" está vazio ou inválido, **When** o usuário tenta salvar, **Then** a UI exibe
   validação em português e não grava no Firestore.
4. **Given** o usuário informa um nome com espaços no começo ou fim, **When** salva a conexão,
   **Then** o valor persistido usa o nome trimado.

---

### User Story 3 - Excluir Conexões Do Próprio Cliente

Como usuário autenticado, quero excluir conexões minhas, para manter a lista organizada.

**Acceptance Scenarios**:

1. **Given** o usuário escolhe excluir uma conexão sua, **When** confirma a exclusão, **Then** o
   documento correspondente é removido da coleção `connections`.
2. **Given** o usuário escolhe excluir uma conexão sua, **When** cancela a confirmação, **Then** nenhum
   documento é removido.
3. **Given** a exclusão falha por permissão, conexão ou erro de Firebase, **When** o erro retorna,
   **Then** a UI mostra uma mensagem em português e mantém a lista consistente.
4. **Given** existem contatos ou mensagens futuros relacionados à conexão, **When** esta spec é
   implementada, **Then** nenhum comportamento de cascade é criado ainda; relações futuras ficam para
   specs de contatos/mensagens.

## Requirements

### Functional Requirements

- **FR-001**: Implementar CRUD de conexões usando a coleção top-level `connections`.
- **FR-002**: Cada conexão deve ter somente o campo de produto `name`, exibido na UI como "Nome".
- **FR-003**: Cada documento de conexão deve incluir os campos internos `clientId`, `name`,
  `createdAt` e `updatedAt`.
- **FR-004**: O `clientId` de uma conexão deve ser igual ao `uid` do Firebase Auth do usuário atual.
- **FR-005**: A listagem deve usar listener realtime do Firestore, como `onSnapshot`, filtrando por
  `clientId`.
- **FR-006**: Criar, editar e excluir devem recusar execução quando não houver usuário autenticado.
- **FR-007**: A UI de `/app/connections` deve permitir listar, criar, editar e excluir conexões.
- **FR-008**: Labels, botões, estados vazios, validações, diálogos de confirmação e mensagens de erro
  devem ser em português.
- **FR-009**: Código, nomes de arquivo, hooks, tipos, services, validators e campos internos devem ser
  em inglês.
- **FR-010**: Validar o formulário de conexão com Zod em `web/src/utils/validators`.
- **FR-010a**: O validator de conexão deve trimar `name`, exigir pelo menos 1 caractere útil e limitar
  o nome a 80 caracteres.
- **FR-011**: Tipos compartilhados de conexão devem ficar em `web/src/types`.
- **FR-012**: Integrações imperativas com Firestore devem ficar em `web/src/services`.
- **FR-013**: Estado assíncrono/realtime de UI deve ficar encapsulado em hook reutilizável sob
  `web/src/hooks`, evitando lógica Firestore direta no componente de página.
- **FR-014**: A página principal deve permanecer em `web/src/pages/connections/index.tsx`.
- **FR-015**: Testes colocalizados devem seguir `*.test.ts(x)`, usando `index.test.tsx` quando o alvo
  for o `index.tsx` da página.
- **FR-016**: Atualizar `firestore.rules` para permitir que usuários autenticados leiam e escrevam
  apenas documentos em `connections` cujo `clientId` seja igual ao seu `uid`.
- **FR-016a**: A listagem deve apresentar conexões em ordem de `createdAt` descendente.
- **FR-017**: Não usar subcoleções, incluindo caminhos como `clients/{uid}/connections`.
- **FR-018**: Não implementar contatos, mensagens, seleção de contatos, envio fake, agendamento ou
  cascade delete nesta spec.
- **FR-019**: Não adicionar campos extras em conexão, como descrição, empresa, tags, status ou canal.
- **FR-020**: Preservar rotas, autenticação, layout do app, landing, dashboard e design tokens fora do
  escopo direto desta fatia.
- **FR-021**: A criação e edição devem usar um diálogo Material UI compartilhado.
- **FR-022**: A exclusão deve exigir confirmação em diálogo Material UI antes de remover o documento.
- **FR-023**: Operações de criação, edição e exclusão não devem usar optimistic update nesta fatia; a UI
  deve exibir estado de carregamento e confiar no listener realtime para refletir dados confirmados.

### Key Entities

- **Connection**: documento operacional em `connections`, pertencente a um cliente por `clientId`, com
  apenas `name` como campo de produto.
- **Authenticated Client**: usuário atual do Firebase Auth, cujo `uid` define o tenant e o filtro
  obrigatório de Firestore.
- **Connection Form**: formulário de criação/edição com validação do campo "Nome".
- **Realtime Connection List**: lista alimentada por listener Firestore filtrado por `clientId`.

## Non-Goals

- Não implementar CRUD de contatos.
- Não implementar CRUD, envio ou agendamento de mensagens.
- Não criar subcoleções.
- Não adicionar campos extras ao modelo de conexão.
- Não criar analytics ou métricas novas no dashboard.
- Não alterar a autenticação existente além de consumir o usuário autenticado.
- Não trocar Firebase por Axios, REST API ou outro client nesta fatia.
- Não introduzir React Query ou outra biblioteca de data fetching.

## Edge Cases

- Usuário acessa `/app/connections` enquanto a sessão ainda está carregando.
- Usuário autenticado não tem nenhuma conexão.
- Firestore Database ainda não existe ou rules não foram implantadas.
- Listener realtime retorna erro de permissão.
- Usuário tenta salvar nome vazio, apenas espaços ou nome acima do limite definido no validator.
- Usuário cria duas conexões com o mesmo nome; o sistema permite duplicata nesta fatia.
- `createdAt` ainda não voltou do servidor em uma conexão recém-criada; a lista usa fallback estável
  sem quebrar a renderização.
- Usuário tenta editar/excluir conexão que não pertence ao seu `clientId`.
- Duas abas editam a mesma conexão; o listener deve refletir o estado mais recente do Firestore.
- A conexão com Firestore cai temporariamente durante criação, edição ou exclusão.

## Success Criteria

- **SC-001**: `/app/connections` lista conexões em tempo real filtradas pelo usuário autenticado.
- **SC-002**: Usuário consegue criar conexão com apenas "Nome".
- **SC-003**: Usuário consegue editar o nome de uma conexão própria.
- **SC-004**: Usuário consegue excluir uma conexão própria após confirmação.
- **SC-005**: Conexões de outro `clientId` não aparecem na UI e são bloqueadas por rules.
- **SC-006**: Não existem subcoleções ou paths aninhados para conexões no código ou rules.
- **SC-007**: Validators, types, services e hooks seguem a organização documentada.
- **SC-008**: Testes, typecheck e build do frontend passam.
- **SC-009**: Rules Firestore relacionadas a `connections` são versionadas e validadas por teste,
  emulador ou revisão explícita.
- **SC-010**: `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md` são atualizados ao
  final da implementação.
- **SC-011**: O plano consegue derivar sem novas perguntas o limite de nome, o comportamento de
  duplicatas, a ordenação, o padrão de diálogos e o comportamento não otimista das mutações.

## Assumptions

- Firebase Auth Email/Senha está configurado e `useAuth` expõe o usuário autenticado.
- Firestore Database `(default)` existe no projeto Firebase usado para validação real.
- `clients/{uid}` continua sendo garantido no login/cadastro e não precisa ser alterado nesta spec.
- A página de conexões atual é placeholder e pode ser substituída por UI operacional.
- O protótipo Lovable serve apenas como referência visual de densidade, navegação e tom operacional.

## Next Step

Seguir para `/speckit-specify` da próxima fatia pequena: CRUD realtime de contatos.
