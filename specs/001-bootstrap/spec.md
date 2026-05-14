# Feature Specification: Bootstrap Inicial Do Broadcast Hub

**Feature Branch**: `001-bootstrap`
**Created**: 2026-05-13
**Status**: Clarified
**Input**: Criar a primeira spec pequena para iniciar o projeto real com React/Vite, Material UI,
Tailwind CSS, Firebase env config e scaffold de Functions, usando o protótipo Lovable apenas como
referência visual. A UI deve ficar em português; o código e os identificadores internos devem ficar
em inglês.

## Clarifications

### Session 2026-05-13

- Q: O projeto deve usar português também em código e nomes de funções? → A: Não. Somente textos
  voltados ao usuário ficam em português; código, arquivos, componentes, funções, hooks, tipos,
  constantes e campos internos ficam em inglês.
- Q: A arquitetura deve copiar o roteamento TanStack Start do protótipo Lovable? → A: Não. Usar
  React Router no app Vite para manter o bootstrap simples.
- Q: O projeto deve usar React Query/TanStack Query para dados? → A: Não no MVP. Firestore realtime
  será usado para leituras de listas nas próximas specs, e escritas serão encapsuladas em funções de
  domínio em inglês.
- Q: Como dividir Material UI e Tailwind CSS? → A: Material UI fornece componentes base; Tailwind CSS
  fica para layout, espaçamento e refinamentos visuais.
- Q: Qual gerenciador de pacotes usar no projeto real? → A: Usar npm para reduzir surpresa e alinhar
  com comandos comuns do desafio.
- Q: Como criar o scaffold de Functions nesta spec? → A: Usar TypeScript em `functions/`, sem
  implementar ainda a Function real de agendamento.
- Q: Devemos usar Zod, React Hook Form e testes? → A: Sim, com escopo controlado. Zod entra agora
  para validar env/configuração. Vitest + Testing Library entram agora como base de testes. React Hook
  Form com Zod resolver será usado nas próximas specs que tiverem formulários reais, não nos
  placeholders desta spec.
- Segunda passada de clarify: nenhuma ambiguidade material restante para esta spec de bootstrap.

## User Scenarios & Testing

### User Story 1 - Abrir A Base Visual Do Produto

Como avaliador, quero abrir o app local e ver a landing pessoal em português, para entender que o
projeto começou a partir do protótipo aprovado e está pronto para evoluir sem perder a direção visual.

**Acceptance Scenarios**:

1. **Given** o app local em execução, **When** o usuário acessa `/`, **Then** vê a landing pessoal em
   português com CTA para entrar.
2. **Given** a landing renderizada, **When** o usuário aciona o CTA, **Then** há uma transição visual
   simples para a rota de login/cadastro.

---

### User Story 2 - Navegar Pelas Rotas Do MVP

Como desenvolvedor, quero rotas placeholder em português para todas as áreas do MVP, para implementar
cada próxima spec sem reestruturar a base.

**Acceptance Scenarios**:

1. **Given** o app local em execução, **When** o usuário navega pelo app, **Then** existem telas
   placeholder para dashboard, conexões, contatos, mensagens e design tokens.
2. **Given** a tela de design tokens, **When** ela é aberta, **Then** exibe a paleta e componentes base
   inspirados em `docs/reference-ui.md`.

---

### User Story 3 - Preparar Firebase Sem Hardcode

Como desenvolvedor, quero a configuração Firebase lida por variáveis de ambiente, para evitar valores
hardcoded e preparar auth, Firestore e Functions nas próximas specs.

**Acceptance Scenarios**:

1. **Given** `.env.example`, **When** o desenvolvedor cria `web/.env`, **Then** todas as variáveis
   necessárias para o Firebase Web SDK estão documentadas.
2. **Given** o módulo de Firebase no frontend, **When** o app inicializa, **Then** ele lê a configuração
   exclusivamente de `import.meta.env`.

## Requirements

### Functional Requirements

- **FR-001**: Criar `web/` com Vite, React e TypeScript.
- **FR-002**: Configurar Material UI como biblioteca de componentes base.
- **FR-003**: Configurar Tailwind CSS para layout, espaçamento e refinamentos visuais.
- **FR-004**: Criar tema/tokens base inspirados no protótipo e em `docs/reference-ui.md`.
- **FR-005**: Criar rotas placeholder em português para landing, login/cadastro, dashboard,
  conexões, contatos, mensagens e design tokens.
- **FR-006**: Criar transição visual simples da landing para login/cadastro, sem exigir fluxo real de
  autenticação nesta spec.
- **FR-007**: Criar módulo de configuração Firebase no frontend usando somente variáveis Vite.
- **FR-008**: Criar `functions/` com scaffold mínimo para Firebase Functions.
- **FR-009**: Manter `.env.example` e `docs/firebase-setup.md` alinhados com a configuração usada.
- **FR-010**: Não adicionar React Query/TanStack Query nesta spec.
- **FR-011**: Usar inglês para nomes de arquivos, componentes, funções, hooks, tipos, constantes e
  campos internos.
- **FR-012**: Usar React Router para as rotas placeholder do app Vite.
- **FR-013**: Usar npm como gerenciador de pacotes e scripts documentados.
- **FR-014**: Criar scaffold de Firebase Functions com TypeScript, sem implementar lógica real de
  agendamento nesta spec.
- **FR-015**: Configurar Zod para validar variáveis de ambiente usadas pelo Firebase config.
- **FR-016**: Configurar base de testes do frontend com Vitest e Testing Library.
- **FR-017**: Adiar React Hook Form para as specs com formulários reais, deixando a decisão registrada
  sem criar formulários artificiais nesta spec.

### Key Entities

- **Configuração Firebase**: valores públicos do Firebase Web SDK lidos por variáveis `VITE_*`.
- **Rota Placeholder**: tela navegável em português, sem persistência real nesta spec.
- **Tema Base**: tokens de cor, tipografia e espaçamento usados por Material UI e Tailwind.

## Non-Goals

- Não implementar login/cadastro real.
- Não implementar CRUD de Firestore.
- Não implementar listeners realtime reais.
- Não implementar regras Firestore completas.
- Não implementar Function de agendamento real.
- Não configurar deploy final.
- Não copiar arquitetura TanStack/Radix/shadcn do protótipo Lovable.

## Success Criteria

- **SC-001**: `npm install` e `npm run dev` funcionam dentro de `web/`.
- **SC-002**: Todas as rotas placeholder renderizam em português.
- **SC-003**: Material UI é usado nos componentes principais da base.
- **SC-004**: Tailwind CSS está disponível para estilização/layout.
- **SC-005**: Firebase config é centralizada e carregada via `import.meta.env`.
- **SC-006**: `functions/` existe com setup mínimo pronto para evolução.
- **SC-007**: Nenhum código de produção depende diretamente do protótipo em `references/`.
- **SC-008**: Docs, handoff, roadmap e próximo prompt são atualizados ao final da implementação.
- **SC-009**: Há pelo menos um teste básico validando renderização/roteamento ou configuração
  essencial do bootstrap.

## Assumptions

- O projeto Firebase `broadcast-hub` e o app web já foram criados no console.
- Hosting foi habilitado durante a criação do app web.
- Auth, Firestore e Functions podem ser ativados/configurados manualmente conforme
  `docs/firebase-setup.md`.
- A próxima etapa após esta spec será `speckit.plan` para detalhar tarefas de bootstrap.
