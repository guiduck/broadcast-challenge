# Feature Specification: CRUD Realtime De Contatos

**Feature Branch**: `005-contacts-realtime-crud`
**Created**: 2026-05-14
**Status**: Ready For Implementation
**Input**: Especificar a próxima fatia pequena do Broadcast Hub: CRUD realtime de contatos vinculados a
uma conexão, sem implementar mensagens ainda.

## Clarifications

### Session 2026-05-14

- Q: Qual validação e normalização de telefone deve ser usada no MVP? → A: A UI pode aceitar máscara ou
  formatação digitada pelo usuário, mas o valor persistido em `phone` deve conter apenas dígitos. O
  telefone é obrigatório e deve ter 10 ou 11 dígitos, cobrindo telefones brasileiros com DDD.
- Q: Contatos duplicados devem ser permitidos por conexão? → A: Sim nesta fatia. Duplicatas são
  permitidas para evitar validação transacional e manter o CRUD simples no MVP.
- Q: Como a lista deve ser ordenada? → A: Ordenar por `name` ascendente para facilitar leitura
  operacional de contatos; em nomes iguais, a ordem pode seguir o retorno estável do Firestore.
- Q: Como o usuário escolhe a conexão em `/app/contacts`? → A: Usar um seletor de conexão no topo da
  página. A página também pode aceitar `?connectionId=` como deep link, desde que o seletor continue
  visível e seja a fonte de troca de contexto.
- Q: O que mostrar quando o usuário não tiver conexões? → A: Mostrar estado vazio explicando que é
  preciso criar uma conexão antes dos contatos, com CTA para `/app/connections`.

## User Scenarios & Testing

### User Story 1 - Listar Contatos De Uma Conexão Em Tempo Real

Como usuário autenticado, quero ver os contatos de uma conexão atualizados em tempo real, para
organizar os destinatários que serão usados em mensagens futuras.

**Acceptance Scenarios**:

1. **Given** o usuário autenticado acessa a área de contatos, **When** seleciona uma conexão própria,
   **Then** a página lista apenas contatos dessa conexão e do seu `clientId`.
2. **Given** um contato da conexão selecionada é criado, editado ou removido no Firestore, **When** o
   listener realtime recebe a alteração, **Then** a lista reflete a mudança sem refresh manual.
3. **Given** a conexão selecionada não tem contatos, **When** a página carrega, **Then** a UI mostra um
   estado vazio em português com uma ação clara para criar o primeiro contato.
4. **Given** existem contatos em outras conexões do mesmo usuário, **When** uma conexão específica está
   selecionada, **Then** contatos de outras conexões não aparecem na lista atual.
5. **Given** existem contatos de outro cliente no Firestore, **When** o usuário atual acessa contatos,
   **Then** esses contatos não aparecem na UI e são bloqueados por rules.

---

### User Story 2 - Criar E Editar Contatos

Como usuário autenticado, quero criar e editar contatos com apenas nome e telefone, para manter uma lista
simples de destinatários por conexão.

**Acceptance Scenarios**:

1. **Given** o usuário informa "Nome" e "Telefone" válidos, **When** envia o formulário de criação,
   **Then** um documento é criado na coleção top-level `contacts` com `clientId`, `connectionId`,
   `name`, `phone`, `createdAt` e `updatedAt`.
2. **Given** o usuário edita um contato próprio, **When** salva a alteração, **Then** apenas `name`,
   `phone` e `updatedAt` são atualizados.
3. **Given** o campo "Nome" está vazio ou inválido, **When** o usuário tenta salvar, **Then** a UI exibe
   validação em português e não grava no Firestore.
4. **Given** o campo "Telefone" está vazio ou inválido, **When** o usuário tenta salvar, **Then** a UI
   exibe validação em português e não grava no Firestore.
5. **Given** o usuário informa nome ou telefone com espaços no começo ou fim, **When** salva o contato,
   **Then** o valor persistido usa os campos trimados.
6. **Given** o usuário informa telefone com máscara, espaços ou separadores, **When** salva o contato,
   **Then** o valor persistido em `phone` contém apenas dígitos.

---

### User Story 3 - Excluir Contatos Da Própria Conexão

Como usuário autenticado, quero excluir contatos de uma conexão minha, para manter a lista de
destinatários atualizada.

**Acceptance Scenarios**:

1. **Given** o usuário escolhe excluir um contato seu, **When** confirma a exclusão, **Then** o documento
   correspondente é removido da coleção `contacts`.
2. **Given** o usuário escolhe excluir um contato seu, **When** cancela a confirmação, **Then** nenhum
   documento é removido.
