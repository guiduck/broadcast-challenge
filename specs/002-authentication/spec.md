# Feature Specification: Autenticação Real Com Firebase Auth

**Feature Branch**: `002-authentication`
**Created**: 2026-05-14
**Status**: Clarified
**Input**: Criar uma spec pequena para autenticação real do Broadcast Hub com Firebase Auth e proteção
das rotas do app, substituindo placeholders de login/cadastro sem avançar para CRUD operacional.

## Clarifications

### Session 2026-05-14

- Q: O documento `clients/{uid}` deve ser criado apenas no cadastro ou também garantido no login? → A:
  Garantir de forma idempotente após qualquer autenticação bem-sucedida, antes de liberar a área
  `/app/*`, para cobrir usuários já existentes e recarregamentos.
- Q: O documento `clients/{uid}` precisa ter um campo interno `clientId`? → A: Não nesta spec. O id do
  documento é o `uid` do Firebase Auth; `clientId` continua obrigatório nos documentos operacionais das
  coleções futuras (`connections`, `contacts`, `messages`).
- Q: Quais regras Firestore entram nesta fatia? → A: Incluir somente a regra mínima para o usuário
  autenticado ler/escrever seu próprio `clients/{uid}` se a implementação escrever esse documento; as
  regras completas de coleções operacionais ficam para a fase de Functions e segurança.
- Q: A rota `/auth` deve virar rotas separadas de login e cadastro? → A: Não. Manter uma única rota
  `/auth` com alternância interna entre login e cadastro, preservando o fluxo e a transição
  landing -> auth.
- Q: Qual validação mínima dos formulários reais deve entrar? → A: Validar email obrigatório em formato
  válido e senha obrigatória com no mínimo 6 caracteres, alinhada ao mínimo padrão de Firebase Auth.
- Q: Como tratar erros do Firebase Auth na UI? → A: Mapear erros conhecidos para mensagens curtas em
  português e usar uma mensagem genérica para falhas inesperadas, sem expor códigos técnicos ao usuário.

## User Scenarios & Testing

### User Story 1 - Criar Conta No Broadcast Hub

Como avaliador, quero criar uma conta com email e senha, para acessar o app real sem depender de
placeholders ou dados mockados.

**Acceptance Scenarios**:

1. **Given** o usuário está em `/auth`, **When** preenche um email e uma senha válidos no formulário de
   cadastro, **Then** a conta é criada com Firebase Auth e o usuário é redirecionado para
   `/app/dashboard`.
2. **Given** o cadastro falha por email já usado, senha inválida ou erro do Firebase, **When** a
   resposta de erro chega ao formulário, **Then** a UI exibe uma mensagem em português e mantém o
   usuário em `/auth`.
3. **Given** o cadastro é concluído, **When** o app prepara a área do cliente, **Then** o documento
   `clients/{uid}` é criado ou garantido com campos internos em inglês.

---

### User Story 2 - Entrar E Sair Do App

Como cliente autenticado, quero entrar e sair com email e senha, para controlar meu acesso ao dashboard
do Broadcast Hub.

**Acceptance Scenarios**:

1. **Given** o usuário está em `/auth`, **When** informa credenciais válidas no formulário de login,
   **Then** o Firebase Auth autentica o usuário e o app redireciona para `/app/dashboard`.
2. **Given** o usuário informa credenciais inválidas, **When** o login falha, **Then** a UI exibe uma
   mensagem em português sem revelar detalhes sensíveis.
3. **Given** o usuário autenticado aciona logout no app, **When** o Firebase Auth encerra a sessão,
   **Then** o usuário volta para `/auth` e deixa de acessar rotas protegidas.

---

### User Story 3 - Proteger Rotas Operacionais

Como avaliador, quero que as rotas do app exijam autenticação, para validar que o SaaS já começa com
uma fronteira real de acesso antes dos dados operacionais.

**Acceptance Scenarios**:

1. **Given** não há usuário autenticado, **When** alguém acessa `/app/dashboard`, `/app/connections`,
   `/app/contacts` ou `/app/messages`, **Then** o app redireciona para `/auth`.
2. **Given** há usuário autenticado, **When** o usuário acessa uma rota em `/app/*`, **Then** a rota
   renderiza sem voltar para a landing ou para `/auth`.
3. **Given** o estado de autenticação ainda está carregando, **When** uma rota protegida é aberta,
   **Then** o app evita flicker de conteúdo protegido antes de decidir redirecionar ou renderizar.

## Requirements

### Functional Requirements

- **FR-001**: Implementar cadastro com email e senha usando Firebase Auth.
- **FR-002**: Implementar login com email e senha usando Firebase Auth.
- **FR-003**: Implementar logout para usuários autenticados.
- **FR-004**: Criar estado ou hook de autenticação no frontend com nomes internos em inglês.
- **FR-005**: Observar mudanças de sessão do Firebase Auth para manter a UI sincronizada com login,
  logout e recarregamento da página.
- **FR-006**: Proteger todas as rotas `/app/*`, redirecionando usuários não autenticados para `/auth`.
- **FR-007**: Redirecionar usuários autenticados para `/app/dashboard` após login ou cadastro bem
  sucedido.
- **FR-008**: Usar React Hook Form com Zod resolver nos formulários reais de login e cadastro.
- **FR-008a**: Validar email obrigatório em formato válido e senha obrigatória com no mínimo 6
  caracteres nos formulários reais.
- **FR-009**: Manter labels, botões, validações e mensagens de erro voltadas ao usuário em português.
- **FR-010**: Manter código, hooks, tipos, funções, constantes, campos internos e nomes de arquivos em
  inglês.
- **FR-011**: Criar ou garantir idempotentemente o documento `clients/{uid}` após qualquer autenticação
  bem-sucedida, antes de liberar a área `/app/*`, sem usar subcoleções.
- **FR-012**: O documento do cliente deve usar campos internos em inglês, no mínimo `email`,
  `displayName`, `createdAt` e `updatedAt` quando disponíveis/aplicáveis.
- **FR-013**: Preparar o isolamento SaaS usando o `uid` autenticado como identificador do cliente,
  sem implementar CRUD de conexões, contatos ou mensagens nesta spec.
- **FR-014**: Usar a configuração Firebase existente em `web/src/lib/env.ts` e `web/src/lib/firebase.ts`
  sem hardcode de chaves ou secrets.
- **FR-015**: Atualizar `docs/firebase-setup.md` se houver requisito novo para habilitar Email/Senha no
  Firebase Console.
- **FR-016**: Atualizar `docs/architecture.md` se a estrutura de autenticação adicionar novos módulos
  relevantes.
- **FR-017**: Manter `/auth` como rota única para login e cadastro, com alternância interna em
  português.
- **FR-018**: Mapear erros conhecidos do Firebase Auth para mensagens em português e usar mensagem
  genérica para falhas inesperadas.
- **FR-019**: Se a implementação escrever `clients/{uid}`, incluir regra Firestore mínima que permita
  ao usuário autenticado ler e escrever somente seu próprio documento de cliente.

### Key Entities

- **Authenticated User**: sessão retornada pelo Firebase Auth, identificada por `uid` e usada como base
  do isolamento SaaS.
- **Client**: documento top-level em `clients/{uid}` que representa o tenant do usuário autenticado,
  com campos internos em inglês. Nesta spec, o documento não precisa duplicar o `uid` em um campo
  `clientId`; esse campo fica reservado para documentos operacionais futuros.
- **Auth Form**: formulário real de login ou cadastro validado com React Hook Form e Zod, com copy em
  português.
- **Protected Route**: rota em `/app/*` que só renderiza depois da confirmação de usuário autenticado.

## Non-Goals

- Não implementar providers sociais.
- Não implementar recuperação ou redefinição de senha.
- Não implementar verificação de email obrigatória.
- Não implementar papéis, times ou permissões avançadas.
- Não implementar CRUD de conexões, contatos ou mensagens.
- Não implementar listeners realtime operacionais nesta spec.
- Não implementar envio real de mensagens.
- Não criar subcoleções no Firestore.
- Não implementar regras Firestore completas para todos os dados operacionais, exceto o mínimo
  necessário para `clients/{uid}` se a implementação exigir escrita do documento do cliente.

## Edge Cases

- Usuário autenticado abre `/auth`: o app deve redirecionar para `/app/dashboard`.
- Usuário não autenticado abre uma URL profunda em `/app/*`: o app deve redirecionar para `/auth` sem
  renderizar conteúdo protegido.
- Firebase Auth ainda está restaurando sessão: a UI deve mostrar estado de carregamento ou equivalente
  em português.
- Falha ao garantir `clients/{uid}` após autenticação: o app deve informar erro em português e evitar
  avançar silenciosamente para uma área sem tenant preparado.
- Usuário já autenticado não possui `clients/{uid}` por ter sido criado antes desta feature: o app deve
  criar ou atualizar o documento de forma idempotente antes de liberar `/app/*`.
- Configuração Firebase ausente ou inválida: o comportamento existente de validação de env deve seguir
  impedindo inicialização incorreta.

## Success Criteria

- **SC-001**: Um usuário consegue criar conta com email/senha e chega ao dashboard protegido.
- **SC-002**: Um usuário consegue entrar com email/senha e chega ao dashboard protegido.
- **SC-003**: Um usuário autenticado consegue sair e perde acesso às rotas `/app/*`.
- **SC-004**: Usuários não autenticados não veem conteúdo de `/app/*` antes do redirecionamento.
- **SC-005**: Os formulários reais usam React Hook Form e Zod resolver.
- **SC-006**: Toda copy de autenticação visível ao usuário está em português.
- **SC-007**: O documento `clients/{uid}` é criado ou garantido em coleção top-level `clients`.
- **SC-008**: A implementação não adiciona CRUD operacional nem campos extras em conexões/contatos.
- **SC-009**: Testes cobrem pelo menos validação de formulário, roteamento protegido e comportamento
  básico de estado autenticado/não autenticado.
- **SC-010**: Docs afetadas, handoff, roadmap e próximo prompt Spec Kit são atualizados no closeout da
  implementação.
- **SC-011**: A rota `/auth` mantém login e cadastro no mesmo endereço, com alternância interna e copy
  em português.
- **SC-012**: Regras Firestore mínimas para `clients/{uid}` existem se a feature escrever esse
  documento.

## Assumptions

- Email/Senha será habilitado manualmente no Firebase Console antes da validação real contra Firebase.
- O projeto Firebase `broadcast-hub` e o web app já existem e continuam configurados via `.env`.
- A spec pode usar mocks ou emuladores em testes automatizados quando o Firebase real não estiver
  disponível no ambiente local.
- A próxima etapa após esta spec será `speckit.plan`, detalhando a arquitetura e as tarefas de
  autenticação sem misturar conexões ou contatos.