3. **Given** a exclusão falha por permissão, conexão ou erro de Firebase, **When** o erro retorna,
   **Then** a UI mostra uma mensagem em português e mantém a lista consistente.
4. **Given** mensagens futuras venham a referenciar contatos, **When** esta spec é implementada, **Then**
   nenhum comportamento de cascade ou atualização de mensagens é criado ainda.

## Requirements

### Functional Requirements

- **FR-001**: Implementar CRUD de contatos usando a coleção top-level `contacts`.
- **FR-002**: Cada contato deve ter somente os campos de produto `name` e `phone`, exibidos na UI como
  "Nome" e "Telefone".
- **FR-003**: Cada documento de contato deve incluir os campos internos `clientId`, `connectionId`,
  `name`, `phone`, `createdAt` e `updatedAt`.
- **FR-004**: O `clientId` de um contato deve ser igual ao `uid` do Firebase Auth do usuário atual.
- **FR-005**: O `connectionId` de um contato deve apontar para uma conexão pertencente ao mesmo
  `clientId`.
- **FR-006**: A listagem deve usar listener realtime do Firestore, como `onSnapshot`, filtrando por
  `clientId` e `connectionId`.
- **FR-007**: Criar, editar e excluir devem recusar execução quando não houver usuário autenticado.
- **FR-008**: A UI de contatos deve permitir selecionar uma conexão própria e listar, criar, editar e
  excluir contatos dessa conexão.
- **FR-009**: Labels, botões, estados vazios, validações, diálogos de confirmação e mensagens de erro
  devem ser em português.
- **FR-010**: Código, nomes de arquivo, hooks, tipos, services, validators e campos internos devem ser
  em inglês.
- **FR-011**: Validar o formulário de contato com Zod em `web/src/utils/validators`.
- **FR-011a**: O validator de contato deve trimar `name`, exigir pelo menos 1 caractere útil e limitar
  o nome a 80 caracteres.
- **FR-011b**: O validator de contato deve normalizar `phone` para apenas dígitos, exigir 10 ou 11
  dígitos e exibir erro em português quando inválido.
- **FR-012**: Tipos compartilhados de contato devem ficar em `web/src/types`.
- **FR-013**: Integrações imperativas com Firestore devem ficar em `web/src/services`.
- **FR-014**: Estado assíncrono/realtime de contatos deve ficar encapsulado em hook reutilizável sob
  `web/src/hooks`, evitando lógica Firestore direta no componente de página.
- **FR-015**: A página principal deve permanecer em `web/src/pages/contacts/index.tsx`.
- **FR-016**: Subcomponentes específicos da página de contatos devem ficar em
  `web/src/pages/contacts`, com arquivos em kebab-case.
- **FR-017**: Testes colocalizados devem seguir `*.test.ts(x)`, usando `index.test.tsx` quando o alvo
  for o `index.tsx` da página.
- **FR-018**: Atualizar `firestore.rules` para permitir que usuários autenticados leiam e escrevam
  apenas documentos em `contacts` cujo `clientId` seja igual ao seu `uid`.
- **FR-019**: Rules de criação/edição de contatos devem impedir que um contato seja criado ou movido
  para uma conexão de outro cliente.
- **FR-020**: A listagem deve apresentar contatos por `name` ascendente.
- **FR-021**: Não usar subcoleções, incluindo caminhos como `clients/{uid}/contacts`,
  `connections/{connectionId}/contacts` ou `clients/{uid}/connections/{connectionId}/contacts`.
- **FR-022**: Não implementar mensagens, seleção de contatos para mensagem, envio fake, agendamento,
  Functions ou cascade delete nesta spec.
- **FR-023**: Não adicionar campos extras em contato, como email, empresa, tags, status, canal,
  observações ou cargo.
- **FR-024**: Preservar rotas, autenticação, layout do app, landing, dashboard, conexões e design tokens
  fora do escopo direto desta fatia.
- **FR-025**: Criar e editar contatos devem usar um diálogo Material UI compartilhado.
- **FR-026**: Excluir contatos deve exigir confirmação em diálogo Material UI antes de remover o
  documento.
- **FR-027**: Operações de criação, edição e exclusão não devem usar optimistic update nesta fatia; a UI
  deve exibir estado de carregamento e confiar no listener realtime para refletir dados confirmados.
- **FR-028**: Em `/app/contacts`, a conexão ativa deve ser escolhida por seletor no topo da página.
- **FR-029**: `/app/contacts` pode aceitar `?connectionId=` para abrir uma conexão específica, mas deve
  validar que a conexão pertence ao usuário autenticado antes de assinar contatos.
- **FR-030**: Quando não houver conexões, a página de contatos deve exibir estado vazio com CTA para
  `/app/connections`.

### Key Entities

- **Contact**: documento operacional em `contacts`, pertencente a um cliente por `clientId` e a uma
  conexão por `connectionId`, com apenas `name` e `phone` como campos de produto.
- **Connection**: documento operacional existente em `connections`; define o escopo visual e de dados
  para os contatos exibidos.
- **Authenticated Client**: usuário atual do Firebase Auth, cujo `uid` define o tenant e o filtro
  obrigatório de Firestore.
- **Contact Form**: formulário de criação/edição com validação dos campos "Nome" e "Telefone".
- **Realtime Contact List**: lista alimentada por listener Firestore filtrado por `clientId` e
  `connectionId`.

## Non-Goals

- Não implementar CRUD, envio ou agendamento de mensagens.
- Não criar subcoleções.
- Não adicionar campos extras ao modelo de contato.
- Não criar importação/exportação de contatos.
- Não criar busca, paginação, filtros avançados ou tags de contato nesta fatia.
- Não criar cascade delete quando uma conexão é excluída.
- Não alterar a autenticação existente além de consumir o usuário autenticado.
- Não trocar Firebase por Axios, REST API ou outro client nesta fatia.
- Não introduzir React Query ou outra biblioteca de data fetching.
- Não alterar o CRUD de conexões já implementado, salvo ajustes mínimos necessários para navegação ou
  seleção da conexão em contatos.

## Edge Cases

- Usuário acessa `/app/contacts` enquanto a sessão ainda está carregando.
- Usuário autenticado não tem nenhuma conexão criada.
- Usuário tem conexões, mas a conexão selecionada não tem contatos.
- Usuário troca a conexão selecionada enquanto o listener anterior ainda está ativo.
- Firestore Database ainda não existe ou rules/índices não foram implantados.
- Listener realtime retorna erro de permissão.
- Usuário tenta salvar nome vazio, apenas espaços ou nome acima do limite definido no validator.
- Usuário tenta salvar telefone vazio, apenas espaços ou em formato inválido.
- Usuário cria dois contatos com o mesmo nome ou telefone; o sistema permite duplicata nesta fatia.
- Usuário informa telefone com máscara, espaços, parênteses, hífen ou sinal de mais; o sistema remove
  caracteres não numéricos antes de validar e persistir.
- Usuário acessa `/app/contacts?connectionId=<id>` com uma conexão inexistente ou de outro cliente; a
  página deve ignorar o valor inválido e exigir seleção de conexão própria.
- `createdAt` ainda não voltou do servidor em um contato recém-criado; a lista deve manter UI estável.
- Usuário tenta editar/excluir contato que não pertence ao seu `clientId`.
- Usuário tenta criar contato usando `connectionId` de outro cliente.
- Duas abas editam o mesmo contato; o listener deve refletir o estado mais recente do Firestore.
- A conexão com Firestore cai temporariamente durante criação, edição ou exclusão.

## Success Criteria

- **SC-001**: `/app/contacts` lista contatos em tempo real filtrados pelo usuário autenticado e pela
  conexão selecionada.
- **SC-002**: Usuário consegue criar contato com apenas "Nome" e "Telefone".
- **SC-003**: Usuário consegue editar nome e telefone de um contato próprio.
- **SC-004**: Usuário consegue excluir um contato próprio após confirmação.
- **SC-005**: Contatos de outro `clientId` ou de outra conexão não aparecem na lista atual e são
  bloqueados por rules.
- **SC-006**: Não existem subcoleções ou paths aninhados para contatos no código ou rules.
- **SC-007**: Validators, types, services e hooks seguem a organização documentada.
- **SC-008**: Testes, typecheck e build do frontend passam após implementação.
- **SC-009**: Rules Firestore relacionadas a `contacts` são versionadas e validadas por teste,
  emulador ou revisão explícita.
- **SC-010**: `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md` são atualizados ao
  final da implementação.

## Assumptions

- Firebase Auth Email/Senha está configurado e `useAuth` expõe o usuário autenticado.
- CRUD realtime de conexões está implementado e disponível como base visual/arquitetural.
- Firestore Database `(default)` existe no projeto Firebase usado para validação real, ou a limitação
  será registrada no handoff.
- `clients/{uid}` continua sendo garantido no login/cadastro e não precisa ser alterado nesta spec.
- A página de contatos atual é placeholder e pode ser substituída por UI operacional.
- O protótipo Lovable serve apenas como referência visual de densidade, navegação e tom operacional.

## Next Step

Seguir para `/speckit-implement` desta spec.
